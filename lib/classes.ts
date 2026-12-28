// 예시 수업. 데이터베이스가 비어 있을 때 한 번 넣고, 연결이 안 될 때 둘러보기용으로도 쓴다.
export const CATS = ["스마트폰", "키오스크", "생활", "AI"] as const;
export const DAYS = ["월", "화", "수", "목", "금", "토", "일"] as const;
/** 순서가 곧 배정에 쓰는 수준(1·2·3)이다. */
export const LEVELS = ["기초", "생활 활용", "심화"] as const;
export type Cat = (typeof CATS)[number];
export type Day = (typeof DAYS)[number];
export type IconName =
  | "home" | "search" | "book" | "talk" | "user" | "photo" | "kiosk" | "album" | "bus" | "spark"
  | "back" | "next" | "sound" | "stop" | "text"
  | "mail" | "video" | "down" | "burger" | "hospital" | "paper" | "train" | "bank" | "shield" | "wifi";

export type Class = {
  id: string; title: string; cat: Cat; level: string; day: Day; time: string; minutes: number;
  capacity: number; icon: IconName; summary: string; goals: string[]; place?: string | null; sample?: boolean;
  /** 운영자가 넣은 사진의 판. 없으면 기본 사진 */
  photo?: string | null;
};

export const CLASSES: Class[] = [
  { id: "photo-send", title: "사진을 가족에게 보내기", cat: "스마트폰", level: "기초", day: "화", time: "10:00", minutes: 60, capacity: 8, icon: "photo",
    summary: "찍은 사진을 찾아서 가족에게 보내는 방법을 배워요.", goals: ["사진을 찍고 다시 찾아봐요.", "보낼 사진을 골라요.", "받을 사람을 확인하고 보내요."] },
  { id: "bus-map", title: "길 찾기와 버스 타기", cat: "생활", level: "생활 활용", day: "수", time: "10:30", minutes: 70, capacity: 8, icon: "bus",
    summary: "지도에서 길을 찾고 버스 도착 시간을 확인해요.", goals: ["가고 싶은 곳을 찾아요.", "버스 도착 시간을 봐요.", "가는 길을 미리 살펴봐요."] },
  { id: "photo-album", title: "휴대폰 사진 정리하기", cat: "스마트폰", level: "기초", day: "목", time: "14:00", minutes: 60, capacity: 8, icon: "album",
    summary: "쌓인 사진을 앨범으로 나누어 정리해요.", goals: ["최근 사진을 찾아요.", "앨범을 만들어 모아요.", "필요 없는 사진을 지워요."] },
  { id: "kiosk-order", title: "키오스크로 음료 주문하기", cat: "키오스크", level: "기초", day: "금", time: "11:00", minutes: 60, capacity: 6, icon: "kiosk",
    summary: "카페 무인 주문기를 서두르지 않고 연습해요.", goals: ["메뉴를 찾아 골라요.", "크기와 수량을 확인해요.", "주문을 끝까지 마쳐요."] },
  { id: "ai-first", title: "AI에게 처음 물어보기", cat: "AI", level: "기초", day: "토", time: "10:30", minutes: 80, capacity: 10, icon: "spark",
    summary: "궁금한 것을 AI에게 묻고 답을 확인해요.", goals: ["쉬운 말로 질문해요.", "답이 맞는지 다시 확인해요.", "개인정보는 적지 않아요."] },
  { id: "text-first", title: "휴대폰 첫걸음과 문자 보내기", cat: "스마트폰", level: "기초", day: "월", time: "10:00", minutes: 60, capacity: 8, icon: "mail",
    summary: "글자를 크게 바꾸고, 가족에게 문자를 보내 봐요.", goals: ["글자와 소리를 나에게 맞춰요.", "글자판으로 짧은 글을 써요.", "받을 사람을 확인하고 보내요."] },
  { id: "video-call", title: "손주와 영상 통화하기", cat: "스마트폰", level: "생활 활용", day: "월", time: "14:00", minutes: 60, capacity: 8, icon: "video",
    summary: "멀리 있는 가족과 얼굴을 보며 이야기해요.", goals: ["와이파이에 연결해요.", "영상 통화를 걸고 받아요.", "소리와 화면을 맞춰요."] },
  { id: "app-install", title: "필요한 앱 안전하게 설치하기", cat: "스마트폰", level: "생활 활용", day: "화", time: "14:00", minutes: 60, capacity: 8, icon: "down",
    summary: "공식 앱 가게에서 필요한 앱만 골라 받아요.", goals: ["공식 앱 가게를 열어요.", "광고와 진짜 앱을 구별해요.", "안 쓰는 앱을 지워요."] },
  { id: "burger-kiosk", title: "햄버거 세트 주문과 포장", cat: "키오스크", level: "생활 활용", day: "수", time: "14:00", minutes: 60, capacity: 6, icon: "burger",
    summary: "고를 것이 많은 주문기도 차례대로 해 봐요.", goals: ["매장과 포장을 구별해요.", "세트와 단품을 골라요.", "추가 권유를 넘기고 결제해요."] },
  { id: "hospital-kiosk", title: "병원 접수기와 예약 앱", cat: "키오스크", level: "생활 활용", day: "목", time: "10:30", minutes: 70, capacity: 6, icon: "hospital",
    summary: "병원에서 접수하고 진료비를 내는 순서를 익혀요.", goals: ["예약한 진료를 접수해요.", "진료비를 내고 영수증을 받아요.", "개인정보가 보이지 않게 가려요."] },
  { id: "civil-paper", title: "무인 발급기로 서류 떼기", cat: "키오스크", level: "생활 활용", day: "수", time: "16:00", minutes: 60, capacity: 6, icon: "paper",
    summary: "등본과 초본을 구별하고 기계에서 받아 봐요.", goals: ["필요한 서류를 찾아요.", "번호 뒷자리를 숨겨요.", "종이와 신분증을 잘 챙겨요."] },
  { id: "taxi-train", title: "택시 부르기와 기차표 예매", cat: "생활", level: "심화", day: "금", time: "14:00", minutes: 80, capacity: 8, icon: "train",
    summary: "앱으로 택시를 부르고 기차표를 사 봐요.", goals: ["타는 곳과 가는 곳을 정해요.", "차 번호를 확인하고 타요.", "날짜와 시간을 보고 예매해요."] },
  { id: "bank-app", title: "은행 앱 안전하게 쓰기", cat: "생활", level: "심화", day: "목", time: "16:00", minutes: 80, capacity: 6, icon: "bank",
    summary: "연습용 화면으로 돈 보내는 순서를 익혀요.", goals: ["통장 기록을 확인해요.", "이름과 금액을 두 번 확인해요.", "비밀번호를 지키는 법을 알아요."] },
  { id: "safe-money", title: "사기 전화와 문자 막기", cat: "생활", level: "기초", day: "금", time: "16:00", minutes: 60, capacity: 12, icon: "shield",
    summary: "요즘 많은 사기 방법을 알고 끊는 연습을 해요.", goals: ["수상한 문자를 구별해요.", "전화를 끊고 다시 확인해요.", "당했을 때 할 일을 알아 둬요."] },
  { id: "ai-life", title: "AI로 글쓰기와 여행 계획", cat: "AI", level: "생활 활용", day: "토", time: "14:00", minutes: 80, capacity: 10, icon: "spark",
    summary: "축하 편지를 쓰고 나들이 계획을 세워 봐요.", goals: ["원하는 것을 자세히 말해요.", "마음에 들 때까지 고쳐 달라고 해요.", "시간과 요금은 직접 확인해요."] },
];

export function filterClasses(list: Class[], cat?: string, day?: string) {
  return list.filter((c) => (!cat || c.cat === cat) && (!day || c.day === day));
}
