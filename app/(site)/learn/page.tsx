import type { Metadata } from "next";
import CourseList from "@/components/CourseList";
import Head from "@/components/Head";
import MoreLinks from "@/components/MoreLinks";
export const metadata: Metadata = { title: "배움 자료" };
export default function Learn() {
  return (
    <>
      <Head title="배움 자료" sub="로그인하지 않고 모두 볼 수 있어요. 하루에 하나씩 해 보세요." />
      <section className="sec"><h2 data-read>무엇을 배워 볼까요?</h2><CourseList /></section>
      <section className="sec"><h2 data-read>직접 해 보기</h2><MoreLinks /></section>
    </>
  );
}
