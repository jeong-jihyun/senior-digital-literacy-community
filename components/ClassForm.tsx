"use client";
import { useActionState } from "react";
import { saveClassAction } from "@/app/(ops)/admin/actions";
import { CATS, DAYS, LEVELS } from "@/lib/classes";
import Submit from "./Submit";

export default function ClassForm({ id, v: first }: { id: string; v: Record<string, string> }) {
  const [{ error, v, n }, act] = useActionState(saveClassAction, { error: "", v: first, n: 0 });
  const pick = (name: string, label: string, list: readonly string[], end = "") => <label className="field">{label}<select name={name} defaultValue={v[name]}>{list.map((x) => <option key={x} value={x}>{x}{end}</option>)}</select></label>;
  return (
    <form action={act} key={n} className="card">
      <input type="hidden" name="id" value={id} />
      <label className="field">수업 이름<input name="title" defaultValue={v.title} maxLength={30} required autoComplete="off" /></label>
      <label className="field">한 줄 소개<input name="summary" defaultValue={v.summary} maxLength={100} required autoComplete="off" /></label>
      <div className="g2">{pick("cat", "분야", CATS)}{pick("level", "수준", LEVELS)}{pick("day", "요일", DAYS, "요일")}
        <label className="field">시작 시간<input type="time" name="time" defaultValue={v.time} required /></label>
        <label className="field">길이(분)<input type="number" name="minutes" defaultValue={v.minutes} min={10} max={300} required /></label>
        <label className="field">정원(명)<input type="number" name="capacity" defaultValue={v.capacity} min={1} max={100} required /></label></div>
      <label className="field">장소<input name="place" defaultValue={v.place} maxLength={40} autoComplete="off" /><small>비워 두면 ‘아직 정하지 않았어요’로 보여요. 전화번호는 넣을 수 없어요.</small></label>
      <label className="field">배우는 내용<textarea name="goals" defaultValue={v.goals} rows={4} required /><small>한 줄에 하나씩, 다섯 줄까지 적어 주세요.</small></label>
      <label className="ck"><input type="checkbox" name="active" defaultChecked={v.active === "on"} />신청 받기</label>
      <label className="ck"><input type="checkbox" name="sample" defaultChecked={v.sample === "on"} />예시 수업으로 표시하기</label>
      {error && <p className="err" role="alert">{error}</p>}
      <Submit>저장하기</Submit>
    </form>
  );
}
