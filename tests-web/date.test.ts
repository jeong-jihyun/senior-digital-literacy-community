import { test } from "node:test";
import assert from "node:assert/strict";
import { CLASSES, filterClasses } from "../lib/classes.ts";
import { nextDate, nextSevenDays, timeText } from "../lib/date.ts";

const at = (s: string) => new Date(s + "+09:00");

test("오늘부터 7일을 한국 시간으로 만든다", () => {
  const w = nextSevenDays(at("2026-12-28T00:30:00"));
  assert.equal(w[0].key, "2026-12-28");
  assert.equal(w[0].day, "월");
  assert.equal(w[6].key, "2027-1-3");
});
test("수업 시작 전이면 오늘, 시작했으면 다음 주", () => {
  const c = { day: "화", time: "10:00" } as const;
  assert.equal(nextDate(c, at("2026-12-29T09:59:00")).key, "2026-12-29");
  assert.equal(nextDate(c, at("2026-12-29T10:00:00")).key, "2027-1-5");
});
test("공휴일(1월 1일 금요일)은 건너뛴다", () => {
  assert.equal(nextDate({ day: "금", time: "11:00" }, at("2026-12-28T09:00:00")).key, "2027-1-8");
});
test("시간을 쉬운 말로 바꾼다", () => {
  assert.equal(timeText("10:30"), "오전 10시 30분");
  assert.equal(timeText("14:00"), "오후 2시");
  assert.equal(timeText("12:00"), "오후 12시");
});
test("배우고 싶은 것과 요일로 거른다", () => {
  assert.equal(filterClasses(CLASSES).length, CLASSES.length);
  assert.deepEqual(filterClasses(CLASSES, "스마트폰", "목").map((c) => c.id), ["photo-album"]);
  assert.equal(filterClasses(CLASSES, "AI", "월").length, 0);
});
