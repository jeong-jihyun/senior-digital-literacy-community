"use client";
import Link from "next/link";
import { PRACTICES } from "@/lib/practice";
import Icon from "./Icon";
import { useProgress } from "./practice";

export default function PracticeList() {
  const all = useProgress();
  return (
    <div className="todo">{PRACTICES.map((p) => {
      const n = p.steps.length, { step: s, done } = all[p.id];
      return (
        <Link key={p.id} href={`/practice/${p.id}`}>
          <span className="ring" style={{ "--p": `${(s / n) * 100}%` } as React.CSSProperties} role="img" aria-label={`${n}단계 중 ${s}단계까지 함`}><span>{s >= n ? <Icon name="check" size={26} /> : `${s}/${n}`}</span></span>
          <span className="grow" data-read><span className="s">{s >= n ? "모두 해냈어요" : s ? "하던 연습이에요" : done ? "해낸 적이 있어요" : "약 3분 걸려요"}</span><b>{p.title}</b></span><Icon name="next" size={26} />
        </Link>
      );
    })}</div>
  );
}
