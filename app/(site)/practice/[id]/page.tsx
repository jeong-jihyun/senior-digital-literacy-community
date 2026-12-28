import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import PracticeRun from "@/components/PracticeRun";
import VideoList from "@/components/VideoList";
import { GUIDES } from "@/lib/guides";
import { findPractice, PRACTICES } from "@/lib/practice";
import { practiceVideo } from "@/lib/practice-video";
import { listVideos } from "@/lib/videos";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PRACTICES.map((p) => ({ id: p.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: findPractice((await params).id)?.title ?? "연습" }; }
async function Watch({ id }: { id: string }) {
  const v = (await listVideos())?.find((x) => x.id === practiceVideo(id));
  return v ? <section className="sec"><h2 data-read>동영상으로 먼저 보기</h2><VideoList list={[v]} /></section> : null;
}
export default async function PracticePage({ params }: P) {
  const p = findPractice((await params).id);
  if (!p) notFound();
  const g = GUIDES.find((x) => x.practice === p.id);
  return (
    <>
      <Link href="/practice" className="back"><Icon name="back" size={24} />연습 목록</Link>
      <PracticeRun p={p} />
      {g && <section className="sec"><h2 data-read>글로 다시 보기</h2><div className="todo"><Link href={`/learn/${g.id}`}><span className="art"><Icon name={g.icon} size={34} /></span><span className="grow" data-read><span className="s">차례를 글로 정리했어요</span><b>{g.title}</b></span><Icon name="next" size={26} /></Link></div></section>}
      <Suspense><Watch id={p.id} /></Suspense>
    </>
  );
}
