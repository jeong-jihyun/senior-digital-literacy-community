"use client";
import Link from "next/link";
import { guidesOf, type CourseId } from "@/lib/guides";
import Icon from "./Icon";
import { useLearned } from "./learned";

export default function GuideList({ course }: { course: CourseId }) {
  const done = useLearned(), list = guidesOf(course), n = list.filter((g) => done.includes(g.id)).length;
  return (
    <>
      <div className="card narrow"><p data-read><b>{list.length}개 가운데 {n}개를 해 봤어요</b></p><div className="bar" aria-hidden="true"><i style={{ width: `${(n / list.length) * 100}%` }} /></div></div>
      <div className="todo">{list.map((g, i) => (
        <Link key={g.id} href={`/learn/${g.id}`}><span className="art"><Icon name={g.icon} size={34} /></span>
          <span className="grow" data-read><span className="s">{i + 1}번째 · {done.includes(g.id) ? "해 봤어요" : `약 ${g.min}분`}</span><b>{g.title}</b></span><Icon name={done.includes(g.id) ? "check" : "next"} size={26} /></Link>
      ))}</div>
    </>
  );
}
