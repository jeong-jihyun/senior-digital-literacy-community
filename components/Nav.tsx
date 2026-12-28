"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconName } from "@/lib/classes";
import Icon from "./Icon";

const ITEMS: [string, string, IconName][] = [["/", "홈", "home"], ["/classes", "수업", "search"], ["/learning", "내 배움", "book"], ["/community", "함께", "talk"], ["/my", "마이", "user"]];

export default function Nav() {
  const p = usePathname();
  return (
    <nav aria-label="주요 메뉴">
      {ITEMS.map(([href, t, i]) => (
        <Link key={href} href={href} aria-current={(href === "/" ? p === "/" : p.startsWith(href) || (href === "/learning" && p.startsWith("/practice"))) ? "page" : undefined}><Icon name={i} size={26} />{t}</Link>
      ))}
    </nav>
  );
}
