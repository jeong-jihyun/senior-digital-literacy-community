import type { Metadata } from "next";
import Link from "next/link";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
export const metadata: Metadata = { title: "개인정보 안내" };
export default function Privacy() {
  return (
    <>
      <Link href="/my" className="back"><Icon name="back" size={24} />마이</Link>
      <Head title="개인정보 안내" sub="시범으로 운영하는 동안의 안내예요." />
      <section className="card narrow"><h2 data-read>무엇을 저장하나요?</h2><p data-read>로그인한 회사가 알려 준 회원 번호와 별명, 신청할 때 적으신 이름, 수업 신청 기록, 남기신 질문과 신고 기록을 저장해요. 전화번호와 주소는 받지 않아요.</p></section>
      <section className="card narrow"><h2 data-read>어디에 쓰나요?</h2><p data-read>로그인을 알아보고, 수업 자리를 정하고, 누가 오시는지 확인하는 데 써요. 질문을 남기면 누구나 볼 수 있고, 이름은 ‘김*자’처럼 가려서 보여요. 강사와 운영자는 수업 명단의 이름을 볼 수 있고 출석을 적어요. 출석은 안부를 여쭐 때만 참고해요. 모임 명단으로 등록하신 분은 이름만 저장해요.</p></section>
      <section className="card narrow"><h2 data-read>언제 지우나요?</h2><p data-read>마이 화면에서 탈퇴하면 이름, 신청 기록, 남기신 질문을 바로 지워요. 로그인은 90일이 지나면 저절로 풀려요.</p></section>
      <section className="card narrow"><h2 data-read>기기에만 저장하는 것</h2><p data-read>글자 크기와 읽어 주기 설정, 연습한 기록은 쓰시는 휴대폰이나 컴퓨터에만 저장돼요.</p></section>
    </>
  );
}
