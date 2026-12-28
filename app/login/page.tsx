import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Head from "@/components/Head";
import { enabledProviders, PROVIDERS, safeNext } from "@/lib/oauth";
import { currentUser, loginReady } from "@/lib/session";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "로그인" };
const MSG: Record<string, string> = { cancel: "로그인을 그만두셨어요. 다시 하시려면 아래에서 골라 주세요.", fail: "로그인하지 못했어요. 잠시 뒤에 다시 눌러 주세요." };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; e?: string }> }) {
  const q = await searchParams, next = safeNext(q.next);
  if (await currentUser()) redirect(next);
  return (
    <>
      <Head title="로그인" sub="평소에 쓰시던 계정으로 들어오세요." />
      <section className="card narrow">
        {q.e && MSG[q.e] && <p className="note" role="alert"><b>{MSG[q.e]}</b></p>}
        {loginReady() ? <>
          {enabledProviders().map((n) => <a key={n} className="btn" href={`/api/auth/${n}?next=${encodeURIComponent(next)}`}>{PROVIDERS[n].label}로 계속하기</a>)}
          <p className="s" data-read>비밀번호는 배움마당에 저장되지 않아요. 별명, 신청 기록, 남긴 질문만 저장해요.</p>
          <Link href="/privacy" className="back">개인정보를 어떻게 다루나요?</Link>
        </> : <p data-read>로그인을 준비하고 있어요. 수업은 로그인하지 않고 둘러볼 수 있어요.</p>}
        <Link href="/classes" className="btn">로그인하지 않고 둘러보기</Link>
      </section>
    </>
  );
}
