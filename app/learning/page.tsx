import type { Metadata } from "next";
import Link from "next/link";
import Head from "@/components/Head";
export const metadata: Metadata = { title: "내 배움" };
export default function Learning() {
  return (
    <>
      <Head title="내 배움" sub="신청한 수업과 연습을 모아 볼 곳이에요." />
      <section className="card narrow"><h2 data-read>아직 준비하고 있어요</h2><p data-read>수업 신청이 열리면 신청한 수업을 여기서 볼 수 있어요.</p><Link href="/classes" className="btn y">수업 둘러보기</Link></section>
    </>
  );
}
