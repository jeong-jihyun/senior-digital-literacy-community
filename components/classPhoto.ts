import type { Class } from "@/lib/classes";
import busMap from "@/public/images/class-bus-map.jpg";
import photoSend from "@/public/images/class-photo-send.jpg";
import photoAlbum from "@/public/images/class-photo-album.jpg";
import kioskOrder from "@/public/images/class-kiosk-order.jpg";
import aiFirst from "@/public/images/class-ai-first.jpg";
import textFirst from "@/public/images/class-text-first.jpg";
import videoCall from "@/public/images/class-video-call.jpg";
import appInstall from "@/public/images/class-app-install.jpg";
import burgerKiosk from "@/public/images/class-burger-kiosk.jpg";
import hospitalKiosk from "@/public/images/class-hospital-kiosk.jpg";
import civilPaper from "@/public/images/class-civil-paper.jpg";
import taxiTrain from "@/public/images/class-taxi-train.jpg";
import bankApp from "@/public/images/class-bank-app.jpg";
import safeMoney from "@/public/images/class-safe-money.jpg";
import aiLife from "@/public/images/class-ai-life.jpg";

const P = {
  // 사용자가 수업에 맞춰 만들어 준 사진
  busMap: { src: busMap, alt: "버스 정류장에서 휴대폰을 보며 미소 짓는 어르신", pos: "50% 4%" },
  photoSend: { src: photoSend, alt: "거실에서 휴대폰으로 찍은 꽃 사진을 보며 웃는 어르신", pos: "50% 8%" },
  photoAlbum: { src: photoAlbum, alt: "식탁에서 휴대폰 속 사진을 함께 보며 웃는 어르신 부부", pos: "50% 8%" },
  kioskOrder: { src: kioskOrder, alt: "카페 키오스크를 누르는 어르신과 옆에서 돕는 직원", pos: "50% 4%" },
  aiFirst: { src: aiFirst, alt: "주방 식탁에서 휴대폰에 말을 거는 어르신", pos: "50% 4%" },
  textFirst: { src: textFirst, alt: "강사의 도움을 받아 휴대폰을 누르는 어르신", pos: "50% 6%" },
  videoCall: { src: videoCall, alt: "소파에서 손을 흔들며 영상 통화를 하는 어르신 부부", pos: "50% 12%" },
  appInstall: { src: appInstall, alt: "휴대폰 화면을 함께 확인하는 어르신 두 분", pos: "50% 4%" },
  burgerKiosk: { src: burgerKiosk, alt: "키오스크 앞에서 포장 봉투를 들고 웃는 어르신", pos: "50% 6%" },
  hospitalKiosk: { src: hospitalKiosk, alt: "병원 접수 기계 앞에서 접수증을 들고 웃는 어르신", pos: "50% 4%" },
  civilPaper: { src: civilPaper, alt: "무인 발급기에서 나온 종이를 보며 웃는 어르신", pos: "50% 4%" },
  taxiTrain: { src: taxiTrain, alt: "기차역 승강장에서 휴대폰을 함께 보는 어르신 부부", pos: "50% 4%" },
  bankApp: { src: bankApp, alt: "책상에서 휴대폰을 차분히 확인하는 어르신", pos: "50% 4%" },
  safeMoney: { src: safeMoney, alt: "휴대폰을 들고 손바닥을 들어 거절하는 어르신과 응원하는 배우자", pos: "50% 8%" },
  aiLife: { src: aiLife, alt: "카페에서 태블릿을 보며 나들이 계획을 세우는 어르신 세 분", pos: "50% 25%" },
};
type Name = keyof typeof P;
const BY_ID: Record<string, Name> = {
  "photo-send": "photoSend", "app-install": "appInstall", "bus-map": "busMap", "burger-kiosk": "burgerKiosk", "civil-paper": "civilPaper", "hospital-kiosk": "hospitalKiosk", "photo-album": "photoAlbum", "bank-app": "bankApp",
  "ai-first": "aiFirst", "ai-life": "aiLife", "text-first": "textFirst", "video-call": "videoCall", "kiosk-order": "kioskOrder", "taxi-train": "taxiTrain", "safe-money": "safeMoney",
};
const BY_CAT: Record<Class["cat"], Name[]> = { 스마트폰: ["textFirst", "photoAlbum"], 키오스크: ["kioskOrder", "hospitalKiosk"], 생활: ["busMap", "taxiTrain"], AI: ["aiFirst", "aiLife"] };
/** 운영자가 새로 만든 수업은 주제에 맞는 사진 가운데 하나를 늘 같게 고른다. */
export function classPhoto(c: Pick<Class, "id" | "cat">) {
  const l = BY_CAT[c.cat] ?? ["textFirst"];
  return P[BY_ID[c.id] ?? l[[...c.id].reduce((n, x) => n + x.charCodeAt(0), 0) % l.length]];
}
