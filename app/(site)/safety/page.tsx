import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import SafetyQuiz from "@/components/SafetyQuiz";
export const metadata: Metadata = { title: "사기 문자 구별 연습" };
export default function Safety() {
  return (
    <>
      <Link href="/learn" className="back"><Icon name="back" size={24} />배움 자료</Link>
      <div><h1 data-read>사기 문자 구별 연습</h1><p className="s" data-read>지어낸 예시예요. 틀려도 괜찮아요.</p></div>
      <div className="side">
        <SafetyQuiz />
        <section className="card"><h2 data-read>이미 당했다면</h2>
          <ol className="ol"><li><b aria-hidden="true">1</b><span data-read><strong>112</strong>에 바로 신고해요. 돈이 나가지 못하게 막는 일도 도와줘요.</span></li><li><b aria-hidden="true">2</b><span data-read>나쁜 앱이 걱정되면 다른 사람 전화로 걸어요.</span></li><li><b aria-hidden="true">3</b><span data-read>휴대폰 해킹 상담은 <strong>118</strong>이에요.</span></li></ol>
          <Link href="/learn/hurt" className="btn">자세히 보기</Link>
        </section>
      </div>
    </>
  );
}
