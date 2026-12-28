import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
process.env.DATABASE_URL = "postgres://postgres:postgres@127.0.0.1:55081/postgres?sslmode=disable";
process.env.DB_POOL_MAX = "1";
const { query, closeDb } = await import("../lib/db.ts");
const O = await import("../lib/off.ts");
const A = await import("../lib/admin.ts");
const { enroll, getBoard, listMine } = await import("../lib/enroll.ts");
let db: PGlite, server: PGLiteSocketServer, a = "", b = "";
const next = async (id: string) => (await getBoard()).items.find((i) => i.c.id === id)!;
before(async () => {
  db = await PGlite.create(); server = new PGLiteSocketServer({ db, port: 55081, host: "127.0.0.1" }); await server.start();
  const mk = async (n: string) => (await query<{ id: string }>("insert into users (provider, provider_id, name) values ('t', $1, $1) returning id", [n]))[0].id;
  a = await mk("김순자"); b = await mk("박영수");
});
after(async () => { await closeDb(); await server.stop(); await db.close(); });

test("쉬는 날 범위를 확인한다", () => {
  const now = new Date("2026-12-28T12:00:00+09:00"), e = (r: unknown) => typeof (r as { error?: string }).error === "string";
  assert.deepEqual(O.dayRange("2027-02-06", "2027-02-09", now), ["2027-02-06", "2027-02-07", "2027-02-08", "2027-02-09"]);
  for (const [f, t] of [["", ""], ["2027-02-30", "2027-02-30"], ["2026-12-27", "2026-12-28"], ["2027-02-09", "2027-02-06"], ["2027-02-01", "2027-02-15"], ["2029-01-01", "2029-01-01"]]) assert.ok(e(O.dayRange(f, t, now)), f + t);
  assert.ok(e(O.checkNote("문의 010-1234-5678"))); assert.equal(O.checkNote(" "), null); assert.equal(O.checkNote("설 연휴"), "설 연휴");
});
test("모두 쉬는 날에는 신청을 취소해 알리고 다음 주로 넘어간다", async () => {
  const i = await next("ai-first"), d = i.x.key;
  await enroll(a, "ai-first", d);
  await query("insert into enrollments (guest_name, class_id, class_date, status) values ('최명자', 'ai-first', $1, 'on')", [d]);
  assert.deepEqual((await O.willCancel([d])).map((h) => [h.users, h.guests]), [[1, ["최명자"]]]);
  assert.equal(await O.closeDays([d], "", "설 연휴"), 2);
  const after = (await next("ai-first")).x.key;
  assert.equal((Date.parse(after) - Date.parse(d)) / 86400000 % 7, 0); assert.ok(after > d);
  assert.equal((await listMine(a)).length, 0);
  const n = await O.listNotices(a);
  assert.deepEqual([n[0].note, n[0].date], ["설 연휴", d]);
  assert.deepEqual((await O.guestsToTell()).map((h) => h.guests), [["최명자"]]);
  assert.equal((await enroll(b, "ai-first", d)).ok, false); // 쉬는 날에는 신청할 수 없다
  await O.seeNotice(b, n[0].id); assert.equal((await O.listNotices(a)).length, 1); // 남의 소식은 지울 수 없다
  await O.seeNotice(a, n[0].id); assert.equal((await O.listNotices(a)).length, 0);
});
test("한 수업만 하루 취소하고 다시 연다", async () => {
  const d = (await next("photo-send")).x.key, other = (await next("bus-map")).x.key;
  await enroll(b, "photo-send", d);
  assert.equal(await O.stopSession("photo-send", "2020-01-01", null), null);
  assert.equal(await O.stopSession("photo-send", d, null), 1);
  assert.notEqual((await next("photo-send")).x.key, d);
  assert.equal((await next("bus-map")).x.key, other);
  assert.equal((await A.listClasses()).find((c) => c.id === "photo-send")!.on, 0);
  assert.equal(await O.reopen(d, "photo-send"), true);
  assert.equal((await next("photo-send")).x.key, d);
  assert.equal((await enroll(b, "photo-send", d)).ok, true);
});
test("반 배정도 쉬는 날을 피한다", async () => {
  const d = (await next("kiosk-order")).x.key;
  await O.closeDays([d], "", null);
  const p = await A.planLearners([{ name: "가나다", level: 1, topics: ["키오스크"], days: ["금"] }], null);
  assert.ok(p.plan.groups[0].date > d);
});
test("동영상 목록은 모양이 맞는 것만 읽는다", async () => {
  const { readVideos, lengthText } = await import("../lib/videos.ts"), ok = { id: "1f29aa419cbb4736", title: "사진 보내기", seconds: 65, video: "https://evil.example/x.mp4" };
  const r = readVideos({ videos: [ok, { ...ok, id: "../x" }, { ...ok, title: "" }, null] }, "https://a/");
  assert.deepEqual(r.map((v) => v.video), ["https://a/v/1f29aa419cbb4736.mp4"]);
  assert.deepEqual([readVideos(null), readVideos({})], [[], []]);
  assert.deepEqual([65, 120, 9].map(lengthText), ["1분 5초", "2분", "9초"]);
});
