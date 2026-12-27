"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import { useSettings } from "./settings";

/** 화면에서 data-read가 붙은 글을 위에서부터 읽는다. text를 주면 그 글만 읽는다. */
export default function Speak({ text, label = "읽어 주기", always = false }: { text?: string; label?: string; always?: boolean }) {
  const s = useSettings();
  const path = usePathname();
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => () => { window.speechSynthesis?.cancel(); }, [path]);
  if (!s.snd && !always) return null;

  function toggle() {
    const sy = window.speechSynthesis;
    if (!sy) { setMsg("이 휴대폰에서는 읽어 주기를 쓸 수 없어요."); return; }
    sy.cancel();
    if (on) { setOn(false); return; }
    const parts = text ? [text] : [...document.querySelectorAll<HTMLElement>("main [data-read]")].map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean);
    if (!parts.length) return;
    setMsg(""); setOn(true);
    // 긴 글은 중간에 끊기는 브라우저가 있어 한 덩어리씩 읽는다.
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = "ko-KR"; u.rate = s.rate;
      const v = sy.getVoices().find((x) => x.lang.replace("_", "-").startsWith("ko"));
      if (v) u.voice = v;
      if (i === parts.length - 1) u.onend = () => setOn(false);
      u.onerror = (e) => { if (e.error !== "canceled" && e.error !== "interrupted") { setOn(false); setMsg("소리를 내지 못했어요. 휴대폰 소리를 확인해 주세요."); } };
      sy.speak(u);
    });
  }
  return (
    <span className="speak">
      <button type="button" className="btn sm" onClick={toggle}><Icon name={on ? "stop" : "sound"} size={24} />{on ? "그만 듣기" : label}</button>
      {msg && <span role="alert" className="err">{msg}</span>}
    </span>
  );
}
