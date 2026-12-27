import type { Class } from "@/lib/classes";
import { dateText, timeText, type YMD } from "@/lib/date";
export default function ClassInfo({ c, x, children }: { c: Class; x: YMD; children?: React.ReactNode }) {
  return (
    <dl>
      <div data-read><dt>날짜</dt><dd>{dateText(x)} {x.day}요일</dd></div>
      <div data-read><dt>시간</dt><dd>{timeText(c.time)} ({c.minutes}분)</dd></div>
      <div data-read><dt>장소</dt><dd>{c.place || "아직 정하지 않았어요"}</dd></div>
      <div data-read><dt>준비물</dt><dd>충전한 휴대폰</dd></div>
      {children}
    </dl>
  );
}
