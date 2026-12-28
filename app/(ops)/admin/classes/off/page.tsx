import type { Metadata } from "next";
import Link from "next/link";
import Hits from "@/components/Hits";
import Icon from "@/components/Icon";
import Submit from "@/components/Submit";
import { dateText, fromKey, todayKey } from "@/lib/date";
import { checkNote, dayRange, guestsToTell, listOff, RANGE_MAX, willCancel } from "@/lib/off";
import { requireStaff } from "@/lib/session";
import { closeDaysAction, reopenAction } from "../../actions";
export const metadata: Metadata = { title: "쉬는 날" };
const day = (k: string) => { const x = fromKey(k); return `${dateText(x)}(${x.day})`; };

export default async function OffDays({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireStaff(true);
  const q = await searchParams, s = (k: string) => (typeof q[k] === "string" ? q[k] : ""), from = s("from"), to = s("to") || from, note = s("note"), today = todayKey();
  const list = await listOff(), tell = await guestsToTell();
  const r = from ? dayRange(from, to) : null, n = checkNote(note), error = r && "error" in r ? r.error : n && typeof n === "object" ? n.error : "";
  const days = r && !("error" in r) && !error ? r : null, hits = days ? await willCancel(days) : [];
  return (
    <>
      <Link href="/admin/classes" className="back"><Icon name="back" size={24} />수업 목록</Link>
      <div><h1>쉬는 날</h1><p className="s">쉬는 날에는 수업이 열리지 않고 다음 주로 넘어가요.</p></div>
      {s("m") && <p className="note" role="status"><b>{s("m") === "open" ? "다시 열었어요. 취소된 신청은 되살아나지 않아요." : s("m") === "fail" ? "그사이 바뀐 것이 있어요. 다시 확인해 주세요." : `쉬는 날로 정했어요.${Number(s("n")) > 0 ? ` 신청 ${Number(s("n"))}건을 취소했어요. 앱으로 신청하신 분께는 ‘내 배움’과 홈에 알려 드려요.` : ""}`}</b></p>}
      {tell.length > 0 && <section className="card"><h2>직접 알려 드릴 분</h2><p>명단으로 넣은 분은 앱에서 소식을 볼 수 없어요. 취소됐다고 알려 드려 주세요.</p><Hits list={tell} tell /></section>}
      <div className="g2">
        {days ? <section className="card"><h2>이렇게 쉴까요?</h2><p><b>{day(days[0])}{days.length > 1 && `부터 ${day(days[days.length - 1])}까지 ${days.length}일`}</b>{note.trim() && <><br />까닭: {note.trim()}</>}</p>
          {hits.length ? <><p className="note"><b>이미 신청하신 분이 있어요.</b> 아래 신청이 모두 취소되고 되돌릴 수 없어요.</p><Hits list={hits} /></> : <p>이날 신청하신 분은 없어요.</p>}
          <form action={closeDaysAction}><input type="hidden" name="from" value={from} /><input type="hidden" name="to" value={to} /><input type="hidden" name="note" value={note} /><Submit className={hits.length ? "btn d" : "btn y"}>{hits.length ? "네, 취소하고 쉴게요" : "네, 쉴게요"}</Submit></form>
          <Link href="/admin/classes/off" className="btn">아니요</Link></section>
        : <section className="card"><h2>쉬는 날 넣기</h2>
          <form className="sec"><div className="g2"><label className="field">첫날<input type="date" name="from" min={today} defaultValue={from} required /></label><label className="field">마지막 날<input type="date" name="to" min={today} defaultValue={s("to")} /></label></div>
            <p className="s">하루만 쉬면 마지막 날은 비워 두세요. 한 번에 {RANGE_MAX}일까지 넣을 수 있어요.</p>
            <label className="field">까닭<input name="note" maxLength={40} defaultValue={note} placeholder="예: 설 연휴" autoComplete="off" /></label>
            {error && <p className="err" role="alert">{error}</p>}<button className="btn y">확인하기</button></form>
          <p className="s">1월 1일, 어린이날, 성탄절처럼 날짜가 정해진 공휴일은 넣지 않아도 쉬어요. 설날, 추석, 대체 공휴일은 직접 넣어 주세요.</p></section>}
        <section className="card"><h2>정해 둔 쉬는 날</h2>
          {list.length ? <div className="li">{list.map((o) => <div key={`${o.day}/${o.classId}`} className="row b wrap"><div className="grow"><b>{day(o.day)}</b><p className="s">{o.classId ? o.title : "모든 수업"}{o.note && ` · ${o.note}`}</p></div><form action={reopenAction}><input type="hidden" name="day" value={o.day} /><input type="hidden" name="class" value={o.classId} /><Submit className="btn sm">다시 열기</Submit></form></div>)}</div> : <p>아직 넣은 날이 없어요.</p>}
        </section>
      </div>
    </>
  );
}
