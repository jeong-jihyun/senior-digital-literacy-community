import type { Metadata } from "next";
import Link from "next/link";
import AttendForm from "@/components/AttendForm";
import { listMissed, listSessions, roster } from "@/lib/admin";
import { dateText, fromKey, timeText } from "@/lib/date";
import { requireStaff } from "@/lib/session";
export const metadata: Metadata = { title: "출석" };
export default async function Attend({ searchParams }: { searchParams: Promise<{ class?: string; date?: string }> }) {
  await requireStaff();
  const q = await searchParams, list = await listSessions(), missed = await listMissed();
  const s = list.find((x) => x.classId === q.class && x.date === q.date) ?? list[0], people = s ? (await roster(s.classId, s.date)).filter((p) => p.status === "on") : [];
  const day = (k: string) => { const x = fromKey(k); return `${dateText(x)}(${x.day})`; };
  return (
    <>
      <div><h1>출석</h1><p className="s">{s ? `${s.title} · ${day(s.date)} ${timeText(s.time)}` : "수업 날이 되면 여기에서 출석을 적어요."}</p></div>
      <div className="side">
        <section className="card">{s ? <AttendForm key={`${s.classId}/${s.date}`} classId={s.classId} date={s.date} people={people} /> : <p>아직 출석을 적을 수업이 없어요. 신청하신 분이 있는 수업만 보여요.</p>}</section>
        <div className="sec">
          <section className="card"><h2>안부 연락을 드려 보세요</h2>
            {missed.length ? <div className="li">{missed.map((p, i) => <p key={i}><b>{p.name} 님</b><br />{p.missed}번 이어서 못 오셨어요.</p>)}</div> : <p>두 번 이상 이어서 못 오신 분이 없어요.</p>}
            <p className="s">도움이 필요한지 여쭤보기 위한 표시예요. 평가나 불이익에는 쓰지 않아요.</p>
          </section>
          {list.length > 0 && <section className="card"><h2>다른 수업 고르기</h2><div className="li">{list.map((x) => <Link key={`${x.classId}/${x.date}`} href={`/admin/attend?class=${x.classId}&date=${x.date}`} className="row b wrap" aria-current={x === s ? "true" : undefined}><span className="grow"><b>{x.title}</b><br /><span className="s">{day(x.date)}</span></span><span className={x.marked < x.on ? "tag" : "tag o"}>{x.marked < x.on ? `${x.on - x.marked}명 남음` : "다 적었어요"}</span></Link>)}</div></section>}
        </div>
      </div>
    </>
  );
}
