import type { Metadata } from "next";
import Link from "next/link";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import { listQuestions } from "@/lib/board";
import { dateText, fromKey } from "@/lib/date";
import { currentUser, loginReady } from "@/lib/session";
export const metadata: Metadata = { title: "함께 배우기" };
const FAQ = [
  ["글자가 작아서 잘 안 보여요.", "아래쪽이나 왼쪽 메뉴에서 ‘마이’를 누르세요. 글자 크기를 네 가지 중에서 고를 수 있어요."],
  ["글을 소리로 들을 수 있나요?", "네. 화면 위쪽의 ‘읽어 주기’를 누르세요. 다시 누르면 멈춰요."],
  ["둘러볼 때도 로그인해야 하나요?", "아니요. 둘러보기와 연습은 그냥 하시면 돼요. 수업을 신청하거나 질문을 남길 때만 로그인해요."],
  ["수업에 못 가게 되면요?", "‘내 배움’에서 수업을 누르고 ‘신청 취소하기’를 누르세요. 기다리던 분께 자리가 넘어가요."],
];
const MSG: Record<string, string> = { reported: "신고를 받았어요. 이 글은 내 화면에서 보이지 않아요.", deleted: "질문을 지웠어요." };

export default async function Community({ searchParams }: { searchParams: Promise<{ page?: string; m?: string }> }) {
  const q = await searchParams, page = Math.min(500, Math.max(1, Math.floor(Number(q.page)) || 1)), open = loginReady();
  const u = await currentUser().catch(() => null);
  const board = open ? await listQuestions(u?.id ?? null, page).catch((e) => { console.error("질문 목록", e instanceof Error ? e.message : e); return null; }) : null;
  return (
    <>
      <Head title="함께 배우기" sub="궁금한 것을 편하게 물어보세요." />
      {q.m && MSG[q.m] && <p className="note narrow" role="status"><b>{MSG[q.m]}</b></p>}
      <div className="side">
        <section className="sec">
          {open && <Link href="/community/ask" prefetch={false} className="btn y">질문 남기기</Link>}
          <h2 data-read>올라온 질문</h2>
          {!board ? <div className="card"><p data-read>지금은 질문을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</p></div>
            : !board.items.length ? <div className="card"><p data-read>{page > 1 ? "더 볼 질문이 없어요." : "아직 올라온 질문이 없어요. 첫 질문을 남겨 보세요."}</p>{page > 1 && <Link href="/community" className="btn">처음으로</Link>}</div>
            : <div className="todo one">{board.items.map((r) => { const x = fromKey(r.date); return (
              <Link key={r.id} href={`/community/${r.id}`}><span className="grow" data-read><b>{r.title}</b><span className="s">{r.by} · {dateText(x)}</span>
                <span className="tags"><span className={r.answers ? "tag" : "tag o"}>{r.answers ? `답변 ${r.answers}개` : "답변 기다리는 중"}</span>{r.mine && <span className="tag o">내 질문</span>}</span></span><Icon name="next" size={26} /></Link>
            ); })}</div>}
          {board && (page > 1 || board.more) && <div className="row">{page > 1 && <Link href={page === 2 ? "/community" : `/community?page=${page - 1}`} className="btn">이전 질문</Link>}{board.more && <Link href={`/community?page=${page + 1}`} className="btn">다음 질문</Link>}</div>}
        </section>
        <section className="sec"><h2 data-read>자주 묻는 질문</h2>
          {FAQ.map(([a, b]) => <details key={a} className="card"><summary data-read>{a}</summary><p data-read>{b}</p></details>)}
        </section>
      </div>
    </>
  );
}
