import { cookies } from "next/headers";
import { callbackUrl, enabledProviders, fetchProfile, originOf, safeNext } from "@/lib/oauth";
import { query } from "@/lib/db";
import { startSession } from "@/lib/session";

export async function GET(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params, q = new URL(req.url).searchParams, jar = await cookies();
  let saved: unknown[] = [];
  try { const v = JSON.parse(jar.get("bm_state")?.value ?? "[]"); if (Array.isArray(v)) saved = v; } catch { /* 잘못된 쿠키는 실패로 본다 */ }
  jar.delete({ name: "bm_state", path: "/api/auth" });
  const next = safeNext(saved[2]);
  const back = (e: string) => Response.redirect(`${originOf(req)}/login?e=${e}&next=${encodeURIComponent(next)}`);
  const code = q.get("code"), state = q.get("state");
  if (q.get("error")) return back("cancel");
  if (!enabledProviders().includes(provider) || !code || !state || saved[0] !== provider || saved[1] !== state) return back("fail");
  try {
    const p = await fetchProfile(provider, code, state, callbackUrl(req, provider));
    // 이름은 본인이 신청할 때 고칠 수 있으므로, 다시 로그인해도 덮어쓰지 않는다.
    const [u] = await query<{ id: string }>("insert into users (provider, provider_id, name) values ($1, $2, $3) on conflict (provider, provider_id) do update set provider = excluded.provider returning id", [provider, p.id, p.name]);
    await startSession(u.id);
    return Response.redirect(`${originOf(req)}${next}`);
  } catch (e) {
    console.error("login", provider, e instanceof Error ? e.message : "unknown");
    return back("fail");
  }
}
