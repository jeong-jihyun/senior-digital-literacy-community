import type { PoolClient } from "pg";
import type { Class } from "./classes.ts";
import { fromKey, hasStarted, nextDate, todayKey, type Off } from "./date.ts";
import { query, tx } from "./db.ts";
import { lock } from "./enroll.ts";
import { cleanText, hasPrivate } from "./text.ts";

type Q = { query: (sql: string, p?: unknown[]) => Promise<{ rows: { k: string }[] }> };
export async function loadOff(q: Q | PoolClient): Promise<Off> {
  return new Set((await (q as Q).query("select case when class_id = '' then '' else class_id || '/' end || to_char(day, 'YYYY-MM-DD') k from days_off where day >= current_date - 1")).rows.map((r) => r.k));
}

export const RANGE_MAX = 14;
const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && fromKey(s).key === s;
export function checkNote(v: string): string | null | { error: string } {
  if (!v.trim()) return null;
  const s = cleanText(v, 40)?.replace(/\n/g, " ");
  if (!s) return { error: "까닭은 40자 안으로 적어 주세요." };
  return hasPrivate(s) || /\d{3,4}-\d{4}/.test(s) ? { error: "신청하신 분께 보이는 글이라 전화번호는 넣을 수 없어요." } : s;
}
/** 첫날부터 마지막 날까지의 날짜들. 잘못되면 까닭을 돌려준다. */
export function dayRange(from: string, to: string, now?: Date): string[] | { error: string } {
  if (!isDay(from) || !isDay(to)) return { error: "쉬는 날을 골라 주세요." };
  const today = todayKey(now), n = (Date.parse(to) - Date.parse(from)) / 86400000 + 1;
  if (from < today) return { error: "지난 날은 고를 수 없어요." };
  if (n < 1) return { error: "마지막 날이 첫날보다 앞서 있어요." };
  if (n > RANGE_MAX) return { error: `한 번에 ${RANGE_MAX}일까지 고를 수 있어요.` };
  if (Date.parse(from) - Date.parse(today) > 400 * 86400000) return { error: "너무 먼 날이에요. 1년 안에서 골라 주세요." };
  return Array.from({ length: n }, (_, i) => new Date(Date.parse(from) + i * 86400000).toISOString().slice(0, 10));
}

export type Hit = { title: string; date: string; users: number; guests: string[] };
const HIT = `select c.title, to_char(e.class_date, 'YYYY-MM-DD') date, count(e.user_id)::int users, coalesce(array_agg(e.guest_name order by e.guest_name) filter (where e.guest_name is not null), '{}') guests from enrollments e join classes c on c.id = e.class_id where `;
/** 그날 쉬면 취소되는 신청 */
export const willCancel = (days: string[], classId = "") => query<Hit>(`${HIT} e.status <> 'cancelled' and e.class_date = any($1::date[]) and ($2 = '' or e.class_id = $2) and (e.class_date + c.time::time) at time zone 'Asia/Seoul' > now() group by c.id, e.class_date order by e.class_date, c.time`, [days, classId]);

/** 쉬는 날로 정하고, 아직 시작하지 않은 그날 신청을 모두 취소한다. classId가 비면 모든 수업이 쉰다. */
export async function closeDays(days: string[], classId: string, note: string | null, now = new Date()) {
  return tx(async (t) => {
    const cs = (await t.query<Pick<Class, "id" | "time">>("select id, time from classes where $1 = '' or id = $1 order by id", [classId])).rows;
    for (const c of cs) for (const d of days) await lock(t, c.id, d);
    for (const d of days) await t.query("insert into days_off (day, class_id, note) values ($1, $2, $3) on conflict (day, class_id) do update set note = excluded.note", [d, classId, note]);
    let n = 0;
    for (const c of cs) {
      const open = days.filter((d) => !hasStarted(d, c.time, now));
      n += (await t.query("update enrollments set status = 'cancelled', called_off = true, off_note = $3 where class_id = $1 and class_date = any($2::date[]) and status <> 'cancelled'", [c.id, open, note])).rowCount ?? 0;
    }
    return n;
  });
}
/** 한 수업의 다음 날짜만 쉰다. 화면에서 본 날짜와 다르면 하지 않는다. */
export async function stopSession(classId: string, date: string, note: string | null, now = new Date()) {
  const c = (await query<Class>("select id, day, time from classes where id = $1", [classId]))[0];
  if (!c || nextDate(c, now, await loadOff({ query: async (s, p) => ({ rows: await query(s, p) }) })).key !== date) return null;
  return closeDays([date], classId, note, now);
}
export const reopen = async (day: string, classId: string) => isDay(day) && (await query("delete from days_off where day = $1 and class_id = $2 returning day", [day, classId])).length > 0;

export type OffRow = { day: string; classId: string; title: string | null; note: string | null };
export const listOff = (now?: Date) => query<OffRow>("select to_char(o.day, 'YYYY-MM-DD') \"day\", o.class_id \"classId\", c.title, o.note from days_off o left join classes c on c.id = o.class_id where o.day >= $1 order by o.day, c.title nulls first", [todayKey(now)]);
/** 앱이 없어 직접 알려 드려야 하는 분 */
export const guestsToTell = (now?: Date) => query<Hit>(`${HIT} e.called_off and e.guest_name is not null and e.class_date >= $1 group by c.id, e.class_date order by e.class_date, c.time`, [todayKey(now)]);

export type Notice = { id: string; classId: string; title: string; date: string; time: string; note: string | null };
/** 학습자에게 보여 줄 취소 소식. 확인을 누르거나 그날이 지나면 사라진다. */
export const listNotices = (userId: string, now?: Date) => query<Notice>("select e.id, c.id \"classId\", c.title, to_char(e.class_date, 'YYYY-MM-DD') date, c.time, e.off_note note from enrollments e join classes c on c.id = e.class_id where e.user_id = $1 and e.called_off and not e.off_seen and e.class_date >= $2 order by e.class_date, c.time", [userId, todayKey(now)]);
export async function seeNotice(userId: string, id: string) {
  if (/^[0-9a-f-]{36}$/.test(id)) await query("update enrollments set off_seen = true where id = $1 and user_id = $2 and called_off", [id, userId]);
}
