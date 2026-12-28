import Link from "next/link";
import Icon from "@/components/Icon";
import { overview } from "@/lib/admin";
import { dateText, timeText } from "@/lib/date";
import { requireStaff } from "@/lib/session";

export default async function Today() {
  const admin = (await requireStaff()).role === "admin", o = await overview(admin);
  const todo = [
    ...(admin ? o.wait.map((c) => [`‘${c.title}’에 ${c.wait}명이 기다려요`, `/admin/classes/${c.id}`, "수업 보기"]) : []),
    ...(o.reported ? [[`신고된 질문이 ${o.reported}건 있어요`, "/admin/questions", "질문 보기"]] : []),
    ...(o.unmarked ? [[`출석을 다 적지 않은 수업이 ${o.unmarked}개 있어요`, "/admin/attend", "출석 보기"]] : []),
    ...(o.missed ? [[`${o.missed}명이 두 번 이상 이어서 못 왔어요`, "/admin/attend", "출석 보기"]] : []),
  ];
  return (
    <>
      <div><h1>오늘의 운영</h1><p className="s">{dateText(o.today)} {o.today.day}요일</p></div>
      <div className="g4">{[["7일 안 수업", `${o.week}개`], ["다음 수업 신청", `${o.on}명`], ["대기", `${o.wait.reduce((a, c) => a + c.wait, 0)}명`], ["답변할 질문", `${o.todo}건`]].map(([a, b]) => <div key={a} className="card stat"><span className="s">{a}</span><b>{b}</b></div>)}</div>
      <div className="g2">
        <section className="card"><h2>오늘 수업</h2>
          {o.todays.length ? <div className="li">{o.todays.map((s) => <div key={s.classId} className="sec"><div className="row"><span className="art"><Icon name="cal" size={34} /></span><div><h3>{s.title}</h3><p className="s">{timeText(s.time)} · {s.on}명 신청</p></div></div>
            {s.on > 0 && <Link href={`/admin/attend?class=${s.classId}&date=${s.date}`} className="btn y">출석 적기</Link>}{admin && <Link href={`/admin/notice?class=${s.classId}`} className="btn">안내문 만들기</Link>}</div>)}</div> : <p>오늘은 수업이 없어요.</p>}
        </section>
        <section className="card"><h2>확인할 일</h2>
          {todo.length ? <div className="li">{todo.map(([t, h, b]) => <div key={t} className="row b wrap"><span className="grow">{t}</span><Link href={h} className="btn sm">{b}</Link></div>)}</div> : <p>지금은 확인할 일이 없어요.</p>}
        </section>
      </div>
    </>
  );
}
