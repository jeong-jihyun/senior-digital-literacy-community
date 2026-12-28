"use client";
import { useSyncExternalStore } from "react";
import { readLearned } from "@/lib/guides";

// '해 봤어요' 기록은 이 기기에만 남긴다.
const KEY = "baeum.guides", EMPTY: string[] = [];
let cache: string[] | null = null;
const subs = new Set<() => void>();
function read() {
  if (!cache) { try { cache = readLearned(localStorage.getItem(KEY)); } catch { cache = EMPTY; } }
  return cache;
}
export function setLearned(id: string, on: boolean) {
  cache = on ? [...new Set([...read(), id])] : read().filter((x) => x !== id);
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* 저장이 막혀도 이번 화면에는 보인다 */ }
  subs.forEach((f) => f());
}
export const useLearned = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, read, () => EMPTY);
