// 반 배정과 출석 규칙. seniorlearn/core.py와 같은 결과가 나와야 한다.
import { DAYS } from "./classes.ts";

export type Learner = { name: string; level: number; topics: string[]; days: string[] };
export type Slot = { id: string; topic: string; level: number; day: string; cap: number };
export const LEARNERS_MAX = 200;

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
/** 배울 주제와 요일이 맞고, 수업 수준이 본인 수준 이하이거나 한 단계 위이면 후보 */
export const fits = (l: Learner, c: Slot) => l.topics.includes(c.topic) && l.days.includes(c.day) && c.level <= l.level + 1;

/** 이름순으로, 후보 중 같은 수준 → 낮은 수준 → 도전 순으로 넣고 정원이 차면 대기 */
export function assign(learners: Learner[], classes: Slot[]) {
  const seats: Record<string, string[]> = {}, wait: Record<string, string[]> = {}, none: string[] = [];
  for (const c of classes) { seats[c.id] = []; wait[c.id] = []; }
  for (const l of [...learners].sort((a, b) => cmp(a.name, b.name))) {
    const k = (c: Slot) => (c.level <= l.level ? l.level - c.level : 9);
    const cands = classes.filter((c) => fits(l, c)).sort((a, b) => k(a) - k(b) || cmp(a.id, b.id));
    if (!cands.length) { none.push(l.name); continue; }
    const free = cands.find((c) => seats[c.id].length < c.cap);
    if (free) seats[free.id].push(l.name); else wait[cands[0].id].push(l.name);
  }
  return { seats, wait, none };
}

/** 마지막 기록부터 이어서 못 온 횟수. 2번 이상이면 안부 연락을 권한다. */
export function missedInRow(present: boolean[]) {
  let n = 0;
  for (let i = present.length - 1; i >= 0 && !present[i]; i--) n++;
  return n;
}

function cells(text: string) {
  const rows: string[][] = [[""]];
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], row = rows[rows.length - 1];
    if (q) { if (ch !== '"') row[row.length - 1] += ch; else if (text[i + 1] === '"') { row[row.length - 1] += '"'; i++; } else q = false; }
    else if (ch === '"' && row[row.length - 1] === "") q = true;
    else if (ch === ",") row.push("");
    else if (ch === "\n") rows.push([""]);
    else row[row.length - 1] += ch;
  }
  return rows;
}

const HEAD = { name: ["이름", "name"], level: ["수준", "level"], topics: ["주제", "topics"], days: ["요일", "weekdays"] };
export type Bad = { line: number; name: string; why: string };

export function checkLearner(v: { name: unknown; level: unknown; topics: unknown; days: unknown }): Learner | string {
  const name = typeof v.name === "string" ? v.name.replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim() : "";
  if (!name || name.length > 20 || /\d{4,}/.test(name)) return "이름을 확인해 주세요.";
  const level = Number(v.level);
  if (![1, 2, 3].includes(level)) return "수준은 1, 2, 3 중 하나로 적어 주세요.";
  const list = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((s): s is string => typeof s === "string").map((s) => s.trim()).filter(Boolean))].slice(0, 10) : []);
  const days = list(v.days), topics = list(v.topics);
  if (!days.length || days.some((d) => !(DAYS as readonly string[]).includes(d))) return "요일은 ‘화;목’처럼 적어 주세요.";
  if (!topics.length) return "배우고 싶은 주제가 비어 있어요.";
  return { name, level, topics, days };
}

/** 명단 파일(CSV)을 읽는다. 전화번호 같은 다른 칸은 읽지 않고 버린다. */
export function parseLearners(text: string): { ok: Learner[]; bad: Bad[]; error?: string } {
  const rows = cells(text.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n")), head = rows[0].map((h) => h.trim());
  const at = Object.fromEntries(Object.entries(HEAD).map(([k, names]) => [k, head.findIndex((h) => names.includes(h))])) as Record<keyof typeof HEAD, number>;
  const miss = (Object.keys(HEAD) as (keyof typeof HEAD)[]).filter((k) => at[k] < 0).map((k) => HEAD[k][0]);
  if (miss.length) return { ok: [], bad: [], error: `첫 줄에 ${miss.map((m) => `‘${m}’`).join(", ")} 칸이 없어요.` };
  const ok: Learner[] = [], bad: Bad[] = [], split = (s = "") => s.split(/[;/·]/);
  rows.slice(1).forEach((r, i) => {
    if (r.every((x) => !x.trim())) return;
    const name = (r[at.name] ?? "").trim(), l = checkLearner({ name, level: (r[at.level] ?? "").trim(), topics: split(r[at.topics]), days: split(r[at.days]) });
    if (typeof l === "string") bad.push({ line: i + 2, name, why: l });
    else if (ok.some((o) => o.name === l.name)) bad.push({ line: i + 2, name, why: "같은 이름이 또 있어요. ‘김순자B’처럼 구분해 주세요." });
    else ok.push(l);
  });
  if (ok.length > LEARNERS_MAX) return { ok: [], bad: [], error: `한 번에 ${LEARNERS_MAX}명까지 올릴 수 있어요.` };
  if (!ok.length && !bad.length) return { ok, bad, error: "명단이 비어 있어요." };
  return { ok, bad };
}
