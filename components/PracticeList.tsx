"use client";
import Link from "next/link";
import { PRACTICES, type PracticeGroup } from "@/lib/practice";
import Icon from "./Icon";
import { useProgress } from "./practice";

/** group: 그 묶음만. limit: 하던 연습을 먼저, 그다음 아직 안 한 연습을 정한 수만큼 */
export default function PracticeList({ group, limit }: { group?: PracticeGroup; limit?: number }) {
  const all = useProgress();
  let list = PRACTICES.filter((p) => !group || p.group === group);
  if (limit) {
    const rank = (id: string, n: number) => { const x = all[id]; return x.step > 0 && x.step < n ? 0 : x.step >= n || x.done ? 2 : 1; };
    list = list.map((p) => ({ p, r: rank(p.id, p.steps.length) })).sort((a, b) => a.r - b.r).slice(0, limit).map((x) => x.p);
  }
  return (
    <div className="todo">{list.map((p) => {
      const n = p.steps.length, { step: s, done } = all[p.id];
      return (
        <Link key={p.id} href={`/practice/${p.id}`}>
          <span className="ring" style={{ "--p": `${(s / n) * 100}%` } as React.CSSProperties} role="img" aria-label={`${n}단계 중 ${s}단계까지 함`}><span>{s >= n ? <Icon name="check" size={26} /> : s ? `${s}/${n}` : <Icon name={p.icon} size={26} />}</span></span>
          <span className="grow" data-read><span className="s">{s >= n ? "모두 해냈어요" : s ? "하던 연습이에요" : done ? "해낸 적이 있어요" : `연습 ${n}단계 · 약 3분`}</span><b>{p.title}</b></span><Icon name="next" size={26} />
        </Link>
      );
    })}</div>
  );
}
