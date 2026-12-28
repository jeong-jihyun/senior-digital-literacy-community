import Link from "next/link";
import { PROVIDERS } from "@/lib/oauth";
import type { User } from "@/lib/session";
import Icon from "./Icon";

export const ROLE = { admin: "운영자", teacher: "강사", learner: "학습자" } as const;
export const roleOf = (u: User) => u.role ?? "learner";

/** 모든 화면 맨 위에서 지금 내가 누구이고 어느 화면을 보는지 알려 준다. */
export default function Who({ u, ops }: { u: User | null; ops?: boolean }) {
  const r = u && roleOf(u);
  return (
    <div className={ops ? `who ${r}` : "who"} role="note" aria-label="지금 내 역할">
      {!u || !r ? <span>아직 로그인하지 않았어요. 둘러보는 중이에요.</span> : <>
        <span className="me"><b className={`role ${r}`}>{ROLE[r]}</b><span>{u.name} 님 · {PROVIDERS[u.provider]?.label ?? u.provider} 계정</span></span>
        {r !== "learner" && <span className="where"><span>지금은 {ops ? `${ROLE[r]} 화면` : "학습자 화면"}이에요</span>
          <Link href={ops ? "/" : "/admin"} prefetch={false} className="btn sm">{ops ? "학습자 화면으로" : `${ROLE[r]} 화면으로`}<Icon name="next" size={20} /></Link></span>}
      </>}
    </div>
  );
}
