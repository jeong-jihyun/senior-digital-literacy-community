"use client";
import Image from "next/image";
import Link from "next/link";
import { COURSES, guidesOf } from "@/lib/guides";
import { PHOTO } from "./coursePhoto";
import { useLearned } from "./learned";

export default function CourseList() {
  const done = useLearned();
  return (
    <div className="g2">{COURSES.map((c) => {
      const all = guidesOf(c.id), n = all.filter((g) => done.includes(g.id)).length;
      return (
        <Link key={c.id} href={`/course/${c.id}`} className="card course">
          <Image src={PHOTO[c.id].src} alt="" style={{ objectPosition: PHOTO[c.id].pos }} sizes="(min-width:1100px) 28rem, (min-width:700px) 45vw, 100vw" />
          <span className="in" data-read><b className="h3">{c.title}</b><span className="s">{c.sub}</span>
            <span className="tags"><span className="tag">배움 자료 {all.length}개</span>{n > 0 && <span className="tag o">{n === all.length ? "모두 해 봤어요" : `${n}개 해 봤어요`}</span>}</span></span>
        </Link>
      );
    })}</div>
  );
}
