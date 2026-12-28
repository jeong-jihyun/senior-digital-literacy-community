/** 이름 가운데를 가린다. 김순자 → 김*자 */
export function maskName(name: string) {
  const c = [...name.trim()];
  if (!c.length) return "학습자";
  if (c.length === 1) return `${c[0]}*`;
  if (c.length === 2) return `${c[0]}*`;
  return c[0] + "*".repeat(Math.min(c.length - 2, 3)) + c[c.length - 1];
}

const PRIVATE = [
  /(?:\+?82[\s.\-)]*|0)1[016-9][\s.\-)]*\d{3,4}[\s.\-]*\d{4}/, // 휴대폰
  /(?:^|\D)0(?:2|[3-6]\d|70|50\d)[\s.\-)]+\d{3,4}[\s.\-]+\d{4}/, // 집·회사 전화
  /\d{6}[\s\-]*[1-8]\d{6}/, // 주민등록번호
  /(?:\d{4}[\s\-]?){3}\d{4}/, // 카드
  /\d{10,}/,
  /공\s*일\s*공/,
  /(?:비밀번호|비번|암호|인증\s*번호)\D{0,8}\d{4,}/,
  /[\w.+\-]+@[\w\-]+\.[\w.]+/, // 이메일
];
/** 남에게 보이면 안 되는 번호나 연락처처럼 보이는 글이 있는지 */
export function hasPrivate(text: string) {
  const t = text.normalize("NFKC");
  if (PRIVATE.some((r) => r.test(t))) return true;
  // 계좌번호: 붙임표로 이어진 숫자가 모두 10자리 이상
  return (t.match(/\d+(?:-\d+){1,4}/g) ?? []).some((s) => s.replace(/\D/g, "").length >= 10);
}

export function cleanText(v: unknown, max: number) {
  if (typeof v !== "string") return null;
  const s = v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/\n{3,}/g, "\n\n").trim();
  return s && [...s].length <= max ? s : null;
}
export const TITLE_MAX = 60, BODY_MAX = 1000, DAILY_MAX = 5;
