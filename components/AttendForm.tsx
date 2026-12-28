"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { attendAction } from "@/app/(ops)/admin/actions";

export default function AttendForm({ classId, date, people }: { classId: string; date: string; people: { id: string; name: string; present: boolean | null }[] }) {
  const [marks, setMarks] = useState<Record<string, boolean>>({}), [msg, setMsg] = useState(""), [busy, start] = useTransition(), r = useRouter();
  const n = Object.keys(marks).length;
  const save = () => start(async () => {
    try {
      const k = await attendAction(classId, date, marks);
      if (k === n) { setMarks({}); setMsg(`${k}명의 출석을 저장했어요.`); } else setMsg("명단이 바뀌었어요. 다시 확인해 주세요.");
      r.refresh();
    } catch { setMsg("저장하지 못했어요. 잠시 뒤에 다시 눌러 주세요."); }
  });
  return (
    <>
      <div className="li">{people.map((p) => { const v = marks[p.id] ?? p.present; return (
        <div key={p.id} className="row b wrap"><b>{p.name}</b><div className="seg" role="group" aria-label={`${p.name} 출석`}>{([[true, "왔어요"], [false, "못 왔어요"]] as const).map(([b, t]) => <button key={t} type="button" aria-pressed={v === b} disabled={busy} onClick={() => { setMsg(""); setMarks((m) => { const { [p.id]: _, ...rest } = m; return b === p.present ? rest : { ...rest, [p.id]: b }; }); }}>{t}</button>)}</div></div>
      ); })}</div>
      {msg && <p className="note" role="status"><b>{msg}</b></p>}
      <button type="button" className="btn y" disabled={!n || busy} onClick={save}>{busy ? "저장하고 있어요…" : n ? `${n}명 저장하기` : people.every((p) => p.present !== null) ? "모두 저장했어요" : "출석을 눌러 주세요"}</button>
    </>
  );
}
