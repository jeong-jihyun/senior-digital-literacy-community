"use client";
import Icon from "./Icon";
import { setLearned, useLearned } from "./learned";
export default function GuideDone({ id, plain }: { id: string; plain?: boolean }) {
  const on = useLearned().includes(id);
  return <button type="button" className={on || plain ? "btn" : "btn y"} aria-pressed={on} onClick={() => setLearned(id, !on)}><Icon name="check" size={24} />{on ? "해 봤어요 (누르면 표시를 지워요)" : "해 봤어요"}</button>;
}
