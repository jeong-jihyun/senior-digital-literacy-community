import type { Metadata } from "next";
import Link from "next/link";
import ClassPic from "@/components/ClassPic";
import PhotoEdit from "@/components/PhotoEdit";
import { listClasses } from "@/lib/admin";
import { dateText, fromKey, timeText } from "@/lib/date";
import { requireStaff } from "@/lib/session";
export const metadata: Metadata = { title: "수업 관리" };
export default async function Classes({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  await requireStaff(true);
  const { m } = await searchParams, list = await listClasses();
  return (
    <>
      <div className="row b wrap"><h1>수업 관리</h1><div className="row wrap"><Link href="/admin/classes/off" className="btn sm">쉬는 날</Link><Link href="/admin/classes/new" className="btn sm">새 수업 등록</Link></div></div>
      {m === "saved" && <p className="note" role="status"><b>수업을 저장했어요.</b></p>}
      <p className="s">사진을 넣지 않은 수업에는 기본 사진이 보여요. 가로로 긴 사진이 잘 어울려요. 나오는 분께는 미리 동의를 받아 주세요.</p>
      <section className="card"><div className="li">{list.map((c) => { const x = fromKey(c.date); return (
        <div key={c.id} className="row b wrap cl"><ClassPic c={c} className="thumb" sizes="8rem" /><div className="grow"><h2 className="h3">{c.title}</h2><p className="s">{dateText(x)}({x.day}) {timeText(c.time)} · {c.level}</p><p className="s">{c.place || "장소를 아직 정하지 않았어요"}</p></div>
          <div className="tags">{!c.active && <span className="tag o">신청 안 받음</span>}{c.sample && <span className="tag o">예시</span>}<span className={c.on >= c.capacity ? "tag" : "tag o"}>{c.on} / {c.capacity}명{c.wait > 0 && ` · 대기 ${c.wait}명`}</span></div>
          <PhotoEdit id={c.id} title={c.title} custom={!!c.photo} /><Link href={`/admin/classes/${c.id}`} className="btn sm" aria-label={`${c.title} 고치기와 명단`}>고치기 · 명단</Link></div>
      ); })}</div></section>
    </>
  );
}
