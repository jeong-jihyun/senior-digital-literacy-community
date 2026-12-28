import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
process.env.DATABASE_URL = "postgres://postgres:postgres@127.0.0.1:55081/postgres?sslmode=disable";
process.env.DB_POOL_MAX = "1";
const { closeDb } = await import("../lib/db.ts");
const { getPhoto, PHOTO_MAX, removePhoto, savePhoto } = await import("../lib/photo.ts");
const { getBoard } = await import("../lib/enroll.ts");
const { getClass } = await import("../lib/admin.ts");
let db: PGlite, server: PGLiteSocketServer;
before(async () => { db = await PGlite.create(); server = new PGLiteSocketServer({ db, port: 55081, host: "127.0.0.1" }); await server.start(); });
after(async () => { await closeDb(); await server.stop(); await db.close(); });
const jpg = (n: number, x = 1) => { const b = new Uint8Array(n).fill(x); b.set([0xff, 0xd8, 0xff]); return b; };
const seen = async () => (await getBoard()).items.find((i) => i.c.id === "bank-app")!.c.photo;

test("사진을 넣고 바꾸고 뺀다", async () => {
  assert.equal(await seen(), null);
  const a = await savePhoto("bank-app", jpg(1000));
  assert.ok(a); assert.equal(await seen(), a);
  const b = await savePhoto("bank-app", jpg(2000, 7));
  assert.notEqual(a, b); assert.equal((await getClass("bank-app")).photo, b);
  assert.deepEqual(new Uint8Array((await getPhoto("bank-app"))!), jpg(2000, 7));
  assert.equal(await removePhoto("bank-app"), true); assert.equal(await seen(), null); assert.equal(await getPhoto("bank-app"), null);
});
test("사진이 아니거나 너무 크거나 없는 수업이면 넣지 않는다", async () => {
  assert.equal(await savePhoto("bank-app", new TextEncoder().encode("<svg onload=1>".repeat(50))), null);
  assert.equal(await savePhoto("bank-app", jpg(PHOTO_MAX + 1)), null);
  assert.equal(await savePhoto("none", jpg(1000)), null); assert.equal(await getPhoto("../x"), null);
});
