"use client";
import { useRef, useState } from "react";
import { assignAction } from "@/app/(ops)/admin/actions";
import type { Plan } from "@/lib/admin";
import { parseLearners, type Bad, type Learner } from "@/lib/assign";
import { dateText, fromKey, timeText } from "@/lib/date";
import Icon from "./Icon";

const FORM = "\ufeff이름,수준,주제,요일\r\n김예시,1,스마트폰;생활,화;수;목\r\n박예시,2,키오스크,금\r\n";
type R = { plan: Plan; sig: string };
/** 엑셀에서 저장한 한글 파일도 읽는다. */
function decode(b: ArrayBuffer) { try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return new TextDecoder("euc-kr").decode(b); } }

export default function AssignTool() {
  const [list, setList] = useState<Learner[]>([]), [bad, setBad] = useState<Bad[]>([]), [r, setR] = useState<R | null>(null);
  const [msg, setMsg] = useState(""), [done, setDone] = useState(""), [busy, setBusy] = useState(false), file = useRef<HTMLInputElement>(null);
  const reset = () => { setR(null); setBad([]); setList([]); setMsg(""); if (file.current) file.current.value = ""; };
  async function run(l: Learner[], sig: string | null) {
    setBusy(true); setMsg("");
    try {
      const x = await assignAction(l, sig);
      if ("error" in x) setMsg(x.error);
      else if (x.saved) { const n = x.plan.groups.reduce((a, g) => a + g.seats.length + g.wait.length, 0); reset(); setDone(`${n}명을 수업 명단에 넣었어요. ‘수업’에서 확인할 수 있어요.`); }
      else { setR(x); if (sig) setMsg("그사이 신청이 바뀌어 다시 나눴어요. 확인하고 다시 눌러 주세요."); }
    } catch { setMsg("처리하지 못했어요. 잠시 뒤에 다시 해 주세요."); }
    setBusy(false);
  }
  async function open(f?: File) {
    if (!f) return;
    setR(null); setDone(""); setBad([]); setMsg("");
    if (f.size > 200_000) { setMsg("파일이 너무 커요. 이름·수준·주제·요일만 남겨 주세요."); return; }
    const p = parseLearners(decode(await f.arrayBuffer()));
    if (p.error) { setMsg(p.error); return; }
    setBad(p.bad); setList(p.ok);
    if (p.ok.length) await run(p.ok, null);
  }
  const day = (g: Plan["groups"][number]) => { const x = fromKey(g.date); return `${dateText(x)}(${x.day}) ${timeText(g.time)} · ${g.level}`; };
  return (
    <>
      <section className="card">
        <ol className="ol">{["명단 파일(CSV) 올리기", "결과 미리 보기", "확인하고 확정하기"].map((t, i) => <li key={t}><b aria-hidden="true">{i + 1}</b><span>{t}</span></li>)}</ol>
        <div className="g2"><a className="btn" download="배움마당 명단 양식.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(FORM)}`}>빈 양식 내려받기</a>
          <button type="button" className="btn y" disabled={busy} onClick={() => file.current?.click()}>{busy ? "처리하고 있어요…" : "명단 파일 고르기"}</button></div>
        <input ref={file} type="file" accept=".csv,text/csv" hidden aria-label="명단 파일" onChange={(e) => open(e.target.files?.[0])} />
        <p className="s">수준은 1(기초), 2(생활 활용), 3(심화)로 적어요. 주제는 스마트폰, 키오스크, 생활, AI 중에서 ‘;’로 이어 적어요. 전화번호 칸이 있어도 읽거나 저장하지 않아요.</p>
        {done && <p className="note" role="status"><b>{done}</b></p>}
        {msg && <p className="err" role="alert">{msg}</p>}
      </section>
      {bad.length > 0 && <section className="card"><h2>읽지 못한 줄 {bad.length}건</h2><div className="li">{bad.map((b) => <p key={b.line}><b>{b.line}번째 줄 {b.name}</b><br />{b.why}</p>)}</div></section>}
      {r && <>
        {r.plan.groups.length > 0 && <div className="g2">{r.plan.groups.map((g) => <section key={g.id} className="card"><div className="row b wrap"><h3>{g.title}</h3><span className="tag">남은 자리 {g.left} 중 {g.seats.length}</span></div><p className="s">{day(g)}</p><p>{g.seats.join(", ") || "자리가 없어요"}</p>{g.wait.length > 0 && <p><b>대기</b> {g.wait.join(", ")}</p>}</section>)}</div>}
        {r.plan.none.length > 0 && <section className="card"><h3>맞는 수업이 없는 분 {r.plan.none.length}명</h3><p>{r.plan.none.join(", ")}</p></section>}
        {r.plan.already.length > 0 && <section className="card"><h3>이미 명단에 있는 분 {r.plan.already.length}명</h3><p>{r.plan.already.join(", ")}</p></section>}
        <div className="g2"><button type="button" className="btn" onClick={reset}>취소하기</button><button type="button" className="btn y" disabled={busy || !r.plan.groups.length} onClick={() => run(list, r.sig)}><Icon name="check" size={24} />이대로 확정하기</button></div>
      </>}
    </>
  );
}
