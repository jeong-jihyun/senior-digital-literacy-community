// 예시 수업. 데이터베이스가 비어 있을 때 한 번 넣고, 연결이 안 될 때 둘러보기용으로도 쓴다.
export const CATS = ["스마트폰", "키오스크", "생활", "AI"] as const;
export const DAYS = ["월", "화", "수", "목", "금", "토", "일"] as const;
/** 순서가 곧 배정에 쓰는 수준(1·2·3)이다. */
export const LEVELS = ["기초", "생활 활용", "심화"] as const;
export type Cat = (typeof CATS)[number];
export type Day = (typeof DAYS)[number];
export type IconName =
  | "home" | "search" | "book" | "talk" | "user" | "photo" | "kiosk" | "album" | "bus" | "spark"
  | "back" | "next" | "sound" | "stop" | "text";

export type Class = {
  id: string; title: string; cat: Cat; level: string; day: Day; time: string; minutes: number;
  capacity: number; icon: IconName; summary: string; goals: string[]; place?: string | null; sample?: boolean;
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
];

export function filterClasses(list: Class[], cat?: string, day?: string) {
  return list.filter((c) => (!cat || c.cat === cat) && (!day || c.day === day));
}
