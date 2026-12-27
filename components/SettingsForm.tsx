"use client";
import Speak from "./Speak";
import { SIZES, save, useSettings } from "./settings";

export default function SettingsForm() {
  const s = useSettings();
  return (
    <>
      <div className="g2">
        <section className="card"><h2 id="s1" data-read>글자 크기</h2>
          <div className="chips" role="group" aria-labelledby="s1">{SIZES.map(([v, t]) => <button key={v} type="button" aria-pressed={s.fs === v} onClick={() => save({ fs: v })}>{t}</button>)}</div>
          <p data-read>글자가 이 크기로 보여요.</p>
        </section>
        <section className="card">
          <div className="row b"><div><h2 className="h3" id="s2" data-read>뚜렷하게 보기</h2><p className="s">글자와 선을 더 진하게 해요.</p></div>
            <button type="button" className="sw" role="switch" aria-labelledby="s2" aria-checked={s.hc} onClick={() => save({ hc: !s.hc })} /></div>
          <div className="row b"><div><h2 className="h3" id="s3" data-read>읽어 주기</h2><p className="s">글을 소리로 듣는 단추를 보여 줘요.</p></div>
            <button type="button" className="sw" role="switch" aria-labelledby="s3" aria-checked={s.snd} onClick={() => save({ snd: !s.snd })} /></div>
        </section>
        {s.snd && <section className="card"><h2 id="s4" data-read>읽는 빠르기</h2>
          <div className="chips" role="group" aria-labelledby="s4">{([[0.85, "천천히"], [1, "보통"]] as const).map(([v, t]) => <button key={v} type="button" aria-pressed={s.rate === v} onClick={() => save({ rate: v })}>{t}</button>)}</div>
          <Speak text="안녕하세요. 배움마당입니다. 이 빠르기로 읽어 드려요." label="들어 보기" />
        </section>}
      </div>
      <p className="s">이 설정은 지금 쓰는 휴대폰이나 컴퓨터에만 저장돼요.</p>
    </>
  );
}
