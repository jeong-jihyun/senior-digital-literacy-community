"use client";
import { useState } from "react";
import { WORD_GROUPS, WORDS } from "@/lib/words";
import Speak from "./Speak";

const flat = (s: string) => s.toLowerCase().replace(/\s/g, "");
export default function WordList() {
  const [q, setQ] = useState(""), [g, setG] = useState("");
  const list = WORDS.filter((x) => (!g || x.g === g) && (!q.trim() || flat(x.w + x.d).includes(flat(q))));
  return (
    <>
      <section className="card">
        <label className="field">찾는 말<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: 와이파이" enterKeyHint="search" /></label>
        <div className="chips" role="group" aria-label="종류">{["", ...WORD_GROUPS].map((x) => <button key={x} type="button" aria-pressed={x === g} onClick={() => setG(x)}>{x || "전체"}</button>)}</div>
      </section>
      <section className="sec"><h2><span role="status">낱말 {list.length}개</span></h2>
        {list.length ? <div className="g3">{list.map((x) => (
          <article key={x.w} className="card word"><div className="row b wrap"><h3>{x.w}</h3><Speak text={`${x.w}. ${x.d} ${x.e}`} label="듣기" /></div><p>{x.d}</p><p className="s">{x.e}</p></article>
        ))}</div> : <div className="card narrow"><p>찾는 말이 없어요. ‘함께’에서 물어보셔도 좋아요.</p><button type="button" className="btn" onClick={() => { setQ(""); setG(""); }}>전체 보기</button></div>}
      </section>
    </>
  );
}
