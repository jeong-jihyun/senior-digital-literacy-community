// 메모리 데이터베이스로 신청·대기·취소를 시험한다.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

process.env.DATABASE_URL = "postgres://postgres:postgres@127.0.0.1:55078/postgres?sslmode=disable";
process.env.DB_POOL_MAX = "1";
const { query, closeDb } = await import("../lib/db.ts");
const { cancel, cleanName, enroll, getBoard, getMine, listMine, removeUser } = await import("../lib/enroll.ts");
const { nextDate } = await import("../lib/date.ts");
const { safeNext } = await import("../lib/oauth.ts");

let db: PGlite, server: PGLiteSocketServer;
const u: string[] = [];
const K = "kiosk-order", date = nextDate({ day: "금", time: "11:00" }).key;

before(async () => {
  db = await PGlite.create();
  server = new PGLiteSocketServer({ db, port: 55078, host: "127.0.0.1" });
  await server.start();
  for (let i = 0; i < 9; i++) u.push((await query<{ id: string }>("insert into users (provider, provider_id, name) values ('test', $1, $2) returning id", [String(i), `학습자${i}`]))[0].id);
});
after(async () => { await closeDb(); await server.stop(); await db.close(); });

test("정원까지 신청, 그 뒤는 대기 순서대로", async () => {
  const r = await Promise.all(u.slice(0, 8).map((id) => enroll(id, K, date)));
  assert.deepEqual(r.map((x) => x.ok && x.status), ["on", "on", "on", "on", "on", "on", "wait", "wait"]);
  const [m] = await listMine(u[7]);
  assert.equal(m.position, 2);
  const i = (await getBoard(u[6])).items.find((x) => x.c.id === K)!;
  assert.deepEqual([i.on, i.wait, i.mine?.status], [6, 2, "wait"]);
});
test("같은 수업을 두 번 신청할 수 없다", async () => {
  const r = await enroll(u[0], K, date);
  assert.ok(!r.ok && r.why === "dup" && r.id);
});
test("남의 신청은 보거나 취소할 수 없다", async () => {
  const [m] = await listMine(u[0]);
  assert.equal(await getMine(u[1], m.id), null);
  assert.equal(await cancel(u[1], m.id), "gone");
  assert.equal(await cancel(u[1], "x' or 1=1"), "gone");
});
test("취소하면 먼저 기다린 사람이 올라간다", async () => {
  const [m] = await listMine(u[0]);
  assert.equal(await cancel(u[0], m.id), "ok");
  assert.equal(await cancel(u[0], m.id), "gone");
  const [a] = await listMine(u[6]), [b] = await listMine(u[7]);
  assert.deepEqual([a.status, a.promoted, b.status, b.position], ["on", true, "wait", 1]);
});
test("취소한 사람이 다시 신청하면 맨 뒤에서 기다린다", async () => {
  const r = await enroll(u[0], K, date);
  assert.ok(r.ok && r.status === "wait");
  assert.equal((await listMine(u[0]))[0].position, 2);
});
test("기다리던 사람이 취소해도 자리는 그대로", async () => {
  const [m] = await listMine(u[7]);
  assert.equal(await cancel(u[7], m.id), "ok");
  assert.equal((await listMine(u[0]))[0].position, 1);
});
test("탈퇴하면 자리가 넘어가고 기록이 지워진다", async () => {
  await removeUser(u[1]);
  assert.equal((await listMine(u[0]))[0].status, "on");
  assert.equal((await query("select 1 from enrollments where user_id = $1", [u[1]])).length, 0);
});
test("없는 수업, 다른 날짜, 시작한 수업은 받지 않는다", async () => {
  const no = async (c: string, d: string, now?: Date) => { const r = await enroll(u[8], c, d, now); return r.ok ? "ok" : r.why; };
  assert.equal(await no("none", date), "gone");
  assert.equal(await no(K, "2020-01-01"), "started");
  const start = new Date(`${date}T11:00:00+09:00`);
  assert.equal(await no(K, date, start), "started");
  assert.equal(await cancel(u[0], (await listMine(u[0]))[0].id, start), "started");
});
test("이름과 돌아갈 주소를 확인한다", () => {
  assert.equal(cleanName("  김  순자 "), "김 순자");
  assert.equal(cleanName("01012345678"), null);
  assert.equal(cleanName(" "), null);
  assert.equal(safeNext("/classes/kiosk-order/apply"), "/classes/kiosk-order/apply");
  for (const v of ["//evil.com", "/\\evil.com", "https://evil.com", null, "/api/auth/kakao"]) assert.equal(safeNext(v), "/learning");
});
