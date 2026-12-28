import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Hits from "@/components/Hits";
import StopForm from "@/components/StopForm";
import { getClass, offDays } from "@/lib/admin";
import { dateText, nextDate, timeText } from "@/lib/date";
import { willCancel } from "@/lib/off";
import { requireStaff } from "@/lib/session";
export const metadata: Metadata = { title: "수업 취소" };
export default async function Stop({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff(true);
  const { id } = await params, c = await getClass(id);
  if (!c) notFound();
  const x = nextDate(c, undefined, await offDays()), hits = await willCancel([x.key], id);
  return (
    <>
      <h1>이 수업을 취소할까요?</h1>
      <section className="card narrow">
        <div><h2>{c.title}</h2><p>{dateText(x)} {x.day}요일 {timeText(c.time)}</p></div>
        {hits.length ? <><p className="note"><b>신청이 모두 취소되고 되돌릴 수 없어요.</b> 앱으로 신청하신 분께는 ‘내 배움’과 홈에 알려 드려요.</p><Hits list={hits} /></> : <p>아직 신청하신 분이 없어요.</p>}
        <p className="s">이날 하루만 쉬고, 다음 주 수업은 그대로 열려요.</p>
        <StopForm id={id} date={x.key} />
        <Link href={`/admin/classes/${id}`} className="btn">아니요</Link>
      </section>
    </>
  );
}
