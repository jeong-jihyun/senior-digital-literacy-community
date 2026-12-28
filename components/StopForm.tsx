"use client";
import { useActionState, useState } from "react";
import { stopAction } from "@/app/(ops)/admin/actions";
import Submit from "./Submit";
export default function StopForm({ id, date }: { id: string; date: string }) {
  const [s, act] = useActionState(stopAction, { error: "" }), [n, setN] = useState("");
  return (
    <form action={act} className="sec"><input type="hidden" name="id" value={id} /><input type="hidden" name="date" value={date} />
      <label className="field">까닭<input name="note" value={n} onChange={(e) => setN(e.target.value)} maxLength={40} placeholder="예: 강사 사정" autoComplete="off" /><small>신청하신 분께 보여요. 비워 두어도 돼요.</small></label>
      {s.error && <p className="err" role="alert">{s.error}</p>}<Submit className="btn d">네, 이날 수업을 취소할게요</Submit></form>
  );
}
