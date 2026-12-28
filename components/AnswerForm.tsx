"use client";
import { useActionState, useState } from "react";
import { answerAction } from "@/app/(ops)/admin/actions";
import { BODY_MAX } from "@/lib/text";
import Submit from "./Submit";
export default function AnswerForm({ id, by }: { id: string; by: string }) {
  const [s, act] = useActionState(answerAction, { error: "" }), [b, setB] = useState("");
  return (
    <form action={act} className="card"><input type="hidden" name="id" value={id} />
      <label className="field">답변<textarea name="body" value={b} onChange={(e) => setB(e.target.value)} maxLength={BODY_MAX} required rows={5} /><small>‘{by}’ 이름으로 누구나 볼 수 있어요.</small></label>
      {s.error && <p className="err" role="alert">{s.error}</p>}<Submit>답변 올리기</Submit></form>
  );
}
