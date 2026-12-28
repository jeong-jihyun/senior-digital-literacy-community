import type { Metadata } from "next";
import Link from "next/link";
import { listAdminQuestions } from "@/lib/admin";
import { dateText, fromKey } from "@/lib/date";
import { requireStaff } from "@/lib/session";
export const metadata: Metadata = { title: "질문 관리" };
const MSG: Record<string, string> = { answered: "답변을 올렸어요.", hidden: "글을 숨겼어요.", shown: "글이 보이게 했어요." };
export default async function Questions({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const u = await requireStaff(), { m } = await searchParams, list = await listAdminQuestions(u.role === "admin");
  return (
    <>
      <div><h1>질문 관리</h1><p className="s">확인이 필요한 글부터 보여요.</p></div>
      {m && MSG[m] && <p className="note" role="status"><b>{MSG[m]}</b></p>}
      <section className="card">{list.length ? <div className="li">{list.map((q) => <div key={q.id} className="row b wrap"><div className="grow sec" style={{ gap: 6 }}><h2 className="h3">{q.title}</h2><p className="s">{q.by} · {dateText(fromKey(q.date))}</p><div className="tags">{q.reported && <span className="tag">신고됨</span>}<span className={!q.hidden && !q.answers ? "tag" : "tag o"}>{q.hidden ? "숨긴 글" : q.answers ? `답변 ${q.answers}개` : "답변 필요"}</span></div></div><Link href={`/admin/questions/${q.id}`} className="btn sm" aria-label={`${q.title} 열기`}>{q.hidden || q.reported ? "확인하기" : "답변 쓰기"}</Link></div>)}</div> : <p>아직 올라온 질문이 없어요.</p>}</section>
    </>
  );
}
