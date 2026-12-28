import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PHOTO } from "@/components/coursePhoto";
import GuideList from "@/components/GuideList";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import { COURSES, findCourse, type CourseId } from "@/lib/guides";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => COURSES.map((c) => ({ id: c.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: findCourse((await params).id as CourseId).title }; }
export default async function CoursePage({ params }: P) {
  const c = findCourse((await params).id as CourseId);
  return (
    <>
      <Link href="/learn" className="back"><Icon name="back" size={24} />배움 자료</Link>
      <Image src={PHOTO[c.id].src} className="pic wide" alt={c.alt} style={{ objectPosition: PHOTO[c.id].pos }} sizes="(min-width:1100px) 60rem, 100vw" preload />
      <Head title={c.title} sub={c.sub} />
      <GuideList course={c.id} />
      {c.id === "safe" && <section className="sec"><h2 data-read>구별하는 연습</h2><div className="todo"><Link href="/safety"><span className="art"><Icon name="shield" size={34} /></span><span className="grow" data-read><span className="s">문자와 전화 예시로 해 봐요</span><b>사기 문자 구별 연습</b></span><Icon name="next" size={26} /></Link></div></section>}
    </>
  );
}
