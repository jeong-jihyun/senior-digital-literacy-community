import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AskForm from "@/components/AskForm";
import Head from "@/components/Head";
import Icon from "@/components/Icon";
import { currentUser, loginReady } from "@/lib/session";
import { maskName } from "@/lib/text";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "질문 남기기" };
export default async function Ask() {
  if (!loginReady()) redirect("/community");
  const u = await currentUser();
  if (!u) redirect("/login?next=/community/ask");
  return (
    <>
      <Link href="/community" className="back"><Icon name="back" size={24} />함께 배우기</Link>
      <Head title="질문 남기기" />
      <p className="note narrow" data-read><b>전화번호, 비밀번호, 인증번호, 계좌번호는 적지 마세요.</b><br />누구나 이 글을 볼 수 있어요. 이름은 ‘{maskName(u.name)}’로 보여요. 시범으로 운영하는 동안에는 답변이 늦을 수 있어요.</p>
      <AskForm />
    </>
  );
}
