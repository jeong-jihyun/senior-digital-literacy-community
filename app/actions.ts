"use server";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { cancel, cleanName, enroll, removeUser } from "@/lib/enroll";
import { currentUser, endSession } from "@/lib/session";

const text = (f: FormData, k: string) => { const v = f.get(k); return typeof v === "string" ? v.slice(0, 100) : ""; };

export async function applyAction(f: FormData) {
  const id = text(f, "class"), date = text(f, "date"), at = `/classes/${encodeURIComponent(id)}`;
  const u = await currentUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(`${at}/apply`)}`);
  const name = cleanName(f.get("name"));
  if (!name) redirect(`${at}/apply?e=name`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) redirect(at);
  if (name !== u.name) await query("update users set name = $1 where id = $2", [name, u.id]);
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
export async function logoutAction() { await endSession(); redirect("/my"); }
export async function leaveAction(f: FormData) {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (text(f, "sure") !== "yes") redirect("/my?leave=1");
  await removeUser(u.id);
  await endSession();
  redirect("/my?m=left");
}
