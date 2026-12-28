import { randomBytes } from "node:crypto";
import { cleanText, hasPrivate } from "./text.ts";

/** 동영상 보관 저장소와 이야기하는 곳. 열쇠는 서버에서만 쓴다. */
const REPO = "jeong-jihyun/baeum-madang-videos", API = process.env.GITHUB_API ?? "https://api.github.com";
export const storeReady = () => !!process.env.VIDEO_GITHUB_TOKEN;
export const PART = 4_000_000, SIZE_MAX = 300_000_000, TITLE_LEN = 40; // 서버가 한 번에 받을 수 있는 크기보다 작게 나눈다
const isId = (s: string) => /^[0-9a-f]{16}$/.test(s), isSha = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f]{40}$/.test(s);

export class StoreError extends Error { status: number; constructor(status: number) { super(`깃허브 ${status}`); this.status = status; } }
async function gh<T>(method: string, path: string, body?: unknown): Promise<T> {
  const r = await fetch(`${API}/repos/${REPO}/${path}`, { method, cache: "no-store", signal: AbortSignal.timeout(50_000), body: body === undefined ? undefined : JSON.stringify(body),
    headers: { authorization: `Bearer ${process.env.VIDEO_GITHUB_TOKEN}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "baeum-madang" } });
  if (!r.ok) throw new StoreError(r.status);
  return (r.status === 204 ? null : await r.json()) as T;
}
export function checkTitle(v: unknown): string | { error: string } {
  const s = cleanText(v, TITLE_LEN)?.replace(/\n/g, " ");
  if (!s) return { error: `제목을 ${TITLE_LEN}자 안으로 적어 주세요.` };
  return hasPrivate(s) ? { error: "누구나 보는 제목이라 전화번호 같은 번호는 넣을 수 없어요." } : s;
}
export const savePart = async (b: Buffer) => (await gh<{ sha: string }>("POST", "git/blobs", { content: b.toString("base64"), encoding: "base64" })).sha;
const kick = () => gh("POST", "actions/workflows/site.yml/dispatches", { ref: "main" });

/** 올린 조각들을 하나로 묶어 맡긴다. 크기를 줄이고 사이트에 싣는 일은 저장소의 자동 작업이 한다. */
export async function finishUpload(title: string, size: number, parts: unknown): Promise<string | null> {
  if (!Array.isArray(parts) || !parts.length || !parts.every(isSha) || !Number.isInteger(size) || size < 1 || size > SIZE_MAX || parts.length !== Math.ceil(size / PART)) return null;
  const id = randomBytes(8).toString("hex"), at = Date.now();
  const tree = await gh<{ sha: string }>("POST", "git/trees", { tree: [
    { path: "meta.json", mode: "100644", type: "blob", content: JSON.stringify({ title, size, at }) },
    ...parts.map((sha, i) => ({ path: `parts/${String(i).padStart(4, "0")}`, mode: "100644", type: "blob", sha }))] });
  const c = await gh<{ sha: string }>("POST", "git/commits", { message: title, tree: tree.sha, parents: [] });
  await gh("POST", "git/refs", { ref: `refs/heads/incoming/${id}`, sha: c.sha });
  await kick();
  return id;
}

export type Item = { id: string; title: string; seconds: number; at: number };
type FileRes = { sha: string; content: string };
async function readList() {
  try {
    const f = await gh<FileRes>("GET", "contents/done/list.json?ref=main");
    return { sha: f.sha, list: JSON.parse(Buffer.from(f.content, "base64").toString()) as Item[] };
  } catch (e) { if (e instanceof StoreError && e.status === 404) return { sha: undefined, list: [] as Item[] }; throw e; }
}
export type Waiting = { id: string; title: string; failed: boolean };
export async function readStore(): Promise<{ list: Item[]; waiting: Waiting[] }> {
  const refs = async (kind: "incoming" | "failed") => Promise.all((await gh<{ ref: string; object: { sha: string } }[]>("GET", `git/matching-refs/heads/${kind}/`)).slice(0, 20).map(async (r) => ({
    id: r.ref.split("/").pop()!, failed: kind === "failed", title: (await gh<{ message: string }>("GET", `git/commits/${r.object.sha}`)).message })));
  const [{ list }, a, b] = await Promise.all([readList(), refs("incoming"), refs("failed")]);
  // 막 끝난 것은 목록에도 있고 아직 대기에도 있을 수 있다.
  return { list, waiting: [...a, ...b].filter((w) => isId(w.id) && !list.some((v) => v.id === w.id)) };
}
/** 목록을 고친다. 그사이 자동 작업이 바꿨으면 다시 읽어 고친다. */
async function edit(message: string, change: (l: Item[]) => Item[] | null) {
  for (let n = 0; n < 4; n++) {
    const { sha, list } = await readList(), next = change(list);
    if (!next || !sha) return false;
    try { await gh("PUT", "contents/done/list.json", { message, sha, branch: "main", content: Buffer.from(JSON.stringify(next, null, 1) + "\n").toString("base64") }); return true; }
    catch (e) { if (!(e instanceof StoreError) || ![409, 422].includes(e.status)) throw e; }
  }
  return false;
}
export const renameVideo = (id: string, title: string) => edit("제목 고치기", (l) => (l.some((v) => v.id === id) ? l.map((v) => (v.id === id ? { ...v, title } : v)) : null));
export const removeVideo = (id: string) => edit("동영상 지우기", (l) => (l.some((v) => v.id === id) ? l.filter((v) => v.id !== id) : null));
export async function dropFailed(id: string) { if (isId(id)) await gh("DELETE", `git/refs/heads/failed/${id}`); }
export async function retryFailed(id: string) {
  if (!isId(id)) return;
  const r = await gh<{ object: { sha: string } }>("GET", `git/ref/heads/failed/${id}`);
  await gh("POST", "git/refs", { ref: `refs/heads/incoming/${id}`, sha: r.object.sha });
  await dropFailed(id); await kick();
}
/** 화면에 보여 줄 말 */
export const storeMessage = (e: unknown) => e instanceof StoreError && e.status === 401 ? "깃허브 열쇠의 기한이 끝났어요. 새 열쇠를 넣어 주세요." : e instanceof StoreError && (e.status === 403 || e.status === 404) ? "깃허브 열쇠에 권한이 모자라요. 열쇠 설정을 확인해 주세요." : "깃허브에 연결하지 못했어요. 잠시 뒤에 다시 해 주세요.";
