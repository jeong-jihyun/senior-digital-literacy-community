import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { deleteQuestionAction } from "@/app/actions";
import Head from "@/components/Head";
import Submit from "@/components/Submit";
import { getQuestion } from "@/lib/board";
import { currentUser, loginReady } from "@/lib/session";
export const metadata: Metadata = { title: "질문 지우기", robots: { index: false } };
export default async function Delete({ params }: { params: Promise<{ id: string }> }) {
  if (!loginReady()) notFound();
  const { id } = await params, u = await currentUser();
  if (!u) redirect("/login?next=/community");
  const q = await getQuestion(id, u.id);
  if (!q?.mine) notFound();
  return (
    <>
      <Head title="질문을 지울까요?" />
      <section className="card narrow">
        <h2 data-read>{q.title}</h2><p className="note" data-read>달린 답변도 함께 지워지고 되돌릴 수 없어요.</p>
        <Link href={`/community/${q.id}`} className="btn y">아니요, 그대로 둘게요</Link>
        <form action={deleteQuestionAction}><input type="hidden" name="id" value={q.id} /><Submit className="btn d">네, 지울게요</Submit></form>
      </section>
    </>
  );
}
