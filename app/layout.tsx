import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import Nav from "@/components/Nav";
import Icon from "@/components/Icon";

export const metadata: Metadata = {
  title: { default: "배움마당", template: "%s | 배움마당" },
  description: "생활에 필요한 스마트폰과 키오스크를 천천히, 함께 배우는 곳",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

// 저장해 둔 글자 크기를 화면이 그려지기 전에 적용한다.
const boot = `try{var v=JSON.parse(localStorage.getItem("baeum.settings")||"{}"),e=document.documentElement;if([1,1.15,1.3,1.5].indexOf(v.fs)>0)e.style.setProperty("--fs",v.fs);if(v.hc===true)e.classList.add("hc")}catch(_){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <a className="skip" href="#main">본문으로 바로 가기</a>
        <div id="app">
          <header className="top">
            <Link href="/" className="logo">
              <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><rect width="38" height="38" rx="12" fill="#FFA114" /><path d="M19 13c-3-3-7-3-11-3v16c4 0 8 0 11 3 3-3 7-3 11-3V10c-4 0-8 0-11 3z" fill="#fff" /><path d="M19 13c3-3 7-3 11-3v16c-4 0-8 0-11 3z" fill="#FFF3C9" /></svg>
              배움마당
            </Link>
            <Link href="/my" className="btn sm"><Icon name="text" size={24} />글자 크기</Link>
          </header>
          <Nav />
          <main id="main" tabIndex={-1}>{children}</main>
        </div>
      </body>
    </html>
  );
}
