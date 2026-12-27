"use client";
import Link from "next/link";
import { useState } from "react";
import type { IconName } from "@/lib/classes";
import Icon from "./Icon";

export type WeekDay = { key: string; d: number; day: string; label: string; items: { id: string; title: string; time: string; icon: IconName }[] };

export default function Week({ days }: { days: WeekDay[] }) {
  const [sel, setSel] = useState(() => (days.find((d) => d.items.length) ?? days[0]).key);
  const cur = days.find((d) => d.key === sel) ?? days[0];
  return (
    <>
      <div className="card"><div className="week">
        {days.map((d, i) => (
          <button key={d.key} type="button" aria-pressed={d.key === cur.key} className={d.items.length ? "has" : ""} onClick={() => setSel(d.key)}
            aria-label={`${i === 0 ? "오늘, " : ""}${d.label}${d.items.length ? ", 수업 있음" : ", 수업 없음"}`}>{i === 0 ? "오늘" : d.day}<b>{d.d}</b></button>
        ))}
      </div></div>
      <div className="todo" aria-live="polite">
        {cur.items.map((c) => (
          <Link key={c.id} href={`/classes/${c.id}`}><span className="art"><Icon name={c.icon} size={34} /></span>
            <span className="grow"><span className="s">{cur.label} {c.time}</span><b>{c.title}</b></span><Icon name="next" size={26} /></Link>
        ))}
        {!cur.items.length && <p className="s">{cur.label}에는 수업이 없어요. 점이 있는 날을 눌러 보세요.</p>}
      </div>
    </>
  );
}
