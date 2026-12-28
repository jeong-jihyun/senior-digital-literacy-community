import type { Metadata } from "next";
import Link from "next/link";
import { leaveAction, logoutAction } from "@/app/actions";
import Head from "@/components/Head";
import { ROLE, roleOf } from "@/components/Who";
import SettingsForm from "@/components/SettingsForm";
import Submit from "@/components/Submit";
import { staffCode } from "@/lib/admin";
import { PROVIDERS } from "@/lib/oauth";
import { currentUser, loginReady } from "@/lib/session";
export const metadata: Metadata = { title: "마이" };

export default async function My({ searchParams }: { searchParams: Promise<{ leave?: string; m?: string }> }) {
  const q = await searchParams, u = await currentUser().catch(() => null);
  return (
    <>
      <Head title="마이" sub={u?.name ? `${u.name} 님, 반갑습니다.` : "보기 편하게 바꿔 보세요."} />
      {q.m === "left" && <p className="note narrow" role="status"><b>탈퇴했어요. 이름, 신청 기록, 질문을 모두 지웠어요.</b></p>}
      {u && u.role !== "admin" && q.leave && <section className="card narrow" role="alert"><h2>정말 탈퇴할까요?</h2><p>이름, 신청 기록, 남긴 질문을 모두 지우고 되돌릴 수 없어요. 신청한 자리는 다음 분께 넘어가요.</p><Link href="/my" className="btn y">아니요, 계속 쓸게요</Link><form action={leaveAction}><input type="hidden" name="sure" value="yes" /><Submit className="btn d">네, 탈퇴할게요</Submit></form></section>}
      <SettingsForm />
      <section className="card narrow"><h2 data-read>내 계정</h2>
        {u ? <><p data-read>{PROVIDERS[u.provider]?.label} 계정으로 로그인했고, <b>{ROLE[roleOf(u)]}</b>예요.</p><p className="s" data-read>{u.role === "admin" ? "운영자는 수업, 반 배정, 출석, 안내문, 질문, 강사를 관리해요. 학습자처럼 신청해 볼 수도 있어요." : u.role === "teacher" ? "강사는 출석을 적고 질문에 답변해요. 학습자처럼 신청할 수도 있어요." : "학습자는 수업을 신청하고 질문을 남겨요."} 다른 회사 계정으로 로그인하면 다른 사람으로 보여요.</p>{u.role && <Link href="/admin" prefetch={false} className="btn y">{u.role === "admin" ? "운영자 화면 열기" : "강사 화면 열기"}</Link>}<Link href="/learning" className="btn">신청한 수업 보기</Link><form action={logoutAction}><Submit className="btn">로그아웃</Submit></form>{u.role === "admin" ? <p className="s">운영자 계정은 탈퇴할 수 없어요.</p> : <p className="s">내 확인 번호: <b>{staffCode(u.id)}</b><br />강사로 등록할 때만 운영자에게 알려 주세요.</p>}{u.role !== "admin" && !q.leave && <Link href="/my?leave=1" className="back">탈퇴하기</Link>}</>
          : loginReady() ? <><p data-read>수업을 신청할 때만 필요해요.</p><Link href="/login?next=/my" className="btn y">로그인하기</Link></>
          : <p data-read>로그인을 준비하고 있어요. 둘러보기에는 필요하지 않아요.</p>}
        <Link href="/privacy" className="back">개인정보 안내</Link>
      </section>
    </>
  );
}
