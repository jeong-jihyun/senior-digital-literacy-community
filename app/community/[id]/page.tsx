import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import { getQuestion } from "@/lib/board";
import { dateText, fromKey } from "@/lib/date";
import { currentUser, loginReady } from "@/lib/session";
export const metadata: Metadata = { title: "질문", robots: { index: false } };
export default async function QuestionPage({ params }: { params: Promise<{ id: string }> }) {
  if (!loginReady()) notFound();
  const u = await currentUser(), q = await getQuestion((await params).id, u?.id ?? null);
  if (!q) notFound();
  return (
    <>
      <Link href="/community" className="back"><Icon name="back" size={24} />질문 목록</Link>
      <section className="card narrow">
        <Head title={q.title} sub={`${q.by} · ${dateText(fromKey(q.date))}`} />
        {q.hidden && <p className="note"><b>운영자가 숨긴 글이에요.</b><br />다른 분께는 보이지 않아요.</p>}
        <p className="pre" data-read>{q.body}</p>
      </section>
      <section className="sec narrow"><h2 data-read>답변</h2>
        {q.list.map((a) => <div key={a.id} className="card"><p className="pre" data-read>{a.body}</p><p className="s" data-read>{a.by} · {dateText(fromKey(a.date))}</p></div>)}
        {!q.list.length && <div className="card"><p data-read>아직 답변이 없어요. 강사가 확인하면 여기에 답변이 보여요.</p></div>}
      </section>
      {q.mine ? <Link href={`/community/${q.id}/delete`} prefetch={false} className="btn sm fit">내 질문 지우기</Link>
        : q.reported ? <p className="s">신고하신 글이에요.</p>
        : <Link href={`/community/${q.id}/report`} prefetch={false} className="btn sm fit">이 글 신고하기</Link>}
    </>
  );
}
