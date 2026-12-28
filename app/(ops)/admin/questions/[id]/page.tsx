import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AnswerForm from "@/components/AnswerForm";
import Icon from "@/components/Icon";
import Submit from "@/components/Submit";
import { authorName, getAdminQuestion, listAnswers } from "@/lib/admin";
import { dateText, fromKey } from "@/lib/date";
import { requireStaff } from "@/lib/session";
import { hideAction, removeAnswerAction } from "../../actions";
export const metadata: Metadata = { title: "답변 쓰기" };
export default async function Answer({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireStaff(), admin = u.role === "admin", { id } = await params, q = await getAdminQuestion(id, admin);
  if (!q) notFound();
  const list = await listAnswers(id, u.id);
  const hide = (hidden: boolean, t: string, cls = "btn") => <form action={hideAction}><input type="hidden" name="id" value={id} /><input type="hidden" name="hidden" value={hidden ? "1" : "0"} /><Submit className={cls}>{t}</Submit></form>;
  return (
    <>
      <Link href="/admin/questions" className="back"><Icon name="back" size={24} />질문 관리</Link>
      <div className="side">
        <div className="sec">
          <section className="card"><div><h1>{q.title}</h1><p className="s">{q.by} · {dateText(fromKey(q.date))}</p></div><p className="pre">{q.body}</p></section>
          {list.map((a) => <section key={a.id} className="card"><p className="pre">{a.body}</p><div className="row b wrap"><p className="s">{a.by} · {dateText(fromKey(a.date))}</p>{(admin || a.mine) && <form action={removeAnswerAction}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="q" value={id} /><Submit className="btn sm">답변 지우기</Submit></form>}</div></section>)}
          {q.hidden ? <p className="note">숨긴 글에는 답변할 수 없어요.</p> : <AnswerForm id={id} by={authorName(u)} />}
        </div>
        {admin && <section className="card"><h2>글 관리</h2>
          {q.hidden ? <><p>지금은 쓴 분에게만 보여요.</p>{hide(false, "다시 보이게 하기")}</>
            : <>{q.reported && <><p className="note"><b>신고된 글이에요.</b> 개인정보, 광고, 욕설이 있는지 확인해 주세요.</p>{hide(false, "문제없어요")}</>}{hide(true, "숨기기", "btn d")}<p className="s">숨기면 쓴 분에게만 보여요. 언제든 되돌릴 수 있어요.</p></>}
        </section>}
      </div>
    </>
  );
}
