import type { PoolClient } from "pg";
import { CLASSES, type Class } from "./classes.ts";
import { dbReady, query, tx } from "./db.ts";
import { loadOff } from "./off.ts";
import { hasStarted, nextDate, type YMD } from "./date.ts";

export type Status = "on" | "wait";
export type Board = { ready: boolean; items: { c: Class; x: YMD; on: number; wait: number; mine: { id: string; status: Status } | null }[] };
export type Mine = { id: string; status: Status; date: string; promoted: boolean; position: number; c: Class };

const COLS = "id, title, cat, level, day, time, minutes, capacity, icon, summary, goals, place, sample, (select p.v from class_photos p where p.class_id = classes.id) photo";
const isUuid = (s: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(s);

/** 수업 목록과 다음 수업의 자리. 데이터베이스가 안 되면 예시 수업만 보여 준다. */
export async function getBoard(userId?: string): Promise<Board> {
  if (dbReady) try {
    const list = await query<Class>(`select ${COLS} from classes where active order by sort, id`);
    const off = await loadOff({ query: async (s, p) => ({ rows: await query(s, p) }) });
    const seats = await query<{ class_id: string; d: string; on: number; wait: number }>(
      `select class_id, to_char(class_date, 'YYYY-MM-DD') d, count(*) filter (where status = 'on')::int "on", count(*) filter (where status = 'wait')::int wait
       from enrollments where class_date >= current_date - 1 and status <> 'cancelled' group by 1, 2`);
    const mine = userId ? await query<{ id: string; class_id: string; d: string; status: Status }>(
      "select id, class_id, to_char(class_date, 'YYYY-MM-DD') d, status from enrollments where user_id = $1 and status <> 'cancelled' and class_date >= current_date - 1", [userId]) : [];
    return { ready: true, items: list.map((c) => {
      const x = nextDate(c, undefined, off), s = seats.find((r) => r.class_id === c.id && r.d === x.key), m = mine.find((r) => r.class_id === c.id && r.d === x.key);
      return { c, x, on: s?.on ?? 0, wait: s?.wait ?? 0, mine: m ? { id: m.id, status: m.status } : null };
    }) };
  } catch (e) { console.error("수업 목록", e instanceof Error ? e.message : e); }
  return { ready: false, items: CLASSES.map((c) => ({ c: { ...c, sample: true }, x: nextDate(c), on: 0, wait: 0, mine: null })) };
}

export const lock = (c: PoolClient, classId: string, date: string) => c.query("select pg_advisory_xact_lock(78, hashtext($1))", [`${classId}/${date}`]);

/** 빈자리만큼 먼저 기다린 사람부터 신청으로 올린다. lock 안에서 부른다. */
export async function fillSeats(t: PoolClient, classId: string, date: string, capacity: number) {
  const n = (await t.query<{ n: number }>("select count(*)::int n from enrollments where class_id = $1 and class_date = $2 and status = 'on'", [classId, date])).rows[0].n;
  if (n < capacity) await t.query(
    `update enrollments set status = 'on', promoted_at = now() where id in
     (select id from enrollments where class_id = $1 and class_date = $2 and status = 'wait' order by created_at, id limit $3)`, [classId, date, capacity - n]);
}

export type EnrollResult = { ok: true; id: string; status: Status } | { ok: false; why: "gone" | "started" | "dup"; id?: string };

/** 자리가 있으면 신청, 없으면 대기. 같은 수업·날짜는 한 명씩 차례로 처리한다. */
export async function enroll(userId: string, classId: string, date: string, now = new Date()): Promise<EnrollResult> {
  return tx(async (t) => {
    await lock(t, classId, date);
    const c = (await t.query<Class>(`select ${COLS} from classes where id = $1 and active`, [classId])).rows[0];
    if (!c) return { ok: false, why: "gone" };
    if (nextDate(c, now, await loadOff(t)).key !== date) return { ok: false, why: "started" };
    const dup = (await t.query<{ id: string }>("select id from enrollments where user_id = $1 and class_id = $2 and class_date = $3 and status <> 'cancelled'", [userId, classId, date])).rows[0];
    if (dup) return { ok: false, why: "dup", id: dup.id };
    const n = (await t.query<{ n: number }>("select count(*)::int n from enrollments where class_id = $1 and class_date = $2 and status = 'on'", [classId, date])).rows[0].n;
    const status: Status = n < c.capacity ? "on" : "wait";
    const { id } = (await t.query<{ id: string }>("insert into enrollments (user_id, class_id, class_date, status) values ($1, $2, $3, $4) returning id", [userId, classId, date, status])).rows[0];
    return { ok: true, id, status };
  });
}

/** 취소하고, 빈자리가 생기면 가장 먼저 기다린 사람을 신청으로 올린다. */
export async function cancel(userId: string, id: string, now = new Date()): Promise<"ok" | "gone" | "started"> {
  if (!isUuid(id)) return "gone";
  return tx(async (t) => {
    const e = (await t.query<{ class_id: string; d: string; time: string; capacity: number }>(
      "select e.class_id, to_char(e.class_date, 'YYYY-MM-DD') d, c.time, c.capacity from enrollments e join classes c on c.id = e.class_id where e.id = $1 and e.user_id = $2", [id, userId])).rows[0];
    if (!e) return "gone";
    if (hasStarted(e.d, e.time, now)) return "started";
    await lock(t, e.class_id, e.d);
    const done = await t.query("update enrollments set status = 'cancelled' where id = $1 and status <> 'cancelled'", [id]);
    if (!done.rowCount) return "gone";
    await fillSeats(t, e.class_id, e.d, e.capacity);
    return "ok";
  });
}

const MINE = `select e.id, e.status, to_char(e.class_date, 'YYYY-MM-DD') date, e.promoted_at is not null promoted,
  case when e.status = 'wait' then (select count(*)::int from enrollments w where w.class_id = e.class_id and w.class_date = e.class_date and w.status = 'wait' and (w.created_at, w.id) <= (e.created_at, e.id)) else 0 end "position",
  json_build_object('id', c.id, 'title', c.title, 'cat', c.cat, 'level', c.level, 'day', c.day, 'time', c.time, 'minutes', c.minutes, 'capacity', c.capacity, 'icon', c.icon, 'summary', c.summary, 'goals', c.goals, 'place', c.place, 'sample', c.sample) c
  from enrollments e join classes c on c.id = e.class_id where e.user_id = $1 and e.status <> 'cancelled'`;

export const listMine = (userId: string) => query<Mine>(`${MINE} order by e.class_date, c.time`, [userId]);
export async function getMine(userId: string, id: string): Promise<Mine | null> {
  return isUuid(id) ? (await query<Mine>(`${MINE} and e.id = $2`, [userId, id]))[0] ?? null : null;
}

/** 앞으로 있을 신청을 모두 취소해 자리를 넘긴 뒤 계정과 기록을 지운다. */
export async function removeUser(userId: string) {
  for (const m of await listMine(userId)) if (!hasStarted(m.date, m.c.time)) await cancel(userId, m.id);
  await query("delete from users where id = $1", [userId]);
}

export function cleanName(v: unknown) {
  const s = typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim() : "";
  return s.length >= 1 && s.length <= 20 && !/\d{4,}/.test(s) ? s : null;
}
