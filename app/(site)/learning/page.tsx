import type { Metadata } from "next";
import Link from "next/link";
import CalledOff from "@/components/CalledOff";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import PracticeList from "@/components/PracticeList";
import { dateText, fromKey, hasStarted, timeText } from "@/lib/date";
import { listMine, type Mine } from "@/lib/enroll";
import { listNotices } from "@/lib/off";
import { listVideos } from "@/lib/videos";
import { currentUser, loginReady } from "@/lib/session";
export const metadata: Metadata = { title: "내 배움" };
const MSG: Record<string, string> = { cancelled: "신청을 취소했어요.", gone: "이미 취소했거나 없는 신청이에요.", started: "이미 시작한 수업은 취소할 수 없어요." };
const Row = ({ m }: { m: Mine }) => { const x = fromKey(m.date); return (
  <Link href={`/learning/${m.id}`}><span className="art"><Icon name={m.c.icon} size={34} /></span>
    <span className="grow" data-read><span className="s">{dateText(x)}({x.day}) {timeText(m.c.time)}</span><b>{m.c.title}</b><span className="s">{m.status === "on" ? (m.promoted ? "자리가 나서 신청됐어요" : "신청됨") : `대기 ${m.position}번째`}</span></span><Icon name="next" size={26} /></Link>
); };

export default async function Learning({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams, u = await currentUser(), list = u ? await listMine(u.id) : [], off = u ? await listNotices(u.id) : [];
  const videos = await listVideos();
  const soon = list.filter((i) => !hasStarted(i.date, i.c.time)), past = list.filter((i) => i.status === "on" && hasStarted(i.date, i.c.time)).reverse();
  return (
    <>
      <Head title="내 배움" sub={u ? `${u.name ? `${u.name} 님이 ` : ""}신청한 수업이에요.` : "신청한 수업을 모아 보는 곳이에요."} />
      {m && MSG[m] && <p className="note narrow" role="status"><b>{MSG[m]}</b></p>}
      <CalledOff list={off} back="/learning" />
      {!u ? <section className="card narrow"><p data-read>{loginReady() ? "로그인하면 신청한 수업을 볼 수 있어요." : "신청 기능을 준비하고 있어요. 수업은 지금 둘러볼 수 있어요."}</p>{loginReady() && <Link href="/login" className="btn y">로그인하기</Link>}<Link href="/classes" className={loginReady() ? "btn" : "btn y"}>수업 둘러보기</Link></section>
        : <>
          <section className="sec"><h2 data-read>다가오는 수업</h2>
            {soon.length ? <div className="todo">{soon.map((i) => <Row key={i.id} m={i} />)}</div> : <div className="card narrow"><p data-read>신청한 수업이 없어요.</p><Link href="/classes" className="btn y">수업 찾아보기</Link></div>}
          </section>
          {past.length > 0 && <section className="sec"><h2 data-read>지난 수업</h2><div className="todo">{past.map((i) => <Row key={i.id} m={i} />)}</div></section>}
        </>}
      <section className="sec"><h2 data-read>집에서 연습하기</h2><p className="s" data-read>가짜 화면이라 잘못 눌러도 괜찮아요. 로그인하지 않아도 돼요.</p><PracticeList /></section>
      {(!!videos?.length || u?.role === "admin") && <section className="sec"><h2 data-read>동영상으로 배우기</h2><div className="todo"><Link href="/videos"><span className="art"><Icon name="play" size={34} /></span><span className="grow" data-read><span className="s">{videos?.length ? `동영상 ${videos.length}개` : "아직 올린 동영상이 없어요"}</span><b>동영상 보러 가기</b></span><Icon name="next" size={26} /></Link></div></section>}
    </>
  );
}
