import type { Metadata } from "next";
import Link from "next/link";
import Print from "@/components/Print";
import { listClasses } from "@/lib/admin";
import { dateText, fromKey, timeText } from "@/lib/date";
import { requireStaff } from "@/lib/session";
export const metadata: Metadata = { title: "안내문" };
export default async function Notice({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  await requireStaff(true);
  const q = await searchParams, list = (await listClasses()).filter((c) => c.active), c = list.find((x) => x.id === q.class) ?? list[0];
  if (!c) return <><h1>안내문 만들기</h1><p className="card">신청을 받는 수업이 없어요.</p></>;
  const x = fromKey(c.date);
  return (
    <>
      <div className="noprint"><h1>안내문 만들기</h1><p className="s">한 줄에 한 가지씩, 큰 글씨로 만들어요.</p></div>
      <div className="side">
        <div className="paper"><h2>{c.title}</h2><p>날짜: {dateText(x)} {x.day}요일</p><p>시간: {timeText(c.time)} ({c.minutes}분)</p><p>장소: {c.place || "아직 정하지 않았어요"}</p><p>준비물: 충전한 휴대폰</p><p>천천히 오셔도 괜찮아요.</p></div>
        <section className="card noprint"><Print />
          {!c.place && <><p className="note"><b>장소가 비어 있어요.</b> 인쇄하기 전에 정해 주세요.</p><Link href={`/admin/classes/${c.id}`} className="btn">장소 적으러 가기</Link></>}
          <p className="s">전화번호는 안내문에 넣지 않아요.</p>
          <h2>수업 고르기</h2><div className="chips">{list.map((y) => <Link key={y.id} href={`/admin/notice?class=${y.id}`} aria-current={y === c ? "true" : undefined}>{y.title}</Link>)}</div>
        </section>
      </div>
    </>
  );
}
