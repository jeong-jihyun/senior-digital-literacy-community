type Json = any; // 로그인 회사마다 응답 꼴이 다르다
type Provider = { label: string; auth: string; token: string; profile: string; scope?: string; read: (p: Json) => { id?: string | number; name?: string } };

export const PROVIDERS: Record<string, Provider> = {
  kakao: { label: "카카오", auth: "https://kauth.kakao.com/oauth/authorize", token: "https://kauth.kakao.com/oauth/token", profile: "https://kapi.kakao.com/v2/user/me", read: (p) => ({ id: p.id, name: p.kakao_account?.profile?.nickname ?? p.properties?.nickname }) },
  naver: { label: "네이버", auth: "https://nid.naver.com/oauth2.0/authorize", token: "https://nid.naver.com/oauth2.0/token", profile: "https://openapi.naver.com/v1/nid/me", read: (p) => ({ id: p.response?.id, name: p.response?.nickname }) },
  google: { label: "구글", auth: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token", profile: "https://openidconnect.googleapis.com/v1/userinfo", scope: "openid profile", read: (p) => ({ id: p.sub, name: p.name }) },
};
export const keysOf = (n: string) => ({ id: process.env[`${n.toUpperCase()}_CLIENT_ID`]?.trim(), secret: process.env[`${n.toUpperCase()}_CLIENT_SECRET`]?.trim() });
export const enabledProviders = () => Object.keys(PROVIDERS).filter((n) => { const k = keysOf(n); return k.id && k.secret; });
/** 로그인 회사에 등록한 주소와 늘 같도록 정식 주소를 쓴다. */
export const originOf = (req: Request) => process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : new URL(req.url).origin;
export const callbackUrl = (req: Request, n: string) => `${originOf(req)}/api/auth/${n}/callback`;

/** 로그인 뒤 돌아갈 곳. 우리 사이트 안의 주소만 받는다. */
export const safeNext = (v: unknown) => typeof v === "string" && v.length <= 200 && /^\/(?![/\\])[\w\-/?=&%.]*$/.test(v) && !v.startsWith("/api") ? v : "/learning";

export async function fetchProfile(n: string, code: string, state: string, redirect: string) {
  const p = PROVIDERS[n], k = keysOf(n);
  const t = await fetch(p.token, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" }, body: new URLSearchParams({ grant_type: "authorization_code", client_id: k.id!, client_secret: k.secret!, redirect_uri: redirect, code, state }), signal: AbortSignal.timeout(10000) });
  const token = (await t.json()) as Json;
  if (!token.access_token) throw new Error(`${n} 토큰 오류 ${t.status} ${token.error ?? ""}`);
  const r = await fetch(p.profile, { headers: { authorization: `Bearer ${token.access_token}` }, signal: AbortSignal.timeout(10000) });
  const { id, name } = p.read(await r.json());
  if (!id) throw new Error(`${n} 프로필 오류 ${r.status}`);
  return { id: String(id), name: (name || "").slice(0, 20) };
}
