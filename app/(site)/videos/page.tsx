import type { Metadata } from "next";
import Link from "next/link";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import VideoList from "@/components/VideoList";
import { currentUser } from "@/lib/session";
import { PRACTICES } from "@/lib/practice";
import { practiceVideo } from "@/lib/practice-video";
import { listVideos } from "@/lib/videos";
export const metadata: Metadata = { title: "동영상으로 배우기" };
export default async function Videos() {
  const list = await listVideos(), admin = (await currentUser().catch(() => null))?.role === "admin";
  const mine = new Set(PRACTICES.map((p) => practiceVideo(p.id))), follow = list?.filter((v) => mine.has(v.id)) ?? [], etc = list?.filter((v) => !mine.has(v.id)) ?? [];
  return (
    <>
      <Link href="/learn" className="back"><Icon name="back" size={24} />배움 자료</Link>
      <Head title="동영상으로 배우기" sub="몇 번이고 다시 보셔도 돼요." />
      {admin && <Link href="/admin/videos" className="btn sm fit">동영상 등록·관리 (운영자)</Link>}
      {!list ? <p className="card narrow" data-read>지금은 동영상을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</p>
        : list.length ? <>{follow.length > 0 && <section className="sec"><h2 data-read>연습 따라 보기</h2><p className="s" data-read>소리 없이 글로 알려 드려요. 보고 나서 직접 눌러 보세요.</p><VideoList list={follow} /></section>}{etc.length > 0 && <section className="sec">{follow.length > 0 && <h2 data-read>그 밖의 동영상</h2>}<VideoList list={etc} /></section>}<p className="s">무선 인터넷(와이파이)이 아니면 데이터 요금이 나올 수 있어요.</p></> : <p className="card narrow" data-read>아직 올린 동영상이 없어요.</p>}
    </>
  );
}
