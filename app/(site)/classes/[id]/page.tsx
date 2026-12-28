import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ClassInfo from "@/components/ClassInfo";
import ClassPic from "@/components/ClassPic";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import Sample from "@/components/Sample";
import { getBoard } from "@/lib/enroll";
import { PRACTICES } from "@/lib/practice";
import { currentUser, loginReady } from "@/lib/session";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };
const find = async (p: P["params"], userId?: string) => { const { id } = await p, b = await getBoard(userId); return { ready: b.ready, item: b.items.find((i) => i.c.id === id) }; };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { item } = await find(params);
  return { title: item?.c.title ?? "수업", description: item?.c.summary };
}

export default async function ClassDetail({ params }: P) {
  const u = await currentUser().catch(() => null), { ready, item } = await find(params, u?.id);
  if (!item) notFound();
  const { c, x, on, wait, mine } = item, left = Math.max(0, c.capacity - on), open = ready && loginReady(), prs = PRACTICES.filter((p) => p.classId === c.id);
  return (
    <>
      <Link href="/classes" className="back"><Icon name="back" size={24} />수업 목록</Link>
      <div className="side">
        <div className="sec">
          <ClassPic c={c} className="pic" alt sizes="(min-width:1100px) 45rem, 100vw" preload />
          <div className="row"><span className="art"><Icon name={c.icon} size={34} /></span><span className="tag">{c.level}</span></div>
          <Head title={c.title} sub={c.summary} />
          <section className="card"><h2 data-read>이런 것을 배워요</h2>
            <ol className="ol">{c.goals.map((g, i) => <li key={g}><b aria-hidden="true">{i + 1}</b><span data-read>{g}</span></li>)}</ol>
          </section>
          {prs.length > 0 && <section className="card"><h2 data-read>미리 연습해 볼 수 있어요</h2><p data-read>가짜 화면이라 잘못 눌러도 괜찮아요.</p>{prs.map((p) => <Link key={p.id} href={`/practice/${p.id}`} className="btn">{prs.length > 1 ? p.title : "연습해 보기"}</Link>)}</section>}
          <p className="note" data-read>휴대폰 종류에 따라 화면이 조금 다를 수 있어요. 수업에서 함께 찾아봐요.</p>
        </div>
        <section className="card"><h2 data-read>수업 안내</h2>
          <ClassInfo c={c} x={x}>
            <div data-read><dt>{open ? "자리" : "정원"}</dt><dd>{!open ? `${c.capacity}명` : left ? `${c.capacity}명 중 ${left}자리 남음` : <>{c.capacity}명 모두 찼어요{wait > 0 && <><br /><span className="s">{wait}명이 기다리고 있어요</span></>}</>}</dd></div>
          </ClassInfo>
          {!open ? <><p className="note" data-read><b>신청은 준비하고 있어요.</b><br />지금은 예시 수업을 둘러보실 수 있어요.</p><Link href="/classes" className="btn">다른 수업 보기</Link></>
            : mine ? <><p className="note" data-read><b>{mine.status === "on" ? "신청하신 수업이에요." : "대기 신청하신 수업이에요."}</b></p><Link href={`/learning/${mine.id}`} className="btn y">내 신청 보기</Link></>
            : <>{c.sample && <Sample />}<Link href={`/classes/${c.id}/apply`} prefetch={false} className="btn y">{left ? "신청하기" : "대기 신청하기"}</Link>{!u && <p className="s" data-read>신청할 때만 로그인해요.</p>}</>}
        </section>
      </div>
    </>
  );
}
