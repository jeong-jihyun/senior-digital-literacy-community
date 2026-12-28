import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { reportAction } from "@/app/actions";
import Head from "@/components/Head";
import Submit from "@/components/Submit";
import { getQuestion } from "@/lib/board";
import { currentUser, loginReady } from "@/lib/session";
export const metadata: Metadata = { title: "신고하기", robots: { index: false } };
export default async function Report({ params }: { params: Promise<{ id: string }> }) {
  if (!loginReady()) notFound();
  const { id } = await params, u = await currentUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(`/community/${id}/report`)}`);
  const q = await getQuestion(id, u.id);
  if (!q) notFound();
  if (q.mine || q.reported) redirect(`/community/${id}`);
  return (
    <>
      <Head title="이 글을 신고할까요?" />
      <section className="card narrow">
        <h2 data-read>{q.title}</h2>
        <p className="note" data-read>개인정보, 광고, 욕설이 있는 글을 알려 주세요. 신고하면 내 화면에서 바로 사라지고, 운영자가 확인해요.</p>
        <form action={reportAction}><input type="hidden" name="id" value={q.id} /><Submit className="btn d">네, 신고할게요</Submit></form>
        <Link href={`/community/${q.id}`} className="btn y">아니요</Link>
      </section>
    </>
  );
}
