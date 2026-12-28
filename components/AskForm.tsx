"use client";
import { useActionState, useState } from "react";
import { askAction } from "@/app/actions";
import { BODY_MAX, TITLE_MAX } from "@/lib/text";
import Submit from "./Submit";

export default function AskForm() {
  const [state, act] = useActionState(askAction, { error: "" });
  const [t, setT] = useState(""), [b, setB] = useState("");
  return (
    <form action={act} className="card narrow">
      <label className="field">무엇이 궁금하세요?<input name="title" value={t} onChange={(e) => setT(e.target.value)} maxLength={TITLE_MAX} required autoComplete="off" /></label>
      <label className="field">조금 더 알려 주세요<textarea name="body" value={b} onChange={(e) => setB(e.target.value)} maxLength={BODY_MAX} required rows={5} /></label>
      {state.error && <p className="err" role="alert">{state.error}</p>}
      <Submit>질문 올리기</Submit>
    </form>
  );
}
