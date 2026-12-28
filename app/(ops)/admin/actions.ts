"use server";
import { redirect } from "next/navigation";
import { addAnswer, checkClass, planLearners, removeAnswer, removeGuest, saveAttendance, saveClass, setHidden, setTeacher, type Plan } from "@/lib/admin";
import { checkLearner, LEARNERS_MAX, type Learner } from "@/lib/assign";
import { checkNote, closeDays, dayRange, reopen, stopSession } from "@/lib/off";
import { requireStaff } from "@/lib/session";
import { checkTitle, dropFailed, removeVideo, renameVideo, retryFailed } from "@/lib/vstore";
import { BODY_MAX, cleanText, hasPrivate } from "@/lib/text";

const text = (f: FormData, k: string, max = 1000) => { const v = f.get(k); return typeof v === "string" ? v.slice(0, max) : ""; };

export type ClassForm = { error: string; v: Record<string, string>; n: number };
export async function saveClassAction(s: ClassForm, f: FormData): Promise<ClassForm> {
  await requireStaff(true);
  const v = Object.fromEntries(["title", "cat", "level", "day", "time", "minutes", "capacity", "place", "summary", "goals", "active", "sample"].map((k) => [k, text(f, k).replace(/\r\n?/g, "\n")]));
  const c = checkClass(v);
  if (typeof c === "string") return { error: c, v, n: s.n + 1 };
  const r = await saveClass(text(f, "id") || null, c);
  if ("error" in r) return { error: r.error, v, n: s.n + 1 };
  redirect(text(f, "id") ? "/admin/classes?m=saved" : `/admin/classes/${r.id}?m=new`);
}
export async function removeGuestAction(f: FormData) {
  await requireStaff(true);
  const ok = await removeGuest(text(f, "id"));
  redirect(`/admin/classes/${encodeURIComponent(text(f, "class", 60))}?m=${ok ? "removed" : "fail"}`);
}
export async function attendAction(classId: string, date: string, marks: Record<string, boolean>): Promise<number> {
  await requireStaff();
  if (typeof classId !== "string" || typeof date !== "string" || !marks || typeof marks !== "object") return 0;
  return saveAttendance(classId, date, marks);
}
export async function assignAction(list: Learner[], sig: string | null): Promise<{ plan: Plan; sig: string; saved: boolean } | { error: string }> {
  await requireStaff(true);
  if (!Array.isArray(list) || !list.length || list.length > LEARNERS_MAX) return { error: "명단을 다시 올려 주세요." };
  const ok = list.map((l) => (l && typeof l === "object" ? checkLearner(l) : "")).filter((l): l is Learner => typeof l === "object");
  if (ok.length !== list.length || new Set(ok.map((l) => l.name)).size !== ok.length) return { error: "명단을 다시 올려 주세요." };
  return planLearners(ok, typeof sig === "string" ? sig : null);
}
export async function answerAction(_: { error: string }, f: FormData): Promise<{ error: string }> {
  const u = await requireStaff(), id = text(f, "id"), body = cleanText(f.get("body"), BODY_MAX);
  if (!body) return { error: `답변을 ${BODY_MAX}자 안으로 적어 주세요.` };
  if (hasPrivate(body)) return { error: "전화번호, 계좌번호, 이메일처럼 보이는 것이 있어요. 지우고 다시 올려 주세요." };
  if (!(await addAnswer(id, u, body))) return { error: "숨겼거나 지워진 질문이라 답변할 수 없어요." };
  redirect("/admin/questions?m=answered");
}
export async function removeAnswerAction(f: FormData) {
  const u = await requireStaff();
  await removeAnswer(text(f, "id"), u);
  redirect(`/admin/questions/${encodeURIComponent(text(f, "q", 60))}`);
}
export async function hideAction(f: FormData) {
  await requireStaff(true);
  const hidden = text(f, "hidden") === "1";
  const ok = await setHidden(text(f, "id"), hidden);
  redirect(ok ? `/admin/questions?m=${hidden ? "hidden" : "shown"}` : "/admin/questions");
}
export async function teacherAction(f: FormData) {
  await requireStaff(true);
  const on = text(f, "on") === "1", ok = await setTeacher(text(f, "id"), on);
  redirect(ok ? `/admin/people?m=${on ? "added" : "removed"}` : "/admin/people");
}
export async function closeDaysAction(f: FormData) {
  await requireStaff(true);
  const from = text(f, "from", 10), days = dayRange(from, text(f, "to", 10) || from), note = checkNote(text(f, "note", 100));
  if ("error" in days || (note && typeof note === "object")) redirect("/admin/classes/off?m=fail");
  redirect(`/admin/classes/off?m=closed&n=${await closeDays(days, "", note)}`);
}
export async function reopenAction(f: FormData) {
  await requireStaff(true);
  redirect(`/admin/classes/off?m=${(await reopen(text(f, "day", 10), text(f, "class", 60))) ? "open" : "fail"}`);
}
export async function stopAction(_: { error: string }, f: FormData): Promise<{ error: string }> {
  await requireStaff(true);
  const note = checkNote(text(f, "note", 100));
  if (note && typeof note === "object") return note;
  const n = await stopSession(text(f, "id", 60), text(f, "date", 10), note);
  redirect(n === null ? "/admin/classes/off?m=fail" : `/admin/classes/off?m=closed&n=${n}`);
}
export async function videoAction(f: FormData) {
  await requireStaff(true);
  const id = text(f, "id", 16), what = text(f, "do", 10), title = what === "rename" ? checkTitle(f.get("title")) : "";
  let m = "fail";
  if (typeof title !== "string") redirect(`/admin/videos?m=title&edit=${encodeURIComponent(id)}`);
  try {
    if (what === "rename" && (await renameVideo(id, title))) m = "renamed";
    if (what === "remove" && (await removeVideo(id))) m = "removed";
    if (what === "retry") { await retryFailed(id); m = "retry"; }
    if (what === "drop") { await dropFailed(id); m = "dropped"; }
  } catch (e) { console.error("동영상 관리", e instanceof Error ? e.message : e); }
  redirect(`/admin/videos?m=${m}`);
}
