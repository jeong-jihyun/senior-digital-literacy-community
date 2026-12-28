import { adminRequest, no } from "@/lib/guard";
import { PART, savePart, storeMessage, storeReady } from "@/lib/vstore";
export const maxDuration = 60;
export async function POST(req: Request) {
  if (!(await adminRequest(req)) || !storeReady()) return no(403, "운영자만 올릴 수 있어요. 다시 로그인해 주세요.");
  const b = Buffer.from(await req.arrayBuffer());
  if (!b.length || b.length > PART) return no(400, "파일을 다시 골라 주세요.");
  try { return Response.json({ sha: await savePart(b) }); } catch (e) { console.error("동영상 조각", e instanceof Error ? e.message : e); return no(502, storeMessage(e)); }
}
