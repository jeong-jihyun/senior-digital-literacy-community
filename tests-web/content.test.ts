// 배움 내용이 서로 잘 이어지는지, 넣지 않기로 한 것이 들어가지 않았는지 본다.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CLASSES } from "../lib/classes.ts";
import { FAQ } from "../lib/faq.ts";
import { COURSES, GUIDES, guideOfDay, guidesOf, readLearned } from "../lib/guides.ts";
import { PRACTICE_GROUPS, PRACTICES } from "../lib/practice.ts";
import { CASES } from "../lib/safety.ts";
import { WORDS } from "../lib/words.ts";

const uniq = (a: string[]) => assert.equal(new Set(a).size, a.length, a.filter((x, i) => a.indexOf(x) !== i).join());
test("번호와 이름이 겹치지 않고 연결이 끊기지 않는다", () => {
  uniq(GUIDES.map((g) => g.id)); uniq(PRACTICES.map((p) => p.id)); uniq(CLASSES.map((c) => c.id)); uniq(WORDS.map((w) => w.w));
  for (const g of GUIDES) if (g.practice) assert.ok(PRACTICES.some((p) => p.id === g.practice), g.id);
  for (const p of PRACTICES) { assert.ok(CLASSES.some((c) => c.id === p.classId), p.id); for (const s of p.steps) uniq(s.options.map((o) => o.label)); }
  for (const c of COURSES) assert.ok(guidesOf(c.id).length >= 6);
  for (const g of PRACTICE_GROUPS) assert.ok(PRACTICES.some((p) => p.group === g));
});
test("같은 요일 같은 시간에 예시 수업이 겹치지 않는다", () => uniq(CLASSES.map((c) => c.day + c.time)));
test("전화번호와 인터넷 주소를 넣지 않는다", () => {
  const all = JSON.stringify([GUIDES, PRACTICES, CASES, WORDS, FAQ, CLASSES]);
  assert.doesNotMatch(all, /\d{2,4}-\d{3,4}(-\d{4})?/); assert.doesNotMatch(all, /https?:|www\.|\.com|\.kr/);
});
test("오늘의 배움은 날마다 바뀌고 28일이면 한 바퀴 돈다", () => {
  assert.notEqual(guideOfDay("2026-12-28").id, guideOfDay("2026-12-29").id);
  assert.equal(guideOfDay("2026-12-28").id, guideOfDay("2027-01-25").id);
});
test("망가진 기록은 버린다", () => {
  assert.deepEqual(readLearned("{{"), []); assert.deepEqual(readLearned('{"a":1}'), []); assert.deepEqual(readLearned('["없는것","wifi"]'), ["wifi"]);
});
