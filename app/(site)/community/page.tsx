import type { Metadata } from "next";
import Link from "next/link";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import { listQuestions } from "@/lib/board";
import { dateText, fromKey } from "@/lib/date";
import { FAQ } from "@/lib/faq";
import { currentUser, loginReady } from "@/lib/session";
export const metadata: Metadata = { title: "함께 배우기" };
const MSG: Record<string, string> = { reported: "신고를 받았어요. 이 글은 내 화면에서 보이지 않아요.", deleted: "질문을 지웠어요." };

export default async function Community({ searchParams }: { searchParams: Promise<{ page?: string; m?: string }> }) {
  const q = await searchParams, page = Math.min(500, Math.max(1, Math.floor(Number(q.page)) || 1)), open = loginReady();
  const u = await currentUser().catch(() => null);
  const board = open ? await listQuestions(u?.id ?? null, page).catch((e) => { console.error("질문 목록", e instanceof Error ? e.message : e); return null; }) : null;
  return (
    <>
      <Head title="함께 배우기" sub="궁금한 것을 편하게 물어보세요." />
      {q.m && MSG[q.m] && <p className="note narrow" role="status"><b>{MSG[q.m]}</b></p>}
        <section className="sec">
          {open && <Link href="/community/ask" prefetch={false} className="btn y narrow">질문 남기기</Link>}
          <h2 data-read>올라온 질문</h2>
          {!board ? <div className="card"><p data-read>지금은 질문을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</p></div>
            : !board.items.length ? <div className="card"><p data-read>{page > 1 ? "더 볼 질문이 없어요." : "아직 올라온 질문이 없어요. 첫 질문을 남겨 보세요."}</p>{page > 1 && <Link href="/community" className="btn">처음으로</Link>}</div>
            : <div className="todo">{board.items.map((r) => { const x = fromKey(r.date); return (
              <Link key={r.id} href={`/community/${r.id}`}><span className="grow" data-read><b>{r.title}</b><span className="s">{r.by} · {dateText(x)}</span>
                <span className="tags"><span className={r.answers ? "tag" : "tag o"}>{r.answers ? `답변 ${r.answers}개` : "답변 기다리는 중"}</span>{r.mine && <span className="tag o">내 질문</span>}</span></span><Icon name="next" size={26} /></Link>
            ); })}</div>}
          {board && (page > 1 || board.more) && <div className="row">{page > 1 && <Link href={page === 2 ? "/community" : `/community?page=${page - 1}`} className="btn">이전 질문</Link>}{board.more && <Link href={`/community?page=${page + 1}`} className="btn">다음 질문</Link>}</div>}
        </section>
        <section className="sec"><h2 data-read>자주 묻는 질문</h2>
          <div className="g3">{FAQ.map(([t, list]) => <div key={t} className="faq"><h3 data-read>{t}</h3>{list.map(([a, b]) => <details key={a} className="card"><summary data-read>{a}</summary><p data-read>{b}</p></details>)}</div>)}</div>
          <Link href="/words" className="btn narrow">어려운 말 찾아보기</Link>
        </section>
    </>
  );
}
