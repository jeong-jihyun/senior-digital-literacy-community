import { randomBytes } from "node:crypto";
import { query } from "./db.ts";
// 수업 사진은 화면에서 줄여 보내므로 작다. 따로 저장소를 두지 않고 데이터베이스에 넣는다.
export const PHOTO_MAX = 1_500_000;
const okId = (id: string) => /^[a-z0-9-]{1,60}$/.test(id);
/** 진짜 JPEG인지 앞과 뒤를 본다. */
export const isJpeg = (b: Uint8Array) => b.length > 200 && b.length <= PHOTO_MAX && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
export async function savePhoto(id: string, data: Uint8Array): Promise<string | null> {
  if (!okId(id) || !isJpeg(data)) return null;
  const v = randomBytes(4).toString("hex");
  const r = await query("insert into class_photos (class_id, data, v) select id, $2, $3 from classes where id = $1 on conflict (class_id) do update set data = excluded.data, v = excluded.v returning v", [id, Buffer.from(data), v]);
  return r.length ? v : null;
}
export const removePhoto = async (id: string) => okId(id) && (await query("delete from class_photos where class_id = $1 returning v", [id])).length > 0;
export const getPhoto = async (id: string) => (okId(id) ? (await query<{ data: Buffer }>("select data from class_photos where class_id = $1", [id]))[0]?.data ?? null : null);
