import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cancelAction } from "@/app/actions";
import Head from "@/components/Head";
import Submit from "@/components/Submit";
import { dateText, fromKey, hasStarted, timeText } from "@/lib/date";
import { getMine } from "@/lib/enroll";
import { currentUser } from "@/lib/session";
export const metadata: Metadata = { title: "신청 취소" };

export default async function Cancel({ params }: { params: Promise<{ id: string }> }) {
  const u = await currentUser(), { id } = await params;
  if (!u) redirect("/login");
  const m = await getMine(u.id, id);
  if (!m) notFound();
  if (hasStarted(m.date, m.c.time)) redirect(`/learning/${id}`);
  const x = fromKey(m.date);
  return (
    <>
      <Head title={m.status === "wait" ? "대기를 취소할까요?" : "신청을 취소할까요?"} />
      <section className="card narrow">
        <div data-read><h2>{m.c.title}</h2><p>{dateText(x)} {x.day}요일 {timeText(m.c.time)}</p></div>
        <p className="note" data-read>취소하면 기다리던 분께 자리가 넘어가요. 다시 신청하면 맨 뒤에서 기다릴 수 있어요.</p>
        <Link href={`/learning/${m.id}`} className="btn y">아니요, 그대로 둘게요</Link>
        <form action={cancelAction}><input type="hidden" name="id" value={m.id} /><Submit className="btn d">네, 취소할게요</Submit></form>
      </section>
    </>
  );
}
