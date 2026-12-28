"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";

/** 긴 쪽을 1200으로 줄인다. 다시 그리면서 사진에 숨은 위치 정보도 빠진다. */
async function shrink(f: File): Promise<Blob> {
  const b = await createImageBitmap(f), k = Math.min(1, 1200 / Math.max(b.width, b.height)), c = document.createElement("canvas");
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(b, 0, 0, c.width, c.height); b.close();
  return new Promise((ok, no) => c.toBlob((o) => (o ? ok(o) : no(new Error("변환"))), "image/jpeg", 0.85));
}
export default function PhotoEdit({ id, title, custom }: { id: string; title: string; custom: boolean }) {
  const pick = useRef<HTMLInputElement>(null), r = useRouter(), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [err, setErr] = useState("");
  async function send(method: "POST" | "DELETE", body?: Blob) {
    const x = await fetch(`/api/class-photo/${id}`, { method, body, headers: body && { "content-type": "image/jpeg" } });
    if (!x.ok) throw Object.assign(new Error((await x.json().catch(() => ({}))).error || "잠시 뒤에 다시 해 주세요."), { told: true });
  }
  async function run(job: () => Promise<void>, done: string) {
    setBusy(true); setErr(""); setMsg("");
    try { await job(); setMsg(done); r.refresh(); } catch (e) { setErr((e as { told?: boolean }).told ? (e as Error).message : "인터넷이 끊겨 하지 못했어요. 다시 눌러 주세요."); }
    setBusy(false); if (pick.current) pick.current.value = "";
  }
  const choose = (f?: File) => f && run(async () => {
    const b = await shrink(f).catch(() => { throw Object.assign(new Error("이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요."), { told: true }); });
    await send("POST", b);
  }, "사진을 바꿨어요.");
  return (
    <div className="row wrap">
      <input ref={pick} type="file" accept="image/*" hidden aria-label={`${title} 사진 파일`} onChange={(e) => choose(e.target.files?.[0])} />
      <button type="button" className="btn sm" disabled={busy} aria-label={`${title} 사진 ${custom ? "바꾸기" : "넣기"}`} onClick={() => pick.current?.click()}><Icon name="photo" size={22} />{busy ? "넣는 중…" : custom ? "사진 바꾸기" : "사진 넣기"}</button>
      {custom && <button type="button" className="btn sm" disabled={busy} aria-label={`${title} 기본 사진으로`} onClick={() => run(() => send("DELETE"), "기본 사진으로 돌렸어요.")}>기본 사진으로</button>}
      {msg && <span role="status" className="s"><b>{msg}</b></span>}{err && <span role="alert" className="err">{err}</span>}
    </div>
  );
}
