import type { Metadata } from "next";
import type { ReactNode } from "react";
import type { Item } from "@/components/Nav";
import Shell from "@/components/Shell";
import Who from "@/components/Who";
import { requireStaff } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "운영", template: "%s | 배움마당 운영" }, robots: { index: false } };
const TEACHER: Item[] = [["/admin", "오늘", "home"], ["/admin/attend", "출석", "check"], ["/admin/questions", "질문", "talk"]];
const ADMIN: Item[] = [TEACHER[0], ["/admin/classes", "수업", "cal"], ["/admin/assign", "반 배정", "list"], TEACHER[1], ["/admin/notice", "안내문", "print"], TEACHER[2], ["/admin/videos", "동영상", "play"], ["/admin/people", "강사", "user"]];

// 메뉴를 고르기 위한 확인이다. 화면과 저장 처리도 저마다 requireStaff를 부른다.
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const u = await requireStaff();
  return <Shell ops home="/admin" name={u.role === "admin" ? "배움마당 운영" : "배움마당 강사"} items={u.role === "admin" ? ADMIN : TEACHER} who={<Who u={u} ops />}>{children}</Shell>;
}
