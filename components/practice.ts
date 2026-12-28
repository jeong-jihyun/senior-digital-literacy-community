"use client";
import { useSyncExternalStore } from "react";
import { readProgress, type Progress } from "@/lib/practice";

const KEY = "baeum.practice";
const EMPTY = readProgress(null);
let cache: Record<string, Progress> | null = null;
const subs = new Set<() => void>();
function read() {
  if (!cache) { try { cache = readProgress(localStorage.getItem(KEY)); } catch { cache = EMPTY; } }
  return cache;
}
export function saveProgress(id: string, p: Partial<Progress>) {
  const now = read();
  cache = { ...now, [id]: { ...now[id], ...p } };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* 저장이 막혀도 이번 연습은 이어진다 */ }
  subs.forEach((f) => f());
}
export const useProgress = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, read, () => EMPTY);
