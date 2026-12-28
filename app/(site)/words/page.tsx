import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import WordList from "@/components/WordList";
export const metadata: Metadata = { title: "쉬운 용어 풀이" };
export default function Words() {
  return (
    <>
      <Link href="/learn" className="back"><Icon name="back" size={24} />배움 자료</Link>
      <div><h1>쉬운 용어 풀이</h1><p className="s">어려운 말을 쉬운 말로 풀었어요. ‘듣기’를 누르면 읽어 드려요.</p></div>
      <WordList />
    </>
  );
}
