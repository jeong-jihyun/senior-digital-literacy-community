import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { assign, missedInRow, parseLearners } from "../lib/assign.ts";

process.env.DATABASE_URL = "postgres://postgres:postgres@127.0.0.1:55080/postgres?sslmode=disable";
process.env.DB_POOL_MAX = "1";
const { query, closeDb } = await import("../lib/db.ts");
const A = await import("../lib/admin.ts");
const { enroll, getBoard, listMine } = await import("../lib/enroll.ts");
const { addQuestion, getQuestion, reportQuestion } = await import("../lib/board.ts");
const { nextDate, todayKey } = await import("../lib/date.ts");
let db: PGlite, server: PGLiteSocketServer;
const u: Record<string, string> = {};
const V = { title: "문자 보내기", cat: "스마트폰", level: "기초", day: "월", time: "10:00", minutes: "60", capacity: "2", place: "배움터 2층", summary: "문자를 보내요.", goals: "글자를 써요.\n보내요.", active: "on" };
const input = (o = {}) => { const r = A.checkClass({ ...V, ...o }); if (typeof r === "string") throw new Error(r); return r; };
before(async () => {
  db = await PGlite.create();
  // 3단계까지의 표와 자료가 있는 상태에서 고쳐지는지 본다.
  await db.exec(`create table users (id uuid primary key default gen_random_uuid(), provider text not null, provider_id text not null, name text not null, created_at timestamptz not null default now(), unique (provider, provider_id));
    insert into users (provider, provider_id, name, created_at) values ('kakao', 'k', '운영', '2026-12-28 18:09:10+09'), ('google', 'g', '구글', '2026-12-28 18:10+09'), ('kakao', 'late', '나중', '2026-12-28 18:40+09');`);
  server = new PGLiteSocketServer({ db, port: 55080, host: "127.0.0.1" });
  await server.start();
  for (const n of ["김순자", "박영수", "이하나"]) u[n] = (await query<{ id: string }>("insert into users (provider, provider_id, name) values ('t', $1, $1) returning id", [n]))[0].id;
});
after(async () => { await closeDb(); await server.stop(); await db.close(); });

test("첫 운영자는 정해 둔 시간의 카카오 계정 하나뿐이다", async () => {
  assert.deepEqual((await query("select name from users where role = 'admin'")).map((r) => r.name), ["운영"]);
});
test("반 배정이 파이썬 도구의 예시와 같다", () => {
  const L = (name: string, level: number, topics: string, days: string) => ({ name, level, topics: topics.split(";"), days: days.split(";") });
  const r = assign([L("박영수", 2, "카카오톡;송금", "화"), L("김순자", 1, "카카오톡;사진", "화;목"), L("이말순", 1, "카카오톡", "화"), L("최철수", 3, "키오스크", "금"), L("한복순", 1, "송금", "토")],
    [{ id: "C1", topic: "카카오톡", level: 1, day: "화", cap: 2 }, { id: "C2", topic: "카카오톡", level: 2, day: "화", cap: 1 }, { id: "C3", topic: "사진", level: 1, day: "목", cap: 5 }, { id: "C4", topic: "키오스크", level: 3, day: "금", cap: 5 }]);
  assert.deepEqual(r, { seats: { C1: ["김순자", "이말순"], C2: ["박영수"], C3: [], C4: ["최철수"] }, wait: { C1: [], C2: [], C3: [], C4: [] }, none: ["한복순"] });
});
test("명단 파일에서 필요한 칸만 읽고 잘못된 줄을 알려 준다", () => {
  const r = parseLearners('\ufeffname,phone,level,topics,weekdays\r\n김순자,010-1234-5678,1,"생활;AI",화;목\r\n정미영,,0,생활,화\r\n\r\n김순자,,1,생활,화\r\n최,,1,생활,금요일\r\n');
  assert.deepEqual(r.ok, [{ name: "김순자", level: 1, topics: ["생활", "AI"], days: ["화", "목"] }]);
  assert.deepEqual(r.bad.map((b) => b.line), [3, 5, 6]);
  assert.ok(!JSON.stringify(r).includes("010"));
  assert.match(parseLearners("이름,수준\n").error!, /주제.*요일/);
  assert.equal(parseLearners("이름,수준,주제,요일\n가나,2,AI,토").ok.length, 1);
});
test("수업 글에 전화번호를 넣을 수 없다", () => {
  assert.equal(typeof A.checkClass({ ...V, place: "2층 02-123-4567" }), "string");
  assert.equal(typeof A.checkClass({ ...V, place: "2층 1588-1234" }), "string");
  for (const o of [{ title: "" }, { time: "25:00" }, { capacity: "0" }, { day: "없음" }, { goals: "" }]) assert.equal(typeof A.checkClass({ ...V, ...o }), "string");
});
test("수업을 만들고, 신청한 분이 있으면 요일과 정원을 지킨다", async () => {
  const r = await A.saveClass(null, input({ capacity: "1" })); assert.ok("id" in r);
  const id = r.id, c = (await A.getClass(id))!, d = nextDate(c).key;
  assert.equal((await enroll(u.김순자, id, d) as { status: string }).status, "on");
  assert.equal((await enroll(u.박영수, id, d) as { status: string }).status, "wait");
  assert.ok("error" in await A.saveClass(id, input({ day: "화" })));
  assert.ok("id" in await A.saveClass(id, input({ capacity: "2", title: "새 이름" })));
  assert.equal((await listMine(u.박영수))[0].status, "on"); // 정원을 늘리면 기다리던 분이 들어간다
  assert.ok("error" in await A.saveClass(id, input({ capacity: "1" })));
  assert.ok("id" in await A.saveClass(id, input({ active: "" })));
  assert.ok(!(await getBoard()).items.some((i) => i.c.id === id));
  assert.equal((await listMine(u.김순자)).length, 1); // 그만 받아도 이미 신청한 분은 그대로
});
test("배정은 미리 본 그대로일 때만 들어가고 두 번 들어가지 않는다", async () => {
  const L = ["가", "나", "다"].map((n) => ({ name: `${n}나다`, level: 1, topics: ["키오스크"], days: ["금"] }));
  const p = await A.planLearners(L, null);
  assert.deepEqual(p.plan.groups[0].seats, ["가나다", "나나다", "다나다"]);
  assert.equal((await A.planLearners(L, "다른 값")).saved, false);
  assert.equal((await query("select 1 from enrollments where guest_name is not null")).length, 0);
  assert.equal((await A.planLearners(L, p.sig)).saved, true);
  const again = await A.planLearners(L, null);
  assert.deepEqual([again.plan.already.length, again.plan.groups.length], [3, 0]);
  const c = (await A.listClasses()).find((x) => x.id === "kiosk-order")!;
  assert.equal(c.on, 3);
  const g = (await A.roster(c.id, c.date))[0];
  assert.equal(await A.removeGuest(g.id), true);
  assert.equal(await A.removeGuest((await listMine(u.김순자))[0].id), false); // 직접 신청한 분은 뺄 수 없다
});
test("출석은 그 수업 명단에만 적고, 두 번 이어서 못 오면 알려 준다", async () => {
  const day = (n: number) => todayKey(new Date(Date.now() - n * 86400000));
  const ids: string[] = [];
  for (const n of [14, 7, 0]) ids.push((await query<{ id: string }>("insert into enrollments (user_id, class_id, class_date, status) values ($1, 'photo-send', $2, 'on') returning id", [u.김순자, day(n)]))[0].id);
  assert.equal(await A.saveAttendance("photo-send", day(14), { [ids[0]]: true }), 1);
  assert.equal(await A.saveAttendance("photo-send", day(7), { [ids[1]]: false, [ids[0]]: false }), 1);
  assert.deepEqual(await A.listMissed(), []);
  assert.equal(await A.saveAttendance("photo-send", day(0), { [ids[2]]: false }), 1);
  assert.deepEqual(await A.listMissed(), [{ name: "김순자", missed: 2 }]);
  assert.equal(await A.saveAttendance("photo-send", day(-7), { [ids[2]]: true }), 0);
  assert.deepEqual([[], [true], [false], [false, true, false, false]].map(missedInRow), [0, 0, 1, 2]);
});
test("강사는 확인 번호로 정하고 운영자는 바뀌지 않는다", async () => {
  const f = await A.findByCode(` ${A.staffCode(u.이하나)} `);
  assert.equal(f?.name, "이하나");
  assert.equal(await A.findByCode("%"), null);
  assert.equal(await A.setTeacher(u.이하나, true), true);
  assert.equal((await A.listTeachers()).length, 1);
  const ad = (await query<{ id: string }>("select id from users where role = 'admin'"))[0].id;
  assert.equal(await A.setTeacher(ad, false), false);
});
test("답변과 숨기기, 신고 확인", async () => {
  const id = await addQuestion(u.김순자, "제목", "내용"), t = { id: u.이하나, name: "이하나", role: "teacher" };
  assert.equal(await A.addAnswer(id, t, "답변이에요."), true);
  assert.equal((await getQuestion(id, null))?.list[0].by, "이하나 강사");
  assert.equal(A.authorName({ name: "정지현", role: "admin" }), "배움마당 운영자");
  await reportQuestion(u.박영수, id);
  assert.equal((await A.listAdminQuestions(true))[0].reported, true);
  assert.equal((await A.listAdminQuestions(false))[0].reported, false); // 강사에게는 신고를 보이지 않는다
  await A.setHidden(id, true);
  assert.equal((await A.listAdminQuestions(false)).length, 0);
  assert.equal(await A.addAnswer(id, t, "x"), false);
  await A.setHidden(id, false);
  assert.equal((await A.listAdminQuestions(true))[0].reported, false);
  const a = (await A.listAnswers(id, t.id))[0];
  assert.equal(await A.removeAnswer(a.id, { id: u.박영수, role: "teacher" }), false);
  assert.equal(await A.removeAnswer(a.id, t), true);
});
test("오늘 화면 숫자를 모은다", async () => {
  const o = await A.overview(true);
  assert.ok(o.todays.some((s) => s.classId === "photo-send" && s.marked === 1));
  assert.deepEqual([o.todo, o.missed], [1, 1]);
});
