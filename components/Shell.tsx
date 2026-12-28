import type { ReactNode } from "react";
import Link from "next/link";
import Icon from "./Icon";
import Nav, { type Item } from "./Nav";

/** 위쪽 줄, 메뉴, 본문으로 된 공통 틀 */
export default function Shell({ children, name = "배움마당", home = "/", items, right, ops }: { children: ReactNode; name?: string; home?: string; items?: Item[]; right?: ReactNode; ops?: boolean }) {
  return (
    <div id="app" className={ops ? "ops" : undefined}>
      <header className="top">
        <Link href={home} className="logo">
          <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><rect width="38" height="38" rx="12" fill="#FFA114" /><path d="M19 13c-3-3-7-3-11-3v16c4 0 8 0 11 3 3-3 7-3 11-3V10c-4 0-8 0-11 3z" fill="#fff" /><path d="M19 13c3-3 7-3 11-3v16c-4 0-8 0-11 3z" fill="#FFF3C9" /></svg>
          {name}
        </Link>
        {right ?? <Link href="/my" className="btn sm"><Icon name="text" size={24} />글자 크기</Link>}
      </header>
      <Nav items={items} />
      <main id="main" tabIndex={-1}>{children}</main>
    </div>
  );
}
