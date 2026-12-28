"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addQuestion, removeQuestion, reportQuestion } from "@/lib/board";
import { query } from "@/lib/db";
import { cancel, cleanName, enroll, removeUser } from "@/lib/enroll";
import { seeNotice } from "@/lib/off";
import { currentUser, endSession } from "@/lib/session";
import { BODY_MAX, cleanText, DAILY_MAX, hasPrivate, TITLE_MAX } from "@/lib/text";

const text = (f: FormData, k: string) => { const v = f.get(k); return typeof v === "string" ? v.slice(0, 100) : ""; };

export async function applyAction(f: FormData) {
  const id = text(f, "class"), date = text(f, "date"), at = `/classes/${encodeURIComponent(id)}`;
  const u = await currentUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(`${at}/apply`)}`);
  const name = cleanName(f.get("name"));
  if (!name) redirect(`${at}/apply?e=name`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) redirect(at);
  if (name !== u.name) { await query("update users set name = $1 where id = $2", [name, u.id]); revalidatePath("/", "layout"); }
  const r = await enroll(u.id, id, date);
  if (r.ok) redirect(`/learning/${r.id}?new=${r.status === "wait" && text(f, "expect") === "on" ? "filled" : "1"}`);
  if (r.why === "dup") redirect(`/learning/${r.id}`);
  redirect(r.why === "started" ? `${at}/apply?e=started` : "/classes");
}
export async function cancelAction(f: FormData) {
  const u = await currentUser();
  if (!u) redirect("/login");
  const r = await cancel(u.id, text(f, "id"));
  redirect(`/learning?m=${r === "ok" ? "cancelled" : r}`);
}
export async function seeNoticeAction(f: FormData) {
  const u = await currentUser();
  if (!u) redirect("/login");
  await seeNotice(u.id, text(f, "id"));
  redirect(text(f, "back") === "/" ? "/" : "/learning");
}
export async function askAction(_: { error: string }, f: FormData): Promise<{ error: string }> {
  const u = await currentUser();
  if (!u) redirect("/login?next=/community/ask");
  const title = cleanText(f.get("title"), TITLE_MAX)?.replace(/\n+/g, " "), body = cleanText(f.get("body"), BODY_MAX);
  if (!title || !body) return { error: `두 칸을 모두 적어 주세요. 제목은 ${TITLE_MAX}자, 내용은 ${BODY_MAX}자까지 쓸 수 있어요.` };
  if (hasPrivate(title) || hasPrivate(body)) return { error: "전화번호, 계좌번호, 이메일처럼 보이는 것이 있어요. 지우고 다시 올려 주세요." };
  const id = await addQuestion(u.id, title, body);
  if (id === "limit") return { error: `질문은 하루에 ${DAILY_MAX}개까지 올릴 수 있어요. 내일 다시 남겨 주세요.` };
  redirect(`/community/${id}`);
}
export async function reportAction(f: FormData) {
  const u = await currentUser();
  if (!u) redirect("/login?next=/community");
  redirect((await reportQuestion(u.id, text(f, "id"))) ? "/community?m=reported" : "/community");
}
export async function deleteQuestionAction(f: FormData) {
  const u = await currentUser();
  if (!u) redirect("/login?next=/community");
  redirect((await removeQuestion(u.id, text(f, "id"))) ? "/community?m=deleted" : "/community");
}
export async function logoutAction() { await endSession(); redirect("/my"); }
export async function leaveAction(f: FormData) {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.role === "admin") redirect("/my"); // 마지막 운영자가 사라지지 않게 한다
  if (text(f, "sure") !== "yes") redirect("/my?leave=1");
  await removeUser(u.id);
  await endSession();
  redirect("/my?m=left");
}
