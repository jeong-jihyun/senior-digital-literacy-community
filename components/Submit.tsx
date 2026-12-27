"use client";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
/** 두 번 눌러도 한 번만 보낸다. */
export default function Submit({ children, className = "btn y" }: { children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending} aria-live="polite">{pending ? "처리하고 있어요…" : children}</button>;
}
