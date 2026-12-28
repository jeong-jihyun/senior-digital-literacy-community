import type { Metadata } from "next";
import AssignTool from "@/components/AssignTool";
import { requireStaff } from "@/lib/session";
export const metadata: Metadata = { title: "반 배정" };
export default async function Assign() {
  await requireStaff(true);
  return <><div><h1>반 배정</h1><p className="s">명단을 올리면 요일, 주제, 수준에 맞춰 다음 수업에 나눠 드려요.</p></div><AssignTool /></>;
}
