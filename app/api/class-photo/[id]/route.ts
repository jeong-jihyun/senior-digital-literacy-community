import { adminRequest, no } from "@/lib/guard";
import { getPhoto, PHOTO_MAX, removePhoto, savePhoto } from "@/lib/photo";
type C = { params: Promise<{ id: string }> };
export async function GET(_: Request, { params }: C) {
  const d = await getPhoto((await params).id).catch(() => null);
  if (!d) return new Response(null, { status: 404 });
  // 사진을 바꾸면 주소 끝의 v가 바뀌므로 오래 저장해 두어도 된다.
  return new Response(new Uint8Array(d), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" } });
}
export async function POST(req: Request, { params }: C) {
  if (!(await adminRequest(req))) return no(403, "운영자만 사진을 넣을 수 있어요. 다시 로그인해 주세요.");
  if (Number(req.headers.get("content-length")) > PHOTO_MAX) return no(413, "사진이 너무 커요. 다른 사진을 골라 주세요.");
  const v = await savePhoto((await params).id, new Uint8Array(await req.arrayBuffer()));
  return v ? Response.json({ v }) : no(400, "사진을 넣지 못했어요. 다른 사진을 골라 주세요.");
}
export async function DELETE(req: Request, { params }: C) {
  if (!(await adminRequest(req))) return no(403, "운영자만 사진을 뺄 수 있어요. 다시 로그인해 주세요.");
  return Response.json({ ok: await removePhoto((await params).id) });
}
