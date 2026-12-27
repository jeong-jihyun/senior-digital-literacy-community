import type { Metadata } from "next";
import Link from "next/link";
import Head from "@/components/Head";
export const metadata: Metadata = { title: "함께 배우기" };
const FAQ = [
  ["글자가 작아서 잘 안 보여요.", "아래쪽이나 왼쪽 메뉴에서 ‘마이’를 누르세요. 글자 크기를 네 가지 중에서 고를 수 있어요."],
  ["글을 소리로 들을 수 있나요?", "네. 화면 위쪽의 ‘읽어 주기’를 누르세요. 다시 누르면 멈춰요."],
  ["둘러볼 때도 로그인해야 하나요?", "아니요. 둘러보기는 그냥 하시면 돼요. 수업을 신청할 때만 로그인해요."],
  ["어떤 수업을 골라야 할지 모르겠어요.", "‘기초’라고 적힌 수업부터 살펴보세요. 자세히 보기를 누르면 무엇을 배우는지 나와요."],
];
export default function Community() {
  return (
    <>
      <Head title="함께 배우기" sub="궁금한 것을 먼저 찾아보세요." />
      <section className="sec narrow"><h2 data-read>자주 묻는 질문</h2>
        {FAQ.map(([q, a]) => <details key={q} className="card"><summary data-read>{q}</summary><p data-read>{a}</p></details>)}
      </section>
      <section className="card narrow"><h2 data-read>질문 남기기</h2><p data-read>강사에게 직접 묻는 게시판은 준비하고 있어요.</p><Link href="/classes" className="btn">수업 둘러보기</Link></section>
    </>
  );
}
