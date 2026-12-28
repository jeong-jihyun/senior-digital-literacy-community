import Link from "next/link";
import Icon from "./Icon";
import { CASES } from "@/lib/safety";
import { WORDS } from "@/lib/words";
import { PRACTICES } from "@/lib/practice";
import type { PracticeIcon } from "@/lib/practice";
const ALL: [string, PracticeIcon, string, string][] = [
  ["/practice", "phone", `가짜 화면 ${PRACTICES.length}가지`, "눌러 보며 연습하기"], ["/safety", "shield", `예시 ${CASES.length}개`, "사기 문자 구별 연습"],
  ["/words", "book", `낱말 ${WORDS.length}개`, "어려운 말 쉽게 풀기"], ["/videos", "play", "소리 없이 봐도 돼요", "동영상 보고 따라 하기"],
];
export default function MoreLinks({ skip }: { skip?: string }) {
  return <div className="todo">{ALL.filter(([h]) => h !== skip).map(([h, i, s, t]) => <Link key={h} href={h}><span className="art"><Icon name={i} size={34} /></span><span className="grow" data-read><span className="s">{s}</span><b>{t}</b></span><Icon name="next" size={26} /></Link>)}</div>;
}
