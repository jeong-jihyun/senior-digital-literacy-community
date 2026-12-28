import { DAYS, type Class, type Day } from "./classes.ts";

export type YMD = { y: number; m: number; d: number; day: Day; key: string };

const DAY_MS = 86400000;
// 날짜가 고정된 공휴일에는 수업을 쉰다. 설·추석처럼 해마다 바뀌는 날은 운영자가 ‘쉬는 날’에 넣는다(lib/off.ts).
const CLOSED = new Set(["1-1", "3-1", "5-5", "6-6", "8-15", "10-3", "10-9", "12-25"]);

/** 한국 시간 기준 오늘 0시를 UTC 숫자로 나타낸 값과 지금 시각(분) */
export function koreaNow(now = new Date()) {
  const k = new Date(now.getTime() + 9 * 3600000);
  return { base: Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()), minutes: k.getUTCHours() * 60 + k.getUTCMinutes() };
}

function ymd(ms: number): YMD {
  const t = new Date(ms), y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, d = t.getUTCDate();
  return { y, m, d, day: DAYS[(t.getUTCDay() + 6) % 7], key: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` };
}

export const isClosed = (x: YMD) => CLOSED.has(`${x.m}-${x.d}`);

/** 오늘부터 7일 */
export function nextSevenDays(now?: Date) {
  const { base } = koreaNow(now);
  return Array.from({ length: 7 }, (_, i) => ymd(base + i * DAY_MS));
}

export const todayKey = (now?: Date) => nextSevenDays(now)[0].key;

/** 쉬는 날 모음: 모두 쉬면 "날짜", 한 수업만 쉬면 "수업/날짜" */
export type Off = ReadonlySet<string>;
/** 다음 수업 날짜. 오늘 수업이 이미 시작했거나 쉬는 날이면 그다음 주로 넘어간다. */
export function nextDate(c: Pick<Class, "day" | "time"> & { id?: string }, now?: Date, off?: Off): YMD {
  const { base, minutes } = koreaNow(now);
  const [h, mi] = c.time.split(":").map(Number);
  for (let i = 0; i < 800; i++) {
    const x = ymd(base + i * DAY_MS);
    if (x.day === c.day && !isClosed(x) && !off?.has(x.key) && !off?.has(`${c.id}/${x.key}`) && !(i === 0 && minutes >= h * 60 + mi)) return x;
  }
  throw new Error("수업 날짜를 찾지 못했습니다");
}

export function timeText(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${h < 12 ? "오전" : "오후"} ${h > 12 ? h - 12 : h}시${m ? ` ${m}분` : ""}`;
}
export const dateText = (x: YMD) => `${x.m}월 ${x.d}일`;

/** "2027-01-08" 꼴의 날짜를 화면용으로 바꾼다. */
export function fromKey(key: string): YMD {
  const [y, m, d] = key.split("-").map(Number);
  return ymd(Date.UTC(y, m - 1, d));
}

/** 수업이 이미 시작했는지 (한국 시간) */
export function hasStarted(key: string, time: string, now = new Date()) {
  return new Date(`${key}T${time}:00+09:00`).getTime() <= now.getTime();
}
