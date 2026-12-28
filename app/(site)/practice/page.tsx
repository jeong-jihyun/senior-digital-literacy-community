import type { Metadata } from "next";
import Link from "next/link";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import PracticeList from "@/components/PracticeList";
import { PRACTICE_GROUPS } from "@/lib/practice";
export const metadata: Metadata = { title: "눌러 보며 연습하기" };
export default function Practices() {
  return (
    <>
      <Link href="/learn" className="back"><Icon name="back" size={24} />배움 자료</Link>
      <Head title="눌러 보며 연습하기" sub="가짜 화면이라 잘못 눌러도 괜찮아요. 돈도 나가지 않아요." />
      {PRACTICE_GROUPS.map((g) => <section key={g} className="sec"><h2 data-read>{g}</h2><PracticeList group={g} /></section>)}
    </>
  );
}
