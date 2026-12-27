import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { dbReady, query } from "./db";
import { enabledProviders } from "./oauth";

const NAME = "bm_session", DAYS = 90;
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const randomToken = (n = 32) => randomBytes(n).toString("base64url");
export type User = { id: string; name: string; provider: string };
export const loginReady = () => dbReady && enabledProviders().length > 0;

export async function startSession(userId: string) {
  const token = randomToken();
  await query("delete from sessions where expires_at < now()");
  await query(`insert into sessions values ($1, $2, now() + interval '${DAYS} days')`, [hash(token), userId]);
  (await cookies()).set(NAME, token, { httpOnly: true, secure: !!process.env.VERCEL, sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
}
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(NAME)?.value;
  if (!token || !dbReady) return null;
  return (await query<User>("select u.id, u.name, u.provider from sessions s join users u on u.id = s.user_id where s.token_hash = $1 and s.expires_at > now()", [hash(token)]))[0] ?? null;
});
export async function endSession() {
  const jar = await cookies(), token = jar.get(NAME)?.value;
  if (token && dbReady) await query("delete from sessions where token_hash = $1", [hash(token)]);
  jar.delete(NAME);
}
