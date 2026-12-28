"use client";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

/** 휴대폰에서는 문서가 아니라 이 상자가 움직인다. 삼성 인터넷이 문서를 움직일 때 띄우는 '맨 위로' 단추가 아래 메뉴를 가리지 않게 하려는 것이다. */
export default function View({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), p = usePathname(), at = useRef(new Map<string, number>()), back = useRef(false), now = useRef(p);
  useEffect(() => {
    const f = () => { back.current = true; };
    window.addEventListener("popstate", f); return () => window.removeEventListener("popstate", f);
  }, []);
  // 새 화면은 맨 위에서, 뒤로 가기는 보던 자리에서 시작한다.
  useLayoutEffect(() => {
    if (now.current === p) return;
    now.current = p;
    const to = back.current ? at.current.get(p) ?? 0 : 0, end = Date.now() + 1200;
    back.current = false;
    let id = 0, stop = false;
    const go = () => { const b = box.current; if (!b || stop) return; b.scrollTop = to; if (Math.abs(b.scrollTop - to) > 2 && Date.now() < end) id = requestAnimationFrame(go); };
    const halt = () => { stop = true; };
    go(); id = requestAnimationFrame(go);
    window.addEventListener("pointerdown", halt, { once: true });
    return () => { stop = true; cancelAnimationFrame(id); window.removeEventListener("pointerdown", halt); };
  }, [p]);
  return <div className="view" ref={box} onScroll={(e) => { if (e.target === e.currentTarget && now.current === location.pathname) at.current.set(now.current, e.currentTarget.scrollTop); }}>{children}</div>;
}
