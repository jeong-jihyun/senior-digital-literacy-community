"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CASES } from "@/lib/safety";
import Icon from "./Icon";
import Speak from "./Speak";

export default function SafetyQuiz() {
  const [i, setI] = useState(0), [pick, setPick] = useState<boolean | null>(null), [right, setRight] = useState(0);
  const top = useRef<HTMLDivElement>(null), moved = useRef(false);
  useEffect(() => { if (moved.current) { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: "start" }); } }, [i]);
  const go = (n: number) => { moved.current = true; setPick(null); setI(n); if (!n) setRight(0); };
  const c = CASES[i], n = CASES.length;
  if (!c) return (
    <div className="card narrow" ref={top} tabIndex={-1}>
      <span className="art"><Icon name="shield" size={38} /></span>
      <div className="row b wrap"><h2 data-read>{n}개를 모두 보셨어요</h2><Speak key="end" /></div>
      <p data-read>{n}개 가운데 <b>{right}개</b>를 맞히셨어요. 틀린 것이 있어도 괜찮아요. 연습에서 틀려 보면 진짜가 왔을 때 멈출 수 있어요.</p>
      <p className="note" data-read><b>꼭 기억하세요</b><br />주소는 누르지 않기, 돈 이야기는 끊기, 아는 번호로 다시 확인하기</p>
      <button type="button" className="btn y" onClick={() => go(0)}>처음부터 다시 하기</button>
      <Link href="/course/safe" className="btn">더 배우기</Link>
    </div>
  );
  const ok = pick === c.bad;
  return (
    <div className="card narrow" ref={top} tabIndex={-1}>
      <div className="row b wrap"><b data-read>{i + 1}번째 <span className="s">/ 모두 {n}개</span></b><Speak key={`${i}${pick}`} /></div>
      <div className="bar" aria-hidden="true"><i style={{ width: `${(i / n) * 100}%` }} /></div>
      <div className="msg" data-read><span className="s">{c.kind} · {c.from}</span><p>{c.body}</p></div>
      {pick === null ? <><h2 className="h3" data-read>어떻게 생각하세요?</h2>
        <div className="g2"><button type="button" className="btn" onClick={() => { setPick(true); if (c.bad) setRight(right + 1); }}><Icon name="shield" size={26} />조심해야 해요</button><button type="button" className="btn" onClick={() => { setPick(false); if (!c.bad) setRight(right + 1); }}><Icon name="check" size={26} />괜찮아 보여요</button></div></>
        : <div className="sec" role="status">
          <h2 className="h3" data-read>{ok ? "맞아요! " : "다시 볼까요? "}{c.bad ? "조심해야 해요." : "괜찮아 보여요."}</h2>
          <p data-read>{c.why}</p><p className="note" data-read><b>이렇게 하세요</b><br />{c.act}</p>
          <button type="button" className="btn y" onClick={() => go(i + 1)}>{i + 1 < n ? "다음 보기" : "결과 보기"}</button>
        </div>}
    </div>
  );
}
