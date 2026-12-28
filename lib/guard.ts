import { currentUser, loginReady } from "./session";
/** 저장 요청이 우리 화면에서 온 운영자의 것인지 */
export async function adminRequest(req: Request) {
  const o = req.headers.get("origin");
  if (!o || new URL(o).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host")) || !loginReady()) return false;
  return (await currentUser())?.role === "admin";
}
export const no = (status: number, error: string) => Response.json({ error }, { status });
