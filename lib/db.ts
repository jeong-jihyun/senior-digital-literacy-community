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
`;

async function init(p: Pool) {
  // 처음 한 번만 표를 만든다. 잠금으로 동시에 만드는 것을 막는다.
  await p.query(`begin; select pg_advisory_xact_lock(78); ${SCHEMA} commit;`);
  const seed = CLASSES.map((c, i) => ({ ...c, place: null, sort: i, active: true }));
  await p.query("insert into classes select * from json_populate_recordset(null::classes, $1) where not exists (select 1 from classes) on conflict do nothing", [JSON.stringify(seed)]);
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
