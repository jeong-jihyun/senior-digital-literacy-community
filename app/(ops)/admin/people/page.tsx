import type { Metadata } from "next";
import Submit from "@/components/Submit";
import { findByCode, listTeachers } from "@/lib/admin";
import { PROVIDERS } from "@/lib/oauth";
import { requireStaff } from "@/lib/session";
import { teacherAction } from "../actions";
export const metadata: Metadata = { title: "강사" };
export default async function People({ searchParams }: { searchParams: Promise<{ code?: string; m?: string }> }) {
  await requireStaff(true);
  const { code, m } = await searchParams, list = await listTeachers(), f = typeof code === "string" ? await findByCode(code) : null;
  return (
    <>
      <div><h1>강사</h1><p className="s">강사는 출석을 적고 질문에 답변할 수 있어요.</p></div>
      {(m === "added" || m === "removed") && <p className="note" role="status"><b>{m === "added" ? "강사로 정했어요." : "강사에서 뺐어요. 지금부터 강사 화면을 열 수 없어요."}</b></p>}
      <div className="g2">
        <section className="card"><h2>강사 추가하기</h2>
          <ol className="ol">{["강사가 배움마당에 로그인해요.", "‘마이’에 있는 확인 번호를 받아요.", "아래에 적고 이름을 확인해요."].map((t, i) => <li key={t}><b aria-hidden="true">{i + 1}</b><span>{t}</span></li>)}</ol>
          <form className="sec"><label className="field">확인 번호<input name="code" defaultValue={code} placeholder="예: 3F9A-21BC" maxLength={12} required autoComplete="off" /></label><button className="btn">찾기</button></form>
          {code !== undefined && !f && <p className="err" role="alert">맞는 계정이 없어요. 번호를 다시 확인해 주세요.</p>}
          {f && <div className="note sec"><p><b>{f.name}</b> 님 ({PROVIDERS[f.provider]?.label ?? f.provider} 계정)</p>{f.role ? <p>{f.role === "admin" ? "운영자 계정이에요." : "이미 강사예요."}</p> : <form action={teacherAction}><input type="hidden" name="id" value={f.id} /><input type="hidden" name="on" value="1" /><Submit>강사로 정하기</Submit></form>}</div>}
        </section>
        <section className="card"><h2>지금 강사 {list.length}명</h2>
          {list.length ? <div className="li">{list.map((t) => <div key={t.id} className="row b wrap"><div className="grow"><b>{t.name}</b><p className="s">{PROVIDERS[t.provider]?.label ?? t.provider} 계정</p></div><form action={teacherAction}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="on" value="0" /><Submit className="btn sm">강사에서 빼기</Submit></form></div>)}</div> : <p>아직 강사가 없어요.</p>}
        </section>
      </div>
    </>
  );
}
