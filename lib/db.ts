import { Pool, type PoolClient } from "pg";
import { CLASSES } from "./classes.ts";

// 지금 pg가 하는 것과 같은 뜻(인증서까지 확인)을 이름으로 분명히 적어 경고를 없앤다.
const url = process.env.DATABASE_URL?.replace(/sslmode=(prefer|require|verify-ca)\b/, "sslmode=verify-full");
export const dbReady = !!url;
let pool: Pool | undefined;
let ready: Promise<unknown> | undefined;

const SCHEMA = `
create table if not exists users (id uuid primary key default gen_random_uuid(), provider text not null, provider_id text not null, name text not null, created_at timestamptz not null default now(), unique (provider, provider_id));
create table if not exists sessions (token_hash text primary key, user_id uuid not null references users(id) on delete cascade, expires_at timestamptz not null);
create table if not exists classes (id text primary key, title text not null, cat text not null, level text not null, day text not null, time text not null, minutes int not null, capacity int not null check (capacity > 0), icon text not null, summary text not null, goals jsonb not null, place text, sort int not null default 0, active boolean not null default true);
create table if not exists enrollments (id uuid primary key default gen_random_uuid(), user_id uuid not null references users(id) on delete cascade, class_id text not null references classes(id), class_date date not null, status text not null check (status in ('on', 'wait', 'cancelled')), promoted_at timestamptz, created_at timestamptz not null default clock_timestamp());
create unique index if not exists enrollments_active on enrollments (user_id, class_id, class_date) where status <> 'cancelled';
create table if not exists questions (id uuid primary key default gen_random_uuid(), user_id uuid not null references users(id) on delete cascade, title text not null, body text not null, hidden boolean not null default false, created_at timestamptz not null default clock_timestamp());
create index if not exists questions_recent on questions (created_at desc);
create table if not exists answers (id uuid primary key default gen_random_uuid(), question_id uuid not null references questions(id) on delete cascade, user_id uuid references users(id) on delete set null, author text not null, body text not null, created_at timestamptz not null default clock_timestamp());
create index if not exists answers_question on answers (question_id, created_at);
create table if not exists reports (question_id uuid not null references questions(id) on delete cascade, user_id uuid not null references users(id) on delete cascade, created_at timestamptz not null default now(), primary key (question_id, user_id));
create index if not exists enrollments_class on enrollments (class_id, class_date, status, created_at);
alter table users add column if not exists role text check (role in ('teacher', 'admin'));
alter table classes add column if not exists sample boolean;
alter table enrollments alter column user_id drop not null;
alter table enrollments add column if not exists guest_name text;
alter table enrollments add column if not exists present boolean;
create unique index if not exists enrollments_guest on enrollments (guest_name, class_id, class_date) where status <> 'cancelled' and guest_name is not null;
alter table questions add column if not exists checked_at timestamptz;
create table if not exists days_off (day date not null, class_id text not null default '', note text, primary key (day, class_id));
alter table enrollments add column if not exists called_off boolean not null default false;
alter table enrollments add column if not exists off_note text;
alter table enrollments add column if not exists off_seen boolean not null default false;
create table if not exists class_photos (class_id text primary key references classes(id) on delete cascade, data bytea not null, v text not null);
`;

const VERSION = 7; // SCHEMA를 고치면 올린다
// 첫 운영자: 사용자가 2026-12-28 18:09(한국 시간)에 처음 로그인한 카카오 계정. 그 시간대에 만든 계정이 하나일 때만 정한다.
const FIRST_ADMIN = `with one as (select id from users where provider = 'kakao' and created_at between '2026-12-28 18:00+09' and '2026-12-28 18:20+09')
  update users set role = 'admin' where id in (select id from one) and (select count(*) from one) = 1 and not exists (select 1 from users where role = 'admin')`;

/** 표를 만들거나 고친다. 판 번호가 같으면 건너뛰고, 잠금으로 동시에 고치는 것을 막는다. */
async function init(p: Pool) {
  const c = await p.connect();
  try {
    await c.query("begin; select pg_advisory_xact_lock(78); create table if not exists schema_version (v int not null);");
    if (((await c.query<{ v: number }>("select max(v) v from schema_version")).rows[0].v ?? 0) < VERSION) {
      await c.query(SCHEMA);
      const seed = CLASSES.map((x, i) => ({ ...x, place: null, sort: i, active: true, sample: true }));
      await c.query("insert into classes select * from json_populate_recordset(null::classes, $1) where not exists (select 1 from classes) on conflict do nothing", [JSON.stringify(seed)]);
      // 6판: 예시 수업을 늘렸다. 이미 쓰던 곳에도 없는 것만 한 번 더 넣는다. 이미 있는 수업은 고치지 않는다.
      await c.query("insert into classes select * from json_populate_recordset(null::classes, $1) on conflict do nothing", [JSON.stringify(seed)]);
      await c.query("update classes set sample = (id = any($1)) where sample is null", [CLASSES.map((x) => x.id)]);
      const n = (await c.query(FIRST_ADMIN)).rowCount;
      await c.query("insert into schema_version values ($1)", [VERSION]);
      console.log(`표를 ${VERSION}판으로 고침. 첫 운영자 지정 ${n}명`);
    }
    await c.query("commit");
  } catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
}

async function open() {
  if (!url) throw new Error("DATABASE_URL 없음");
  pool ??= new Pool({ connectionString: url, max: Number(process.env.DB_POOL_MAX) || 3, connectionTimeoutMillis: 8000 });
  // 실패하면 다음 요청에서 다시 시도한다.
  ready ??= init(pool).catch((e) => { ready = undefined; throw e; });
  await ready;
  return pool;
}

export async function query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await (await open()).query(sql, params)).rows as T[];
}

export async function tx<T>(run: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await (await open()).connect();
  try {
    await c.query("begin");
    const r = await run(c);
    await c.query("commit");
    return r;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally { c.release(); }
}

export async function closeDb() { await pool?.end(); pool = undefined; ready = undefined; }
