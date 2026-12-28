"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PRACTICES, type Practice } from "@/lib/practice";
import Icon from "./Icon";
import Speak from "./Speak";
import { saveProgress, useProgress } from "./practice";

const PICS = [
  <><path d="M50 40v34" stroke="#4E7A46" strokeWidth="4" />{[0, 60, 120, 180, 240, 300].map((r) => <ellipse key={r} cx="50" cy="19" rx="8" ry="12" fill="#E8798B" transform={`rotate(${r} 50 33)`} />)}<circle cx="50" cy="33" r="8" fill="#F2C94C" /></>,
  <><path d="M0 70 30 30l22 26 16-18 32 32z" fill="#6E86A6" /><circle cx="78" cy="18" r="8" fill="#F2C94C" /></>,
  <><ellipse cx="50" cy="42" rx="34" ry="15" fill="#fff" /><ellipse cx="50" cy="39" rx="22" ry="9" fill="#D97B4F" /><circle cx="43" cy="37" r="4" fill="#F2C94C" /><circle cx="57" cy="39" r="4" fill="#7A9B57" /></>,
  <><path d="M0 46q12-6 25 0t25 0 25 0 25 0v28H0z" fill="#4F8FB8" /><path d="M36 42h30l-6 9H42zM50 18v22M50 20l14 18H50z" fill="#fff" stroke="#fff" /></>,
];
const BG = ["#CFE4F6", "#BFDDF4", "#F6E3CC", "#D8E9EF"];
const Pic = ({ i }: { i: number }) => <svg viewBox="0 0 100 70" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="70" fill={BG[i]} />{PICS[i]}</svg>;

export default function PracticeRun({ p }: { p: Practice }) {
  const { step, solo } = useProgress()[p.id], n = p.steps.length;
  const [miss, setMiss] = useState(false);
  const top = useRef<HTMLDivElement>(null), moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start" });
  }, [step]);
  const go = (s: number, so = solo) => { moved.current = true; setMiss(false); saveProgress(p.id, s >= n ? { step: s, solo: so, done: true } : { step: s, solo: so }); };

  const next = PRACTICES[(PRACTICES.findIndex((x) => x.id === p.id) + 1) % PRACTICES.length];
  if (step >= n) return (
    <div className="card narrow" ref={top} tabIndex={-1}>
      <span className="art"><Icon name="check" size={38} /></span>
      <div className="row b wrap"><h1 data-read>잘하셨어요!</h1><Speak key="end" /></div>
      <p data-read>{p.end}</p>
      <p data-read>{solo ? "도움 표시 없이 혼자 해내셨어요." : "이번에는 표시 없이 혼자 해 볼까요?"}</p>
      <button type="button" className="btn y" onClick={() => go(0, true)}>혼자 해보기</button>
      <button type="button" className="btn" onClick={() => go(0, false)}>표시 보며 다시 하기</button>
      <Link href={`/practice/${next.id}`} className="btn">다음 연습: {next.title}</Link>
      <Link href="/practice" className="btn">연습 목록 보기</Link>
    </div>
  );
  const s = p.steps[step], show = !solo || miss;
  return (
    <>
      <div><h1 data-read>{p.title}</h1><p className="s" data-read>{p.goal}</p></div>
      <div className="side run">
        <div className="card" ref={top} tabIndex={-1}>
          <div className="row b wrap"><b data-read>{step + 1}단계 <span className="s">/ 모두 {n}단계</span></b><Speak key={step} /></div>
          <div className="bar" aria-hidden="true"><i style={{ width: `${(step / n) * 100}%` }} /></div>
          <p className="say" role="status" data-read>{show ? <>{miss && <span className="tag">괜찮아요, 다시 해 봐요</span>}{s.say}</> : "혼자 눌러 보세요. 막히면 ‘알려 주세요’를 누르세요."}</p>
          {!show && <button type="button" className="btn" onClick={() => setMiss(true)}>알려 주세요</button>}
        </div>
        <div className={`phone ${p.device}`} role="group" aria-label="연습 화면">
          <div className="ph">{s.head}</div>
          <div className={`scr ${s.layout}`} key={step}>
            {s.pic !== undefined && <div className="big"><Pic i={s.pic} /></div>}
            {s.msg && <div className="msg">{s.msg}</div>}
            {s.field && <div className="fill">{s.field}</div>}
            {s.options.map((o) => (
              <button key={o.label} type="button" className={o.ok && show ? "hint" : ""} onClick={() => (o.ok ? go(step + 1) : setMiss(true))}>
                {o.pic !== undefined ? <Pic i={o.pic} /> : o.icon && <Icon name={o.icon} size={34} />}<span>{o.label}{o.sub && <small>{o.sub}</small>}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="row wrap">
        {step > 0 && <><button type="button" className="btn sm" onClick={() => go(step - 1)}><Icon name="back" size={22} />이전 단계</button><button type="button" className="btn sm" onClick={() => go(0)}>처음부터</button></>}
        <p className="s">연습용 화면이에요. 실제 휴대폰이나 주문기와 모양이 다를 수 있어요.</p>
      </div>
    </>
  );
}
