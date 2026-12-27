import { cookies } from "next/headers";
import { callbackUrl, enabledProviders, keysOf, originOf, PROVIDERS, safeNext } from "@/lib/oauth";
import { dbReady } from "@/lib/db";
import { randomToken } from "@/lib/session";

export async function GET(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params, next = safeNext(new URL(req.url).searchParams.get("next"));
  if (!dbReady || !enabledProviders().includes(provider)) return Response.redirect(`${originOf(req)}/login`);
  const p = PROVIDERS[provider], state = randomToken(18), url = new URL(p.auth);
  url.search = new URLSearchParams({ response_type: "code", client_id: keysOf(provider).id!, redirect_uri: callbackUrl(req, provider), state, ...(p.scope ? { scope: p.scope } : {}) }).toString();
  (await cookies()).set("bm_state", JSON.stringify([provider, state, next]), { httpOnly: true, secure: !!process.env.VERCEL, sameSite: "lax", path: "/api/auth", maxAge: 600 });
  return Response.redirect(url);
}
