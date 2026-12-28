import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GuideDone from "@/components/GuideDone";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import Print from "@/components/Print";
import { findCourse, findGuide, GUIDES, guidesOf } from "@/lib/guides";
import { findPractice } from "@/lib/practice";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ id: g.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const g = findGuide((await params).id); return { title: g?.title ?? "배움 자료", description: g?.why }; }
export default async function GuidePage({ params }: P) {
  const g = findGuide((await params).id);
  if (!g) notFound();
  const c = findCourse(g.course), list = guidesOf(g.course), next = list[list.indexOf(g) + 1], pr = g.practice ? findPractice(g.practice) : undefined;
  return (
    <>
      <Link href={`/course/${c.id}`} className="back noprint"><Icon name="back" size={24} />{c.title}</Link>
      <div className="row"><span className="art"><Icon name={g.icon} size={34} /></span><span className="tag">약 {g.min}분</span></div>
      <Head title={g.title} sub={g.why} />
      <div className="side">
        <section className="card"><h2 data-read>차례대로 해 봐요</h2>
          <ol className="ol big-ol">{g.steps.map(([a, b], i) => <li key={a}><b aria-hidden="true">{i + 1}</b><span data-read><strong>{a}</strong><br />{b}</span></li>)}</ol>
        </section>
        <div className="sec">
          <p className="note" data-read><b>알아 두면 좋아요</b><br />{g.tip}</p>
          {g.care && <p className="note care" data-read><b>조심하세요</b><br />{g.care}</p>}
          <div className="sec noprint">
            {pr && <Link href={`/practice/${pr.id}`} className="btn y">가짜 화면으로 연습하기</Link>}
            <GuideDone id={g.id} plain={!!pr} />
            {next && <Link href={`/learn/${next.id}`} className="btn">다음: {next.title}</Link>}
            <Print label="종이로 인쇄하기" plain />
          </div>
          <p className="s" data-read>휴대폰 종류와 앱에 따라 이름과 자리가 조금 다를 수 있어요.</p>
        </div>
      </div>
    </>
  );
}
