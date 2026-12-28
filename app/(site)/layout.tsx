import type { ReactNode } from "react";
import Shell from "@/components/Shell";
import Who from "@/components/Who";
import { currentUser } from "@/lib/session";
export default async function SiteLayout({ children }: { children: ReactNode }) {
  // 데이터베이스가 안 되면 역할을 모르므로 아무 말도 하지 않는다.
  const u = await currentUser().catch(() => undefined);
  return <Shell who={u === undefined ? null : <Who u={u} />}>{children}</Shell>;
}
