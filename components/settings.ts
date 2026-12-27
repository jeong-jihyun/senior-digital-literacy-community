"use client";
import { useSyncExternalStore } from "react";

export type Settings = { fs: number; hc: boolean; snd: boolean; rate: number };
export const DEFAULTS: Settings = { fs: 1, hc: false, snd: true, rate: 0.85 };
export const SIZES: [number, string][] = [[1, "기본"], [1.15, "크게"], [1.3, "더 크게"], [1.5, "가장 크게"]];
const KEY = "baeum.settings";
let cache: Settings | null = null;
const subs = new Set<() => void>();

function read(): Settings {
  if (cache) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "{}");
    cache = {
      fs: SIZES.some(([s]) => s === v.fs) ? v.fs : DEFAULTS.fs,
      hc: v.hc === true, snd: v.snd !== false, rate: v.rate === 1 ? 1 : DEFAULTS.rate,
    };
  } catch { cache = DEFAULTS; }
  return cache;
}
function apply(s: Settings) {
  document.documentElement.style.setProperty("--fs", String(s.fs));
  document.documentElement.classList.toggle("hc", s.hc);
}
export function save(patch: Partial<Settings>) {
  cache = { ...read(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* 저장이 막힌 브라우저에서도 이번 화면에는 적용한다 */ }
  apply(cache);
  subs.forEach((f) => f());
}
export function useSettings() {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, read, () => DEFAULTS);
}
