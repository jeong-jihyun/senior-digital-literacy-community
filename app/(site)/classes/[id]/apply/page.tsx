import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { applyAction } from "@/app/actions";
import ClassInfo from "@/components/ClassInfo";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import Submit from "@/components/Submit";
import { getBoard } from "@/lib/enroll";
import { currentUser, loginReady } from "@/lib/session";
export const metadata: Metadata = { title: "신청 확인" };
const MSG: Record<string, string> = { name: "이름을 적어 주세요. 20자까지 쓸 수 있고, 전화번호 같은 숫자는 적을 수 없어요.", started: "그사이 수업 날짜가 바뀌었어요. 아래 날짜를 다시 확인해 주세요." };

export default async function Apply({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ e?: string }> }) {
  const { id } = await params, { e } = await searchParams;
  if (!loginReady()) redirect(`/classes/${encodeURIComponent(id)}`);
  const u = await currentUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(`/classes/${id}/apply`)}`);
  const b = await getBoard(u.id), item = b.items.find((i) => i.c.id === id);
  if (!item) notFound();
  const { c, x, on, wait, mine } = item, full = on >= c.capacity;
  if (mine) redirect(`/learning/${mine.id}`);
  return (
    <>
      <Link href={`/classes/${c.id}`} className="back"><Icon name="back" size={24} />수업 안내</Link>
      <Head title={full ? "대기 신청할까요?" : "이 수업을 신청할까요?"} />
      <section className="card narrow">
        <h2 data-read>{c.title}</h2>
        <ClassInfo c={c} x={x} />
        {full && <p className="note" data-read><b>자리가 모두 찼어요.</b><br />지금 신청하면 {wait + 1}번째로 기다려요. 빈자리가 생기면 순서대로 신청이 되고, ‘내 배움’에서 볼 수 있어요.</p>}
        <form action={applyAction} className="sec">
          <input type="hidden" name="class" value={c.id} /><input type="hidden" name="date" value={x.key} /><input type="hidden" name="expect" value={full ? "wait" : "on"} />
          <label className="field">이름<input name="name" defaultValue={u.name} required maxLength={20} autoComplete="name" aria-describedby="nh" /></label>
          <p className="s" id="nh" data-read>수업에서 누가 오시는지 확인할 때만 써요. <Link href="/privacy" className="u">개인정보 안내</Link></p>
          {e && MSG[e] && <p className="err" role="alert">{MSG[e]}</p>}
          <Submit>{full ? "네, 기다릴게요" : "네, 신청할게요"}</Submit>
        </form>
        <Link href={`/classes/${c.id}`} className="btn">아니요</Link>
      </section>
    </>
  );
}
