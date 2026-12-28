"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";

/** 파일을 조각으로 나누어 차례로 보낸다. 끊기면 같은 조각을 몇 번 더 보낸다. */
export default function VideoUpload({ part, max, titleMax }: { part: number; max: number; titleMax: number }) {
  const [file, setFile] = useState<File | null>(null), [title, setTitle] = useState(""), [ok, setOk] = useState(false), [p, setP] = useState<number | null>(null);
  const [err, setErr] = useState(""), [done, setDone] = useState(""), pick = useRef<HTMLInputElement>(null), stop = useRef<AbortController | null>(null), r = useRouter();
  const busy = p !== null, mb = (n: number) => `${Math.max(1, Math.round(n / 1e6))}MB`;
  useEffect(() => {
    if (!busy) return;
    const f = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", f); return () => window.removeEventListener("beforeunload", f);
  }, [busy]);
  function choose(f?: File) {
    setErr(""); setDone("");
    if (!f) return;
    if (f.size > max) { setErr(`파일이 ${mb(f.size)}예요. ${mb(max)}까지 올릴 수 있어요. 짧게 나누어 올려 주세요.`); return; }
    if (!f.size) { setErr("빈 파일이에요. 다른 파일을 골라 주세요."); return; }
    setFile(f); if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").normalize("NFC").replace(/_/g, " ").slice(0, titleMax));
  }
  async function send(url: string, body: BodyInit, type: string, signal: AbortSignal) {
    for (let n = 1; ; n++) {
      try {
        const x = await fetch(url, { method: "POST", body, headers: { "content-type": type }, signal }), j = await x.json().catch(() => ({}));
        if (x.ok) return j;
        if (x.status < 500 || n >= 4) throw Object.assign(new Error(j.error || "올리지 못했어요. 잠시 뒤에 다시 해 주세요."), { final: true });
      } catch (e) { if (signal.aborted || (e as { final?: boolean }).final || n >= 4) throw e; }
      await new Promise((f) => setTimeout(f, n * 2000));
    }
  }
  async function start(e: React.FormEvent) {
    e.preventDefault();
    if (!file || busy) return;
    const c = new AbortController(); stop.current = c; setErr(""); setDone(""); setP(0);
    try {
      const parts: string[] = [];
      for (let i = 0; i < file.size; i += part) { parts.push((await send("/api/videos/part", file.slice(i, i + part), "application/octet-stream", c.signal)).sha); setP(Math.min(99, Math.round(((i + part) / file.size) * 99))); }
      await send("/api/videos", JSON.stringify({ title, size: file.size, parts }), "application/json", c.signal);
      setDone(`‘${title.trim()}’을(를) 올렸어요. 휴대폰에 맞는 크기로 바꾸는 중이에요. 이 화면을 닫아도 돼요.`);
      setFile(null); setTitle(""); setOk(false); if (pick.current) pick.current.value = "";
      r.refresh();
    } catch (x) { setErr(c.signal.aborted ? "올리기를 멈췄어요." : (x as { final?: boolean }).final ? (x as Error).message : "인터넷이 끊겨 올리지 못했어요. 다시 눌러 주세요."); }
    setP(null);
  }
  return (
    <form className="card" onSubmit={start}><h2>동영상 등록하기</h2>
      <input ref={pick} type="file" accept="video/*,.mkv" hidden aria-label="동영상 파일" onChange={(e) => choose(e.target.files?.[0])} />
      <button type="button" className={file ? "btn" : "btn y"} disabled={busy} onClick={() => pick.current?.click()}><Icon name="play" size={24} />{file ? "다른 파일 고르기" : "동영상 고르기"}</button>
      {file && <>
        <p><b>{file.name}</b><br /><span className="s">{mb(file.size)}</span></p>
        <label className="field">제목<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={titleMax} required disabled={busy} autoComplete="off" /></label>
        <label className="ck"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} required disabled={busy} /><span>누구나 볼 수 있는 것을 알고 있고, 나오는 분께 동의를 받았어요.</span></label>
        {busy ? <><div className="bar" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} aria-label="올리는 중"><i style={{ width: `${p}%` }} /></div><p role="status"><b>{p}% 올렸어요.</b> 끝날 때까지 이 화면을 닫지 마세요.</p><button type="button" className="btn" onClick={() => stop.current?.abort()}>멈추기</button></>
          : <button className="btn y">등록하기</button>}
      </>}
      {done && <p className="note" role="status"><b>{done}</b></p>}
      {err && <p className="err" role="alert">{err}</p>}
      <p className="s">한 파일에 {mb(max)}까지예요. 3분 안팎의 짧은 동영상이 보기 좋아요. 와이파이에서 올려 주세요.</p>
    </form>
  );
}
