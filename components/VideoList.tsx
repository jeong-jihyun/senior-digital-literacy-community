"use client";
import { useRef } from "react";
import { lengthText, type Video } from "@/lib/videos";
/** 하나를 틀면 다른 동영상은 멈춘다. 누르기 전에는 내려받지 않는다. */
export default function VideoList({ list }: { list: Video[] }) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="g3" ref={box}>{list.map((v) => (
      <article key={v.id} className="card video">
        <video controls playsInline preload="none" poster={v.poster} src={v.video} aria-label={v.title} onPlay={(e) => { window.speechSynthesis?.cancel(); box.current?.querySelectorAll("video").forEach((x) => { if (x !== e.currentTarget) x.pause(); }); }} />
        <div data-read><h2 className="h3">{v.title}</h2><p className="s">{lengthText(v.seconds)}</p></div>
      </article>
    ))}</div>
  );
}
