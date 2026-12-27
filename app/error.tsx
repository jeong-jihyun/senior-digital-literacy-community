"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="card narrow" role="alert"><h1>화면을 열지 못했어요</h1><p>잠시 뒤에 다시 눌러 주세요. 신청한 내용은 그대로 있어요.</p><button type="button" className="btn y" onClick={reset}>다시 열기</button></section>;
}
