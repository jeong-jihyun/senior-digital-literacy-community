import type { Metadata } from "next";
import Link from "next/link";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import VideoList from "@/components/VideoList";
import { currentUser } from "@/lib/session";
import { listVideos, VIDEO_UPLOAD } from "@/lib/videos";
export const metadata: Metadata = { title: "동영상으로 배우기" };
export default async function Videos() {
  const list = await listVideos(), admin = (await currentUser().catch(() => null))?.role === "admin";
  return (
    <>
      <Link href="/learning" className="back"><Icon name="back" size={24} />내 배움</Link>
      <Head title="동영상으로 배우기" sub="몇 번이고 다시 보셔도 돼요." />
      {admin && <section className="card narrow"><h2>운영자만 보여요</h2><p>깃허브에 파일을 올리면 몇 분 뒤 여기에 나와요. 파일 이름이 제목이 돼요.</p><a href={VIDEO_UPLOAD} target="_blank" rel="noopener noreferrer" className="btn">동영상 올리기 (새 창)</a></section>}
      {!list ? <p className="card narrow" data-read>지금은 동영상을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</p>
        : list.length ? <><VideoList list={list} /><p className="s">무선 인터넷(와이파이)이 아니면 데이터 요금이 나올 수 있어요.</p></> : <p className="card narrow" data-read>아직 올린 동영상이 없어요.</p>}
    </>
  );
}
