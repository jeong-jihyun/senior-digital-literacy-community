import Link from "next/link";
import { seeNoticeAction } from "@/app/actions";
import { dateText, fromKey, timeText } from "@/lib/date";
import type { Notice } from "@/lib/off";
import Submit from "./Submit";
/** 취소된 수업 소식 */
export default function CalledOff({ list, back }: { list: Notice[]; back: "/" | "/learning" }) {
  return list.map((n) => { const x = fromKey(n.date); return (
    <section key={n.id} className="card narrow off" aria-label="취소된 수업">
      <div data-read><h2>수업이 취소됐어요</h2><p><b>{n.title}</b><br />{dateText(x)} {x.day}요일 {timeText(n.time)}</p>{n.note && <p>까닭: {n.note}</p>}<p>이날은 오지 않으셔도 돼요.</p></div>
      <div className="g2"><form action={seeNoticeAction}><input type="hidden" name="id" value={n.id} /><input type="hidden" name="back" value={back} /><Submit>확인했어요</Submit></form><Link href="/classes" className="btn">다른 수업 보기</Link></div>
    </section>
  ); });
}
