"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
/** 기다리는 것이 있는 동안 화면을 새로 읽는다. */
export default function Refresh({ every }: { every: number }) {
  const r = useRouter();
  useEffect(() => { const t = setInterval(() => { if (!document.hidden) r.refresh(); }, every); return () => clearInterval(t); }, [every, r]);
  return null;
}
