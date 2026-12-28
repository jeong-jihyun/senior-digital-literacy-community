import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ClassInfo from "@/components/ClassInfo";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import { fromKey, hasStarted } from "@/lib/date";
import { getMine } from "@/lib/enroll";
import { currentUser } from "@/lib/session";
export const metadata: Metadata = { title: "내 신청" };

export default async function MyClass({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const u = await currentUser(), { id } = await params, q = await searchParams;
  if (!u) redirect("/login");
  const m = await getMine(u.id, id);
  if (!m) notFound();
  const wait = m.status === "wait", over = hasStarted(m.date, m.c.time);
  return (
    <>
      <Link href="/learning" className="back"><Icon name="back" size={24} />내 배움</Link>
      <Head title={over ? "지난 수업이에요" : q.new ? (wait ? "대기 신청을 했어요" : "신청을 마쳤어요") : wait ? "자리를 기다리고 있어요" : "신청한 수업이에요"} sub={over ? undefined : wait ? "빈자리가 생기면 순서대로 신청이 돼요." : "그날 뵙겠습니다."} />
      <section className="card narrow">
        {q.new === "filled" && wait && <p className="note" role="status"><b>그사이 자리가 모두 찼어요.</b><br />대신 대기로 신청해 두었어요.</p>}
        {m.promoted && !over && <p className="note" role="status"><b>빈자리가 생겨 신청이 되었어요.</b></p>}
        <h2 data-read>{m.c.title}</h2>
        <ClassInfo c={m.c} x={fromKey(m.date)}>{wait && !over && <div data-read><dt>대기 순서</dt><dd>{m.position}번째</dd></div>}</ClassInfo>
        <Link href="/classes" className="btn y">다른 수업 보기</Link>
        {!over && <Link href={`/learning/${m.id}/cancel`} className="btn">{wait ? "대기 취소하기" : "신청 취소하기"}</Link>}
      </section>
    </>
  );
}
