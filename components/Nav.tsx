"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { PracticeIcon } from "@/lib/practice";
import Icon from "./Icon";

export type Item = [string, string, PracticeIcon];
const ITEMS: Item[] = [["/", "홈", "home"], ["/classes", "수업", "search"], ["/learning", "내 배움", "book"], ["/community", "함께", "talk"], ["/my", "마이", "user"]];

export default function Nav({ items = ITEMS }: { items?: Item[] }) {
  const p = usePathname(), nav = useRef<HTMLElement>(null);
  // 메뉴가 옆으로 길 때 지금 화면의 메뉴가 보이게 한다.
  useEffect(() => {
    const n = nav.current, a = n?.querySelector<HTMLElement>("[aria-current]");
    if (n && a && n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2;
  }, [p]);
  return (
    <nav aria-label="주요 메뉴" ref={nav}>
      {items.map(([href, t, i]) => (
        <Link key={href} href={href} aria-current={(href === "/" || href === "/admin" ? p === href : p.startsWith(href) || (href === "/learning" && (["/learn/", "/practice", "/videos", "/course", "/safety", "/words"].some((x) => p.startsWith(x)) || p === "/learn"))) ? "page" : undefined}><Icon name={i} size={26} />{t}</Link>
      ))}
    </nav>
  );
}
