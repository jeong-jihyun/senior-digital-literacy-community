import { query, tx } from "./db.ts";
import { DAILY_MAX, maskName } from "./text.ts";

const isUuid = (s: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(s);
export const PAGE = 20;
export type Row = { id: string; title: string; date: string; by: string; answers: number; mine: boolean };
export type Question = Row & { body: string; hidden: boolean; reported: boolean; list: { id: string; body: string; by: string; date: string }[] };
type Raw = { id: string; title: string; date: string; name: string; answers: number; mine: boolean };

const COLS = `q.id, q.title, to_char(q.created_at at time zone 'Asia/Seoul', 'YYYY-MM-DD') date, u.name, (select count(*)::int from answers a where a.question_id = q.id) answers, coalesce(q.user_id = $1::uuid, false) mine`;
// 이름은 서버에서 가린 뒤에만 화면으로 보낸다.
const row = ({ name, ...r }: Raw): Row => ({ ...r, by: maskName(name) });

/** 최근 질문. 숨긴 글과 내가 신고한 글은 빼고 보여 준다. */
export async function listQuestions(userId: string | null, page = 1) {
  const r = await query<Raw>(`select ${COLS} from questions q join users u on u.id = q.user_id where not q.hidden and not exists (select 1 from reports r where r.question_id = q.id and r.user_id = $1::uuid) order by q.created_at desc, q.id limit $2 offset $3`, [userId, PAGE + 1, (page - 1) * PAGE]);
  return { items: r.slice(0, PAGE).map(row), more: r.length > PAGE };
}

export async function getQuestion(id: string, userId: string | null): Promise<Question | null> {
  if (!isUuid(id)) return null;
  const q = (await query<Raw & { body: string; hidden: boolean; reported: boolean }>(`select ${COLS}, q.body, q.hidden, exists (select 1 from reports r where r.question_id = q.id and r.user_id = $1::uuid) reported from questions q join users u on u.id = q.user_id where q.id = $2`, [userId, id]))[0];
  if (!q || (q.hidden && !q.mine)) return null;
  const list = await query<{ id: string; body: string; by: string; date: string }>("select id, body, author by, to_char(created_at at time zone 'Asia/Seoul', 'YYYY-MM-DD') date from answers where question_id = $1 order by created_at", [id]);
  const { body, hidden, reported, ...r } = q;
  return { ...row(r), body, hidden, reported, list };
}

/** 질문을 올린다. 한 사람이 하루(한국 시간)에 정해진 수까지만 올릴 수 있다. */
export async function addQuestion(userId: string, title: string, body: string): Promise<string | "limit"> {
  return tx(async (t) => {
    await t.query("select pg_advisory_xact_lock(79, hashtext($1))", [userId]);
    const n = (await t.query<{ n: number }>("select count(*)::int n from questions where user_id = $1 and (created_at at time zone 'Asia/Seoul')::date = (now() at time zone 'Asia/Seoul')::date", [userId])).rows[0].n;
    if (n >= DAILY_MAX) return "limit";
    return (await t.query<{ id: string }>("insert into questions (user_id, title, body) values ($1, $2, $3) returning id", [userId, title, body])).rows[0].id;
  });
}
export async function reportQuestion(userId: string, id: string) {
  if (!isUuid(id)) return false;
  return (await query("insert into reports (question_id, user_id) select id, $2 from questions where id = $1 and user_id <> $2 and not hidden on conflict do nothing returning question_id", [id, userId])).length > 0;
}
export async function removeQuestion(userId: string, id: string) {
  return isUuid(id) && (await query("delete from questions where id = $1 and user_id = $2 returning id", [id, userId])).length > 0;
}
