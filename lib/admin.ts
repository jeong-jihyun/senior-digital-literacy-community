import { randomBytes } from "node:crypto";
import { assign, missedInRow, type Learner } from "./assign.ts";
import { CATS, DAYS, LEVELS, type Class, type IconName } from "./classes.ts";
import { fromKey, hasStarted, nextDate, todayKey } from "./date.ts";
import { query, tx } from "./db.ts";
import { fillSeats, lock, type Status } from "./enroll.ts";
import { loadOff } from "./off.ts";
import { cleanText, hasPrivate, maskName } from "./text.ts";

const isUuid = (s: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(s);
export type AdminClass = Class & { active: boolean; sample: boolean };
const COLS = "id, title, cat, level, day, time, minutes, capacity, icon, summary, goals, place, active, coalesce(sample, false) sample, (select p.v from class_photos p where p.class_id = classes.id) photo";

/* 수업 */
export type ClassRow = AdminClass & { date: string; on: number; wait: number };
export async function listClasses(now?: Date): Promise<ClassRow[]> {
  const list = await query<AdminClass>(`select ${COLS} from classes order by active desc, sort, id`);
  const n = await query<{ class_id: string; d: string; on: number; wait: number }>(`select class_id, to_char(class_date, 'YYYY-MM-DD') d, count(*) filter (where status = 'on')::int "on", count(*) filter (where status = 'wait')::int wait from enrollments where status <> 'cancelled' and class_date >= $1 group by 1, 2`, [todayKey(now)]);
  const off = await offDays();
  return list.map((c) => { const date = nextDate(c, now, off).key, s = n.find((r) => r.class_id === c.id && r.d === date); return { ...c, date, on: s?.on ?? 0, wait: s?.wait ?? 0 }; });
}
export const offDays = () => loadOff({ query: async (s, p) => ({ rows: await query(s, p) }) });
export const getClass = async (id: string) => (await query<AdminClass>(`select ${COLS} from classes where id = $1`, [id]))[0] ?? null;

export type ClassInput = Pick<Class, "title" | "cat" | "level" | "day" | "time" | "minutes" | "capacity" | "summary" | "goals"> & { place: string | null; active: boolean; sample: boolean };
export function checkClass(v: Record<string, string>): ClassInput | string {
  const title = cleanText(v.title, 30), summary = cleanText(v.summary, 100), place = v.place?.trim() ? cleanText(v.place, 40) : null;
  const goals = (v.goals ?? "").split("\n").map((s) => s.trim()).filter(Boolean), minutes = Number(v.minutes), capacity = Number(v.capacity);
  if (!title) return "수업 이름을 30자 안으로 적어 주세요.";
  if (!summary) return "한 줄 소개를 100자 안으로 적어 주세요.";
  if (v.place?.trim() && !place) return "장소를 40자 안으로 적어 주세요.";
  if (!goals.length || goals.length > 5 || goals.some((g) => g.length > 50)) return "배우는 내용은 한 줄에 하나씩, 다섯 줄까지 적어 주세요. 한 줄은 50자까지예요.";
  if (!CATS.includes(v.cat as never) || !LEVELS.includes(v.level as never) || !DAYS.includes(v.day as never)) return "분야, 수준, 요일을 골라 주세요.";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.time ?? "")) return "시작 시간을 골라 주세요.";
  if (!Number.isInteger(minutes) || minutes < 10 || minutes > 300) return "수업 길이는 10분에서 300분 사이로 적어 주세요.";
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100) return "정원은 1명에서 100명 사이로 적어 주세요.";
  // 안내문에 그대로 나가는 글이므로 전화번호를 막는다.
  if ([title, summary, place ?? "", ...goals].some((s) => hasPrivate(s) || /\d{3,4}-\d{4}/.test(s))) return "전화번호처럼 보이는 숫자가 있어요. 안내문에 나가는 글이라 전화번호는 넣을 수 없어요.";
  return { title: title.replace(/\n/g, " "), summary: summary.replace(/\n/g, " "), place, goals, minutes, capacity, cat: v.cat as Class["cat"], level: v.level, day: v.day as Class["day"], time: v.time, active: v.active === "on", sample: v.sample === "on" };
}
const ICON: Record<Class["cat"], IconName> = { 스마트폰: "photo", 키오스크: "kiosk", 생활: "bus", AI: "spark" };

/** 수업을 만들거나 고친다. 앞으로 올 사람이 있으면 요일·시간을 바꾸거나 정원을 그 아래로 줄일 수 없다. */
export async function saveClass(id: string | null, v: ClassInput, now = new Date()): Promise<{ id: string } | { error: string }> {
  const vals = [v.title, v.cat, v.level, v.day, v.time, v.minutes, v.capacity, v.summary, JSON.stringify(v.goals), v.place, v.active, v.sample];
  if (!id) {
    const nid = `c-${randomBytes(4).toString("hex")}`;
    await query("insert into classes (id, title, cat, level, day, time, minutes, capacity, summary, goals, place, active, sample, icon, sort) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, (select coalesce(max(sort), 0) + 1 from classes))", [nid, ...vals, ICON[v.cat]]);
    return { id: nid };
  }
  return tx(async (t) => {
    const old = (await t.query<AdminClass>(`select ${COLS} from classes where id = $1`, [id])).rows[0];
    if (!old) return { error: "수업을 찾지 못했어요." };
    const date = nextDate(old, now, await loadOff(t)).key;
    await lock(t, id, date);
    const n = (await t.query<{ on: number; all: number }>(`select count(*) filter (where status = 'on')::int "on", count(*)::int "all" from enrollments where class_id = $1 and class_date = $2 and status <> 'cancelled'`, [id, date])).rows[0];
    if (n.all && (old.day !== v.day || old.time !== v.time)) return { error: `다음 수업에 신청하신 분이 ${n.all}명 있어서 요일과 시간은 바꿀 수 없어요.` };
    if (n.on > v.capacity) return { error: `이미 ${n.on}명이 신청해서 정원을 그보다 적게 줄일 수 없어요.` };
    await t.query("update classes set title = $2, cat = $3, level = $4, day = $5, time = $6, minutes = $7, capacity = $8, summary = $9, goals = $10, place = $11, active = $12, sample = $13 where id = $1", [id, ...vals]);
    await fillSeats(t, id, date, v.capacity);
    return { id };
  });
}

/* 명단과 출석 */
export type Person = { id: string; name: string; status: Status; guest: boolean; present: boolean | null };
export const roster = (classId: string, date: string) => query<Person>(`select e.id, coalesce(e.guest_name, u.name) name, e.status, e.user_id is null guest, e.present from enrollments e left join users u on u.id = e.user_id where e.class_id = $1 and e.class_date = $2 and e.status <> 'cancelled' order by e.status, e.created_at, e.id`, [classId, date]);

/** 운영자가 명단으로 넣은 분만 뺄 수 있다. 직접 신청한 분은 본인이 취소한다. */
export async function removeGuest(id: string, now = new Date()) {
  if (!isUuid(id)) return false;
  return tx(async (t) => {
    const e = (await t.query<{ class_id: string; d: string; time: string; capacity: number }>("select e.class_id, to_char(e.class_date, 'YYYY-MM-DD') d, c.time, c.capacity from enrollments e join classes c on c.id = e.class_id where e.id = $1 and e.user_id is null", [id])).rows[0];
    if (!e || hasStarted(e.d, e.time, now)) return false;
    await lock(t, e.class_id, e.d);
    const done = await t.query("update enrollments set status = 'cancelled' where id = $1 and status <> 'cancelled'", [id]);
    if (done.rowCount) await fillSeats(t, e.class_id, e.d, e.capacity);
    return !!done.rowCount;
  });
}

export type Session = { classId: string; title: string; date: string; time: string; on: number; marked: number };
/** 출석을 적을 수 있는 수업: 오늘과 지난 4주 */
export const listSessions = (now?: Date) => query<Session>(`select c.id "classId", c.title, c.time, to_char(e.class_date, 'YYYY-MM-DD') date, count(*)::int "on", count(e.present)::int marked from enrollments e join classes c on c.id = e.class_id where e.status = 'on' and e.class_date between $1::date - 28 and $1::date group by c.id, e.class_date order by e.class_date desc, c.time desc`, [todayKey(now)]);

export async function saveAttendance(classId: string, date: string, marks: Record<string, boolean>, now?: Date) {
  const ids = Object.keys(marks).filter(isUuid).slice(0, 200);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > todayKey(now) || !ids.length) return 0;
  return (await query("update enrollments e set present = v.p from (select unnest($3::uuid[]) id, unnest($4::boolean[]) p) v where e.id = v.id and e.class_id = $1 and e.class_date = $2 and e.status = 'on' returning e.id", [classId, date, ids, ids.map((i) => marks[i] === true)])).length;
}

/** 두 번 이상 이어서 못 오신 분. 안부 연락 참고용이며 평가나 불이익에 쓰지 않는다. */
export async function listMissed(now?: Date) {
  const r = await query<{ k: string; name: string; present: boolean }>("select coalesce(e.user_id::text, e.guest_name) k, coalesce(e.guest_name, u.name) name, e.present from enrollments e left join users u on u.id = e.user_id join classes c on c.id = e.class_id where e.status = 'on' and e.present is not null and e.class_date >= $1::date - 90 order by e.class_date, c.time", [todayKey(now)]);
  const by = new Map<string, { name: string; list: boolean[] }>();
  for (const x of r) { const p = by.get(x.k) ?? { name: x.name, list: [] }; p.list.push(x.present); by.set(x.k, p); }
  return [...by.values()].map((p) => ({ name: p.name, missed: missedInRow(p.list) })).filter((p) => p.missed >= 2);
}

/* 반 배정 */
export type Plan = { groups: { id: string; title: string; level: string; date: string; time: string; left: number; seats: string[]; wait: string[] }[]; none: string[]; already: string[] };
/** 남은 자리에 명단을 나눈다. commit이 있으면 그 결과가 미리 본 것과 같을 때만 명단에 넣는다. */
export async function planLearners(learners: Learner[], commit: string | null, now = new Date()): Promise<{ plan: Plan; sig: string; saved: boolean }> {
  return tx(async (t) => {
    const cs = (await t.query<Class>(`select ${COLS} from classes where active order by id`)).rows, dated = async () => { const off = await loadOff(t); return cs.map((c) => ({ c, date: nextDate(c, now, off).key })); };
    const first = await dated();
    for (const x of first) await lock(t, x.c.id, x.date); // 늘 같은 순서로 잠가 서로 기다리지 않게 한다
    const all = await dated();
    if (all.some((x, i) => x.date !== first[i].date)) commit = null; // 잠그는 사이 쉬는 날이 생겼으면 다시 보여 준다
    const n = (await t.query<{ class_id: string; d: string; status: string; name: string | null }>("select class_id, to_char(class_date, 'YYYY-MM-DD') d, status, guest_name name from enrollments where status <> 'cancelled' and class_date >= $1", [todayKey(now)])).rows.filter((r) => all.some((x) => x.c.id === r.class_id && x.date === r.d));
    const had = new Set(n.map((r) => r.name).filter(Boolean)), already = learners.filter((l) => had.has(l.name)).map((l) => l.name);
    const left = (id: string, cap: number) => Math.max(0, cap - n.filter((r) => r.class_id === id && r.status === "on").length);
    const r = assign(learners.filter((l) => !had.has(l.name)), all.map(({ c }) => ({ id: c.id, topic: c.cat, level: Math.max(0, (LEVELS as readonly string[]).indexOf(c.level)) + 1, day: c.day, cap: left(c.id, c.capacity) })));
    const plan: Plan = { none: r.none, already, groups: all.filter(({ c }) => r.seats[c.id].length || r.wait[c.id].length).map(({ c, date }) => ({ id: c.id, title: c.title, level: c.level, date, time: c.time, left: left(c.id, c.capacity), seats: r.seats[c.id], wait: r.wait[c.id] })) };
    const sig = JSON.stringify([plan.groups.map((g) => [g.id, g.date, g.seats, g.wait]), plan.none, plan.already]), saved = commit === sig && plan.groups.length > 0;
    if (saved) for (const g of plan.groups) for (const [names, st] of [[g.seats, "on"], [g.wait, "wait"]] as const)
      for (const name of names) await t.query("insert into enrollments (guest_name, class_id, class_date, status) values ($1, $2, $3, $4)", [name, g.id, g.date, st]);
    return { plan, sig, saved };
  });
}

/* 질문 */
export type AdminQuestion = { id: string; title: string; body: string; by: string; date: string; hidden: boolean; reported: boolean; answers: number };
export async function listAdminQuestions(admin: boolean, id: string | null = null): Promise<AdminQuestion[]> {
  const r = await query<Omit<AdminQuestion, "by"> & { name: string }>(`select * from (select q.id, q.title, q.body, u.name, q.hidden, q.created_at, to_char(q.created_at at time zone 'Asia/Seoul', 'YYYY-MM-DD') date, (select count(*)::int from answers a where a.question_id = q.id) answers, exists (select 1 from reports r where r.question_id = q.id and r.created_at > coalesce(q.checked_at, '-infinity')) reported from questions q join users u on u.id = q.user_id where ($1 or not q.hidden) and ($2::uuid is null or q.id = $2)) x order by (reported and $1 and not hidden) desc, (answers = 0 and not hidden) desc, created_at desc limit 100`, [admin, id]);
  return r.map(({ name, ...q }) => ({ id: q.id, title: q.title, body: q.body, date: q.date, hidden: q.hidden, answers: q.answers, by: maskName(name), reported: admin && q.reported }));
}
export const getAdminQuestion = async (id: string, admin: boolean) => (isUuid(id) ? (await listAdminQuestions(admin, id))[0] ?? null : null);
export type AdminAnswer = { id: string; body: string; by: string; date: string; mine: boolean };
export const listAnswers = (qid: string, userId: string) => isUuid(qid) ? query<AdminAnswer>("select id, body, author by, to_char(created_at at time zone 'Asia/Seoul', 'YYYY-MM-DD') date, coalesce(user_id = $2, false) mine from answers where question_id = $1 order by created_at", [qid, userId]) : Promise.resolve([]);
export async function addAnswer(qid: string, u: { id: string; name: string; role: string | null }, body: string) {
  if (!isUuid(qid)) return false;
  return (await query("insert into answers (question_id, user_id, author, body) select id, $2, $3, $4 from questions where id = $1 and not hidden returning id", [qid, u.id, authorName(u), body])).length > 0;
}
/** 답변에 보이는 이름. 운영자는 이름을 드러내지 않는다. */
export const authorName = (u: { name: string; role: string | null }) => (u.role === "admin" ? "배움마당 운영자" : `${u.name} 강사`);
export async function removeAnswer(id: string, u: { id: string; role: string | null }) {
  return isUuid(id) && (await query("delete from answers where id = $1 and (user_id = $2 or $3) returning id", [id, u.id, u.role === "admin"])).length > 0;
}
/** 숨기거나 다시 보이게 한다. 어느 쪽이든 신고를 확인한 것으로 본다. */
export async function setHidden(id: string, hidden: boolean) {
  return isUuid(id) && (await query("update questions set hidden = $2, checked_at = now() where id = $1 returning id", [id, hidden])).length > 0;
}

/* 강사 */
export const staffCode = (id: string) => `${id.slice(0, 4)}-${id.slice(4, 8)}`.toUpperCase();
export type Account = { id: string; name: string; provider: string; role: string | null };
export const listTeachers = () => query<Account>("select id, name, provider, role from users where role = 'teacher' order by name");
/** 본인이 알려 준 확인 번호로만 찾는다. 가입한 사람 목록은 보여 주지 않는다. */
export async function findByCode(code: string): Promise<Account | null> {
  const k = code.replace(/[\s-]/g, "").toLowerCase();
  if (!/^[0-9a-f]{8}$/.test(k)) return null;
  const r = await query<Account>("select id, name, provider, role from users where left(id::text, 8) = $1", [k]);
  return r.length === 1 ? r[0] : null;
}
export async function setTeacher(id: string, on: boolean) {
  return isUuid(id) && (await query("update users set role = $2 where id = $1 and role is distinct from 'admin' returning id", [id, on ? "teacher" : null])).length > 0;
}

/* 오늘 */
export async function overview(admin: boolean, now = new Date()) {
  const today = fromKey(todayKey(now)), week = todayKey(new Date(now.getTime() + 6 * 86400000));
  const [classes, sessions, qs, missed] = [await listClasses(now), await listSessions(now), await listAdminQuestions(admin), await listMissed(now)];
  const up = classes.filter((c) => c.active);
  return {
    today, week: up.filter((c) => c.date <= week).length, on: up.reduce((a, c) => a + c.on, 0), wait: up.filter((c) => c.wait),
    todo: qs.filter((q) => !q.answers && !q.hidden).length, reported: qs.filter((q) => q.reported && !q.hidden).length, missed: missed.length,
    todays: [...sessions.filter((s) => s.date === today.key), ...up.filter((c) => c.date === today.key && !sessions.some((s) => s.date === today.key && s.classId === c.id)).map((c): Session => ({ classId: c.id, title: c.title, date: c.date, time: c.time, on: 0, marked: 0 }))].sort((a, b) => (a.time < b.time ? -1 : 1)),
    unmarked: sessions.filter((s) => s.marked < s.on && s.date < today.key).length,
  };
}
