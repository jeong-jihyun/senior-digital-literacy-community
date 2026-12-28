import type { Metadata } from "next";
import Link from "next/link";
import ClassPic from "@/components/ClassPic";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import Sample from "@/components/Sample";
import { CATS, DAYS } from "@/lib/classes";
import { dateText, timeText } from "@/lib/date";
import { getBoard } from "@/lib/enroll";
import { currentUser, loginReady } from "@/lib/session";

export const metadata: Metadata = { title: "수업 찾기" };
type Q = Promise<{ cat?: string | string[]; day?: string | string[] }>;

export default async function Classes({ searchParams }: { searchParams: Q }) {
  const q = await searchParams;
  const cat = CATS.find((c) => c === q.cat), day = DAYS.find((d) => d === q.day);
  const u = await currentUser().catch(() => null), b = await getBoard(u?.id), open = b.ready && loginReady();
  const list = b.items.filter(({ c }) => (!cat || c.cat === cat) && (!day || c.day === day)).sort((p, r) => (p.x.key + p.c.time).localeCompare(r.x.key + r.c.time));
  const seat = (i: (typeof list)[number]) => i.mine ? (i.mine.status === "on" ? "신청함" : "대기 중") : !open ? `정원 ${i.c.capacity}명` : i.on < i.c.capacity ? `${i.c.capacity - i.on}자리 남음` : "대기 가능";
  const to = (c?: string, d?: string) => {
    const p = new URLSearchParams();
    if (c) p.set("cat", c);
    if (d) p.set("day", d);
    return `/classes${p.size ? `?${p}` : ""}`;
  };
  return (
    <>
      <Head title="수업 찾기" sub="무엇을 배우고 싶으세요?" />
      <section className="card">
        <div className="sec"><h2 className="h3" id="f1">배우고 싶은 것</h2><div className="chips" role="group" aria-labelledby="f1">
          {[undefined, ...CATS].map((c) => <Link key={c ?? "all"} href={to(c, day)} scroll={false} aria-current={c === cat || undefined}>{c ?? "전체"}</Link>)}
        </div></div>
        <div className="sec"><h2 className="h3" id="f2">올 수 있는 요일</h2><div className="chips" role="group" aria-labelledby="f2">
          {[undefined, ...DAYS].map((d) => <Link key={d ?? "all"} href={to(cat, d)} scroll={false} aria-current={d === day || undefined}>{d ?? "모두"}</Link>)}
        </div></div>
      </section>
      <section className="sec">
        <h2 data-read><span role="status">수업 {list.length}개</span></h2>
        {list.length ? (
          <div className="g3">{list.map((i) => { const { c, x } = i; return (
            <Link key={c.id} href={`/classes/${c.id}`} className="card course">
              <span className="shot"><ClassPic c={c} sizes="(min-width:1100px) 20rem, (min-width:700px) 45vw, 100vw" /><b className="when" data-read>{dateText(x)} {c.day}요일</b></span>
              <span className="in"><b className="h3" data-read>{c.title}</b>
                <span className="s" data-read>{timeText(c.time)} · {c.minutes}분</span>
                <span className="meta"><span className="s" data-read>{c.level}{c.sample && " · 예시"}</span><span className={i.mine ? "seat mine" : "seat"} data-read>{i.mine && <Icon name="check" size={18} />}{seat(i)}</span></span></span>
            </Link>
          ); })}</div>
        ) : (
          <div className="card"><p data-read>맞는 수업이 없어요. 요일이나 배우고 싶은 것을 바꿔 보세요.</p><Link href="/classes" scroll={false} className="btn">처음 조건으로 보기</Link></div>
        )}
        {list.some((i) => i.c.sample) && <Sample />}
      </section>
    </>
  );
}
