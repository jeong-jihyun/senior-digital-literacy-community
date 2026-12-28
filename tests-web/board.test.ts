import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { PRACTICES, readProgress } from "../lib/practice.ts";
import { cleanText, hasPrivate, maskName } from "../lib/text.ts";

process.env.DATABASE_URL = "postgres://postgres:postgres@127.0.0.1:55079/postgres?sslmode=disable";
process.env.DB_POOL_MAX = "1";
const { query, closeDb } = await import("../lib/db.ts");
const { addQuestion, getQuestion, listQuestions, removeQuestion, reportQuestion } = await import("../lib/board.ts");
let db: PGlite, server: PGLiteSocketServer, a = "", b = "", id = "";
before(async () => {
  db = await PGlite.create();
  server = new PGLiteSocketServer({ db, port: 55079, host: "127.0.0.1" });
  await server.start();
  const mk = async (n: string) => (await query<{ id: string }>("insert into users (provider, provider_id, name) values ('test', $1, $1) returning id", [n]))[0].id;
  a = await mk("김순자"); b = await mk("박영수");
});
after(async () => { await closeDb(); await server.stop(); await db.close(); });

test("이름 가운데를 가린다", () => {
  assert.deepEqual(["김순자", "김자", "김", "남궁순자", ""].map(maskName), ["김*자", "김*", "김*", "남**자", "학습자"]);
});
test("연락처와 번호는 막고 평범한 숫자는 허용한다", () => {
  for (const s of ["010-1234-5678", "01012345678", "010 1234 5678", "+82 10-1234-5678", "02-123-4567 로 전화", "900101-1234567", "1234 5678 1234 5678", "110-123-456789", "０１０-１２３４-５６７８", "비밀번호는 1234", "인증번호 482913 왔어요", "a@b.com", "공일공 일이삼사"]) assert.equal(hasPrivate(s), true, s);
  for (const s of ["2026년 12월 28일 10시 30분", "4,000원짜리 라떼", "2026-12-28에 갔어요", "사진이 1234장 있어요", "인증번호가 뭐예요?", "1588 상담 전화"]) assert.equal(hasPrivate(s), false, s);
});
test("보이지 않는 글자를 지우고 길이를 지킨다", () => {
  assert.equal(cleanText(" 안녕\u202e\u0000\n\n\n\n하세요 ", 20), "안녕\n\n하세요");
  assert.equal(cleanText("가".repeat(61), 60), null);
  assert.equal(cleanText("  ", 60), null);
});
test("질문을 올리면 이름이 가려져 보인다", async () => {
  id = await addQuestion(a, "사진이 안 보여요", "어디에 있나요?");
  const { items } = await listQuestions(b);
  assert.deepEqual([items[0].by, items[0].mine, items[0].answers], ["김*자", false, 0]);
  assert.ok(!JSON.stringify([items, await getQuestion(id, b)]).includes("김순자"));
  assert.equal((await listQuestions(a)).items[0].mine, true);
  assert.equal((await listQuestions(null)).items.length, 1);
});
test("신고하면 신고한 사람 화면에서만 사라진다", async () => {
  assert.equal(await reportQuestion(a, id), false);
  assert.equal(await reportQuestion(b, id), true);
  assert.equal(await reportQuestion(b, id), false);
  assert.equal((await listQuestions(b)).items.length, 0);
  assert.equal((await listQuestions(null)).items.length, 1);
});
test("숨긴 글은 쓴 사람만 본다", async () => {
  await query("update questions set hidden = true where id = $1", [id]);
  assert.equal(await getQuestion(id, b), null);
  assert.equal((await getQuestion(id, a))?.hidden, true);
  assert.equal((await listQuestions(null)).items.length, 0);
});
test("남의 질문은 지울 수 없고, 하루 5개까지 올린다", async () => {
  assert.equal(await removeQuestion(b, id), false);
  for (let i = 0; i < 4; i++) assert.notEqual(await addQuestion(a, `질문 ${i}`, "내용"), "limit");
  assert.equal(await addQuestion(a, "여섯 번째", "내용"), "limit");
  assert.equal(await removeQuestion(a, id), true);
  assert.equal(await getQuestion("이상한 값", a), null);
});
test("탈퇴하면 질문도 지워진다", async () => {
  await query("delete from users where id = $1", [a]);
  assert.equal((await query("select 1 from questions")).length, 0);
});
test("연습은 단계마다 정답이 하나이고 안내에 그 이름이 있다", () => {
  for (const p of PRACTICES) for (const s of p.steps) {
    const ok = s.options.filter((o) => o.ok);
    assert.equal(ok.length, 1); assert.ok(s.say.includes(ok[0].label), s.say);
  }
});
test("망가진 연습 기록은 처음부터 시작한다", () => {
  assert.equal(readProgress("{{").photo.step, 0);
  assert.equal(readProgress('{"photo":{"step":99}}').photo.step, 0);
  assert.deepEqual(readProgress('{"photo":{"step":2,"solo":true}}').photo, { step: 2, solo: true, done: false });
  assert.equal(readProgress("null").kiosk.step, 0);
});
