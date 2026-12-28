import type { IconName } from "./classes.ts";

export type PracticeIcon = IconName | "bag" | "cup" | "card" | "phone" | "mail" | "bin" | "print" | "check" | "share" | "cal" | "list" | "play";
export type Option = { label: string; sub?: string; icon?: PracticeIcon; pic?: number; ok?: true };
export type Step = { say: string; head: string; layout: "apps" | "pics" | "list"; pic?: number; options: Option[] };
export type Practice = { id: string; classId: string; title: string; goal: string; icon: PracticeIcon; device: "phone" | "kiosk"; end: string; steps: Step[] };

export const PRACTICES: Practice[] = [
  { id: "photo", classId: "photo-send", title: "가족에게 사진 보내기", goal: "꽃 사진을 딸 지영에게 보내 봐요.", icon: "photo", device: "phone", end: "사진을 보내는 순서를 모두 해냈어요.", steps: [
    { say: "사진을 찾으려면 ‘사진’을 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "전화", icon: "phone" }, { label: "문자", icon: "mail" }, { label: "사진", icon: "album", ok: true }, { label: "카메라", icon: "photo" }] },
    { say: "보낼 사진을 고르세요. 꽃 사진을 누르세요.", head: "내 사진", layout: "pics", options: [{ label: "산", pic: 1 }, { label: "꽃", pic: 0, ok: true }, { label: "식사", pic: 2 }, { label: "바다", pic: 3 }] },
    { say: "사진 아래의 ‘공유’를 누르세요.", head: "꽃 사진", layout: "list", pic: 0, options: [{ label: "공유", sub: "다른 사람에게 보내기", icon: "share", ok: true }, { label: "삭제", sub: "사진 지우기", icon: "bin" }] },
    { say: "무엇으로 보낼지 고르세요. ‘메신저’를 누르세요.", head: "어떻게 보낼까요?", layout: "list", options: [{ label: "메신저", icon: "talk", ok: true }, { label: "문자", icon: "mail" }, { label: "인쇄", icon: "print" }] },
    { say: "받을 사람을 고르세요. ‘딸 지영’을 누르세요.", head: "누구에게 보낼까요?", layout: "list", options: [{ label: "아들 민수", icon: "user" }, { label: "딸 지영", icon: "user", ok: true }, { label: "동창 모임", sub: "12명", icon: "talk" }] },
    { say: "받는 사람이 맞으면 ‘보내기’를 누르세요.", head: "딸 지영에게 보내기", layout: "list", pic: 0, options: [{ label: "보내기", icon: "check", ok: true }, { label: "취소", icon: "back" }] },
  ] },
  { id: "kiosk", classId: "kiosk-order", title: "키오스크로 음료 주문하기", goal: "따뜻한 라떼 한 잔을 매장에서 마셔요.", icon: "kiosk", device: "kiosk", end: "주문을 끝까지 마치셨어요.", steps: [
    { say: "어디서 드실지 고르세요. ‘매장에서’를 누르세요.", head: "주문을 시작합니다", layout: "apps", options: [{ label: "매장에서", icon: "cup", ok: true }, { label: "포장", icon: "bag" }] },
    { say: "메뉴에서 ‘따뜻한 라떼’를 누르세요.", head: "음료", layout: "apps", options: [{ label: "아메리카노", sub: "3,000원", icon: "cup" }, { label: "따뜻한 라떼", sub: "4,000원", icon: "cup", ok: true }, { label: "차가운 라떼", sub: "4,000원", icon: "cup" }, { label: "유자차", sub: "4,500원", icon: "cup" }] },
    { say: "크기를 고르세요. ‘보통’을 누르세요.", head: "따뜻한 라떼", layout: "list", options: [{ label: "보통", sub: "추가 요금 없음", icon: "cup", ok: true }, { label: "큰 컵", sub: "500원 추가", icon: "cup" }] },
    { say: "고른 것이 맞으면 ‘담기’를 누르세요.", head: "라떼 · 보통 · 1잔", layout: "list", options: [{ label: "담기", sub: "4,000원", icon: "bag", ok: true }, { label: "처음으로", icon: "back" }] },
    { say: "주문 내용을 보고 ‘주문하기’를 누르세요.", head: "담은 음료 1잔", layout: "list", options: [{ label: "주문하기", sub: "모두 4,000원", icon: "check", ok: true }, { label: "더 담기", icon: "cup" }] },
    { say: "‘카드’를 누르세요. 연습이라 돈은 나가지 않아요.", head: "무엇으로 낼까요?", layout: "list", options: [{ label: "카드", icon: "card", ok: true }, { label: "휴대폰", icon: "phone" }, { label: "직원 부르기", icon: "user" }] },
  ] },
];
export const findPractice = (id: string) => PRACTICES.find((p) => p.id === id);

export type Progress = { step: number; solo: boolean; done: boolean };
/** 기기에 남은 기록을 읽는다. 잘못된 값은 처음으로 본다. */
export function readProgress(raw: string | null): Record<string, Progress> {
  let v: Record<string, Partial<Progress>> = {};
  try { const j = JSON.parse(raw || "{}"); if (j && typeof j === "object") v = j; } catch { /* 처음부터 */ }
  return Object.fromEntries(PRACTICES.map((p) => {
    const s = v[p.id]?.step;
    return [p.id, { step: Number.isInteger(s) && s! >= 0 && s! <= p.steps.length ? s! : 0, solo: v[p.id]?.solo === true, done: v[p.id]?.done === true }];
  }));
}
