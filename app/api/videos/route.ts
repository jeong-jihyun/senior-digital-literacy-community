import { adminRequest, no } from "@/lib/guard";
import { checkTitle, finishUpload, storeMessage, storeReady } from "@/lib/vstore";
export const maxDuration = 60;
export async function POST(req: Request) {
  if (!(await adminRequest(req)) || !storeReady()) return no(403, "운영자만 올릴 수 있어요. 다시 로그인해 주세요.");
  const j = (await req.json().catch(() => null)) as { title?: unknown; size?: unknown; parts?: unknown } | null, title = checkTitle(j?.title);
  if (typeof title !== "string") return no(400, title.error);
  try { const id = await finishUpload(title, Number(j?.size), j?.parts); return id ? Response.json({ id }) : no(400, "파일을 다시 골라 주세요."); }
  catch (e) { console.error("동영상 등록", e instanceof Error ? e.message : e); return no(502, storeMessage(e)); }
}
