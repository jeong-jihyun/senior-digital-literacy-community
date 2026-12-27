import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import { CLASSES } from "@/lib/classes";
import { dateText, nextDate, timeText } from "@/lib/date";
import teacher from "@/public/images/teacher.jpg";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };
const find = async (p: P["params"]) => { const { id } = await p; return CLASSES.find((c) => c.id === id); };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = await find(params);
  return { title: c?.title ?? "수업", description: c?.summary };
}

export default async function ClassDetail({ params }: P) {
  const c = await find(params);
  if (!c) notFound();
  const x = nextDate(c);
  return (
    <>
      <Link href="/classes" className="back"><Icon name="back" size={24} />수업 목록</Link>
      <div className="side">
        <div className="sec">
          <Image src={teacher} className="pic" alt="강사가 어르신 옆에서 알려 드리는 모습" sizes="(min-width:1100px) 45rem, 100vw" preload />
          <div className="row"><span className="art"><Icon name={c.icon} size={34} /></span><span className="tag">{c.level}</span></div>
          <Head title={c.title} sub={c.summary} />
          <section className="card"><h2 data-read>이런 것을 배워요</h2>
            <ol className="ol">{c.goals.map((g, i) => <li key={g}><b aria-hidden="true">{i + 1}</b><span data-read>{g}</span></li>)}</ol>
          </section>
          <p className="note" data-read>휴대폰 종류에 따라 화면이 조금 다를 수 있어요. 수업에서 함께 찾아봐요.</p>
        </div>
        <section className="card"><h2 data-read>수업 안내</h2>
          <dl>
            <div data-read><dt>날짜</dt><dd>{dateText(x)} {c.day}요일</dd></div>
            <div data-read><dt>시간</dt><dd>{timeText(c.time)} ({c.minutes}분)</dd></div>
            <div data-read><dt>장소</dt><dd>아직 정하지 않았어요</dd></div>
            <div data-read><dt>준비물</dt><dd>충전한 휴대폰</dd></div>
            <div data-read><dt>정원</dt><dd>{c.capacity}명</dd></div>
          </dl>
          <p className="note" data-read><b>신청은 준비하고 있어요.</b><br />지금은 예시 수업을 둘러보실 수 있어요.</p>
          <Link href="/classes" className="btn">다른 수업 보기</Link>
        </section>
      </div>
    </>
  );
}
