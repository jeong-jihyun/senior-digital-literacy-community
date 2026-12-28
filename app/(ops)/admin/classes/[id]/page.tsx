import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ClassForm from "@/components/ClassForm";
import ClassPic from "@/components/ClassPic";
import Icon from "@/components/Icon";
import PhotoEdit from "@/components/PhotoEdit";
import Submit from "@/components/Submit";
import { getClass, offDays, roster } from "@/lib/admin";
import { dateText, nextDate } from "@/lib/date";
import { requireStaff } from "@/lib/session";
import { removeGuestAction } from "../../actions";
export const metadata: Metadata = { title: "수업 고치기" };
const NEW = { title: "", summary: "", cat: "스마트폰", level: "기초", day: "월", time: "10:00", minutes: "60", capacity: "8", place: "", goals: "", active: "on", sample: "" };

export default async function EditClass({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ m?: string }> }) {
  await requireStaff(true);
  const { id } = await params, { m } = await searchParams, back = <Link href="/admin/classes" className="back"><Icon name="back" size={24} />수업 목록</Link>;
  if (id === "new") return <>{back}<h1>새 수업 등록</h1><div className="narrow"><ClassForm id="" v={NEW} /></div></>;
  const c = await getClass(id);
  if (!c) notFound();
  const x = nextDate(c, undefined, await offDays()), list = await roster(id, x.key), on = list.filter((p) => p.status === "on"), wait = list.filter((p) => p.status === "wait");
  const rows = (l: typeof list) => <div className="li">{l.map((p, i) => <div key={p.id} className="row b wrap"><span>{i + 1}. <b>{p.name}</b></span>{p.guest ? <form action={removeGuestAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="class" value={id} /><Submit className="btn sm">명단에서 빼기</Submit></form> : <span className="s">직접 신청</span>}</div>)}</div>;
  return (
    <>
      {back}<h1>{c.title}</h1>
      {m && <p className="note" role="status"><b>{m === "new" ? "수업을 등록했어요. 이제 사진을 넣어 보세요. 넣지 않으면 기본 사진이 보여요." : m === "removed" ? "명단에서 뺐어요. 기다리던 분이 있으면 자리가 넘어가요." : "빼지 못했어요. 이미 시작한 수업이거나 빠진 분이에요."}</b></p>}
      <div className="side">
        <ClassForm id={id} v={{ title: c.title, summary: c.summary, cat: c.cat, level: c.level, day: c.day, time: c.time, minutes: String(c.minutes), capacity: String(c.capacity), place: c.place ?? "", goals: c.goals.join("\n"), active: c.active ? "on" : "", sample: c.sample ? "on" : "" }} />
        <div className="sec"><section className="card"><h2>수업 사진</h2><ClassPic c={c} className="pic" alt sizes="22rem" /><PhotoEdit id={id} title={c.title} custom={!!c.photo} /><p className="s">가로로 긴 사진이 잘 어울려요. 나오는 분께는 미리 동의를 받아 주세요.</p></section>
        <section className="card"><h2>{dateText(x)}({x.day}) 명단</h2>
          <h3>신청 {on.length} / {c.capacity}명</h3>{on.length ? rows(on) : <p>아직 신청하신 분이 없어요.</p>}
          {wait.length > 0 && <><h3>대기 {wait.length}명</h3>{rows(wait)}</>}
          <p className="s">직접 신청하신 분은 본인만 취소할 수 있어요.</p>
          <Link href={`/admin/classes/${id}/stop`} className="btn">이날 수업 취소하기</Link>
        </section></div>
      </div>
    </>
  );
}
