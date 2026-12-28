import type { IconName } from "./classes.ts";

export type PracticeIcon = IconName | "bag" | "cup" | "card" | "phone" | "mail" | "bin" | "print" | "check" | "share" | "cal" | "list" | "play" | "wifi" | "video" | "down" | "train" | "car" | "bank" | "shield" | "gear" | "hospital" | "paper" | "burger" | "pin" | "clock" | "star" | "cart" | "key";
export const PRACTICE_GROUPS = ["휴대폰 기본", "키오스크", "생활", "안전과 AI"] as const;
export type PracticeGroup = (typeof PRACTICE_GROUPS)[number];
export type Option = { label: string; sub?: string; icon?: PracticeIcon; pic?: number; ok?: true };
/** msg는 화면에 온 문자나 글, field는 이미 적혀 있는 입력칸을 보여 준다. */
export type Step = { say: string; head: string; layout: "apps" | "pics" | "list"; pic?: number; msg?: string; field?: string; options: Option[] };
export type Practice = { id: string; classId: string; group: PracticeGroup; title: string; goal: string; icon: PracticeIcon; device: "phone" | "kiosk"; end: string; steps: Step[] };

export const PRACTICES: Practice[] = [
  { id: "photo", classId: "photo-send", group: "휴대폰 기본", title: "가족에게 사진 보내기", goal: "꽃 사진을 딸 지영에게 보내 봐요.", icon: "photo", device: "phone", end: "사진을 보내는 순서를 모두 해냈어요.", steps: [
    { say: "사진을 찾으려면 ‘사진’을 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "전화", icon: "phone" }, { label: "문자", icon: "mail" }, { label: "사진", icon: "album", ok: true }, { label: "카메라", icon: "photo" }] },
    { say: "보낼 사진을 고르세요. 꽃 사진을 누르세요.", head: "내 사진", layout: "pics", options: [{ label: "산", pic: 1 }, { label: "꽃", pic: 0, ok: true }, { label: "식사", pic: 2 }, { label: "바다", pic: 3 }] },
    { say: "사진 아래의 ‘공유’를 누르세요.", head: "꽃 사진", layout: "list", pic: 0, options: [{ label: "공유", sub: "다른 사람에게 보내기", icon: "share", ok: true }, { label: "삭제", sub: "사진 지우기", icon: "bin" }] },
    { say: "무엇으로 보낼지 고르세요. ‘메신저’를 누르세요.", head: "어떻게 보낼까요?", layout: "list", options: [{ label: "메신저", icon: "talk", ok: true }, { label: "문자", icon: "mail" }, { label: "인쇄", icon: "print" }] },
    { say: "받을 사람을 고르세요. ‘딸 지영’을 누르세요.", head: "누구에게 보낼까요?", layout: "list", options: [{ label: "아들 민수", icon: "user" }, { label: "딸 지영", icon: "user", ok: true }, { label: "동창 모임", sub: "12명", icon: "talk" }] },
    { say: "받는 사람이 맞으면 ‘보내기’를 누르세요.", head: "딸 지영에게 보내기", layout: "list", pic: 0, options: [{ label: "보내기", icon: "check", ok: true }, { label: "취소", icon: "back" }] },
  ] },
  { id: "kiosk", classId: "kiosk-order", group: "키오스크", title: "키오스크로 음료 주문하기", goal: "따뜻한 라떼 한 잔을 매장에서 마셔요.", icon: "kiosk", device: "kiosk", end: "주문을 끝까지 마치셨어요.", steps: [
    { say: "어디서 드실지 고르세요. ‘매장에서’를 누르세요.", head: "주문을 시작합니다", layout: "apps", options: [{ label: "매장에서", icon: "cup", ok: true }, { label: "포장", icon: "bag" }] },
    { say: "메뉴에서 ‘따뜻한 라떼’를 누르세요.", head: "음료", layout: "apps", options: [{ label: "아메리카노", sub: "3,000원", icon: "cup" }, { label: "따뜻한 라떼", sub: "4,000원", icon: "cup", ok: true }, { label: "차가운 라떼", sub: "4,000원", icon: "cup" }, { label: "유자차", sub: "4,500원", icon: "cup" }] },
    { say: "크기를 고르세요. ‘보통’을 누르세요.", head: "따뜻한 라떼", layout: "list", options: [{ label: "보통", sub: "추가 요금 없음", icon: "cup", ok: true }, { label: "큰 컵", sub: "500원 추가", icon: "cup" }] },
    { say: "고른 것이 맞으면 ‘담기’를 누르세요.", head: "라떼 · 보통 · 1잔", layout: "list", options: [{ label: "담기", sub: "4,000원", icon: "bag", ok: true }, { label: "처음으로", icon: "back" }] },
    { say: "주문 내용을 보고 ‘주문하기’를 누르세요.", head: "담은 음료 1잔", layout: "list", options: [{ label: "주문하기", sub: "모두 4,000원", icon: "check", ok: true }, { label: "더 담기", icon: "cup" }] },
    { say: "‘카드’를 누르세요. 연습이라 돈은 나가지 않아요.", head: "무엇으로 낼까요?", layout: "list", options: [{ label: "카드", icon: "card", ok: true }, { label: "휴대폰", icon: "phone" }, { label: "직원 부르기", icon: "user" }] },
  ] },
  { id: "text", classId: "text-first", group: "휴대폰 기본", title: "문자 보내기", goal: "아들 민수에게 ‘잘 도착했다’고 문자를 보내요.", icon: "mail", device: "phone", end: "문자를 써서 보내는 순서를 모두 해냈어요.", steps: [
    { say: "문자를 쓰려면 ‘문자’를 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "전화", icon: "phone" }, { label: "문자", icon: "mail", ok: true }, { label: "사진", icon: "album" }, { label: "설정", icon: "gear" }] },
    { say: "새로 쓰려면 ‘새 문자 쓰기’를 누르세요.", head: "문자 목록", layout: "list", options: [{ label: "딸 지영", sub: "저녁에 전화할게요", icon: "user" }, { label: "약국", sub: "약이 준비됐습니다", icon: "mail" }, { label: "새 문자 쓰기", icon: "text", ok: true }] },
    { say: "받을 사람을 고르세요. ‘아들 민수’를 누르세요.", head: "누구에게 보낼까요?", layout: "list", options: [{ label: "딸 지영", icon: "user" }, { label: "아들 민수", icon: "user", ok: true }, { label: "이웃 영자", icon: "user" }] },
    { say: "보낼 말을 고르세요. ‘잘 도착했다’를 누르세요.", head: "아들 민수에게", layout: "list", options: [{ label: "잘 도착했다", icon: "talk", ok: true }, { label: "지금 바쁘다", icon: "talk" }] },
    { say: "받는 사람과 글이 맞으면 ‘보내기’를 누르세요.", head: "아들 민수에게", layout: "list", field: "잘 도착했다", options: [{ label: "보내기", icon: "check", ok: true }, { label: "지우고 다시 쓰기", icon: "back" }] },
  ] },
  { id: "wifi", classId: "app-install", group: "휴대폰 기본", title: "와이파이 연결하기", goal: "복지관의 무료 와이파이에 연결해 봐요.", icon: "wifi", device: "phone", end: "와이파이에 연결하는 순서를 모두 해냈어요.", steps: [
    { say: "먼저 ‘설정’을 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "카메라", icon: "photo" }, { label: "설정", icon: "gear", ok: true }, { label: "문자", icon: "mail" }, { label: "사진", icon: "album" }] },
    { say: "인터넷 연결을 하려면 ‘와이파이’를 누르세요.", head: "설정", layout: "list", options: [{ label: "와이파이", sub: "꺼져 있음", icon: "wifi", ok: true }, { label: "소리", icon: "sound" }, { label: "글자와 화면", icon: "text" }] },
    { say: "와이파이가 꺼져 있어요. ‘켜기’를 누르세요.", head: "와이파이", layout: "list", options: [{ label: "켜기", icon: "check", ok: true }, { label: "뒤로 가기", icon: "back" }] },
    { say: "벽에 붙은 안내와 같은 이름을 고르세요. ‘배움복지관’을 누르세요.", head: "연결할 곳 고르기", layout: "list", msg: "벽에 붙은 안내\n이름: 배움복지관", options: [{ label: "free_wifi_123", sub: "누가 만든 것인지 알 수 없음", icon: "wifi" }, { label: "배움복지관", sub: "비밀번호 필요", icon: "wifi", ok: true }, { label: "옆 건물 카페", sub: "비밀번호 필요", icon: "wifi" }] },
    { say: "비밀번호를 적은 뒤 ‘연결’을 누르세요. 연습이라 미리 적어 두었어요.", head: "배움복지관", layout: "list", field: "비밀번호 ● ● ● ● ● ● ● ●", options: [{ label: "연결", icon: "check", ok: true }, { label: "취소", icon: "back" }] },
  ] },
  { id: "big-text", classId: "text-first", group: "휴대폰 기본", title: "휴대폰 글자 크게 하기", goal: "작은 글자를 보기 편한 크기로 바꿔요.", icon: "text", device: "phone", end: "글자 크기를 바꾸는 순서를 모두 해냈어요.", steps: [
    { say: "‘설정’을 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "전화", icon: "phone" }, { label: "사진", icon: "album" }, { label: "인터넷", icon: "search" }, { label: "설정", icon: "gear", ok: true }] },
    { say: "화면에 관한 것을 찾아요. ‘디스플레이’를 누르세요.", head: "설정", layout: "list", options: [{ label: "와이파이", icon: "wifi" }, { label: "소리", icon: "sound" }, { label: "디스플레이", sub: "밝기와 글자", icon: "phone", ok: true }] },
    { say: "‘글자 크기’를 누르세요.", head: "디스플레이", layout: "list", options: [{ label: "밝기", icon: "spark" }, { label: "글자 크기", icon: "text", ok: true }, { label: "화면 꺼지는 시간", icon: "clock" }] },
    { say: "읽기 편한 크기를 고르세요. ‘크게’를 누르세요.", head: "글자 크기", layout: "list", options: [{ label: "작게", icon: "text" }, { label: "보통", icon: "text" }, { label: "크게", icon: "text", ok: true }] },
    { say: "미리 보기가 잘 보이면 ‘적용’을 누르세요.", head: "이 크기로 바꿀까요?", layout: "list", msg: "이렇게 크게 보여요", options: [{ label: "적용", icon: "check", ok: true }, { label: "다시 고르기", icon: "back" }] },
  ] },
  { id: "video-call", classId: "video-call", group: "휴대폰 기본", title: "손주와 영상 통화하기", goal: "손주 하늘이의 얼굴을 보며 통화해요.", icon: "video", device: "phone", end: "영상 통화를 걸고 끊는 것까지 해냈어요.", steps: [
    { say: "대화하는 앱을 열어요. ‘메신저’를 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "사진", icon: "album" }, { label: "메신저", icon: "talk", ok: true }, { label: "지도", icon: "pin" }, { label: "설정", icon: "gear" }] },
    { say: "통화할 사람을 고르세요. ‘손주 하늘’을 누르세요.", head: "친구 목록", layout: "list", options: [{ label: "딸 지영", icon: "user" }, { label: "손주 하늘", icon: "user", ok: true }, { label: "동창 모임", sub: "12명", icon: "talk" }] },
    { say: "얼굴을 보며 통화하려면 ‘영상 통화’를 누르세요.", head: "손주 하늘", layout: "list", options: [{ label: "글로 대화", icon: "talk" }, { label: "음성 통화", sub: "목소리만", icon: "phone" }, { label: "영상 통화", sub: "얼굴과 목소리", icon: "video", ok: true }] },
    { say: "카메라를 써도 되는지 물어봐요. ‘허용’을 누르세요.", head: "카메라를 사용할까요?", layout: "list", msg: "얼굴을 보여 주려면 카메라가 필요해요.", options: [{ label: "허용", icon: "check", ok: true }, { label: "허용 안 함", icon: "stop" }] },
    { say: "이야기를 마쳤으면 ‘통화 끝내기’를 누르세요.", head: "손주 하늘과 통화 중", layout: "list", msg: "할머니, 할아버지! 잘 보여요!", options: [{ label: "소리 끄기", icon: "sound" }, { label: "통화 끝내기", icon: "phone", ok: true }] },
  ] },
  { id: "app", classId: "app-install", group: "휴대폰 기본", title: "필요한 앱 설치하기", goal: "걸음 수를 재는 앱을 안전하게 설치해요.", icon: "down", device: "phone", end: "공식 앱 가게에서 설치하는 순서를 해냈어요.", steps: [
    { say: "앱은 휴대폰의 공식 가게에서 받아요. ‘앱 가게’를 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "앱 가게", icon: "bag", ok: true }, { label: "문자", icon: "mail" }, { label: "인터넷", icon: "search" }, { label: "사진", icon: "album" }] },
    { say: "이름으로 찾아요. ‘찾기’를 누르세요.", head: "앱 가게", layout: "list", options: [{ label: "찾기", icon: "search", ok: true }, { label: "인기 게임", icon: "star" }, { label: "광고 보기", icon: "play" }] },
    { say: "찾던 이름과 만든 곳을 확인하고 ‘걸음 수첩’을 누르세요.", head: "찾은 결과", layout: "list", field: "걸음 수첩", options: [{ label: "광고 · 돈 버는 걷기", sub: "만든 곳을 알 수 없음", icon: "play" }, { label: "걸음 수첩", sub: "내가 찾던 앱", icon: "star", ok: true }] },
    { say: "무료인지 확인하고 ‘설치’를 누르세요.", head: "걸음 수첩", layout: "list", msg: "가격: 무료", options: [{ label: "설치", icon: "down", ok: true }, { label: "뒤로 가기", icon: "back" }] },
    { say: "걷기 앱에 연락처는 필요 없어요. ‘허용 안 함’을 누르세요.", head: "연락처를 보아도 될까요?", layout: "list", options: [{ label: "모두 허용", icon: "check" }, { label: "허용 안 함", icon: "shield", ok: true }] },
  ] },
  { id: "burger", classId: "burger-kiosk", group: "키오스크", title: "햄버거 세트 주문하기", goal: "불고기버거 세트 하나를 포장해요.", icon: "burger", device: "kiosk", end: "세트 주문을 끝까지 마치셨어요.", steps: [
    { say: "가져가서 드실 거예요. ‘포장’을 누르세요.", head: "어디서 드시나요?", layout: "apps", options: [{ label: "매장", icon: "cup" }, { label: "포장", icon: "bag", ok: true }] },
    { say: "음식 종류를 골라요. ‘햄버거’를 누르세요.", head: "종류를 고르세요", layout: "apps", options: [{ label: "추천", icon: "star" }, { label: "햄버거", icon: "burger", ok: true }, { label: "음료", icon: "cup" }, { label: "간식", icon: "bag" }] },
    { say: "‘불고기버거’를 누르세요.", head: "햄버거", layout: "apps", options: [{ label: "치즈버거", sub: "4,500원", icon: "burger" }, { label: "불고기버거", sub: "4,800원", icon: "burger", ok: true }, { label: "새우버거", sub: "5,000원", icon: "burger" }, { label: "치킨버거", sub: "5,200원", icon: "burger" }] },
    { say: "감자튀김과 음료가 함께 나오는 ‘세트’를 누르세요.", head: "불고기버거", layout: "list", options: [{ label: "햄버거만", sub: "4,800원", icon: "burger" }, { label: "세트", sub: "감자튀김과 음료 포함 6,800원", icon: "bag", ok: true }] },
    { say: "더 권하는 화면이 나와도 놀라지 마세요. ‘필요 없어요’를 누르세요.", head: "함께 드시면 어떨까요?", layout: "list", options: [{ label: "치즈스틱 추가", sub: "2,000원", icon: "star" }, { label: "필요 없어요", icon: "next", ok: true }] },
    { say: "포장인지, 하나인지 보고 ‘결제하기’를 누르세요.", head: "주문 확인", layout: "list", msg: "포장 · 불고기버거 세트 1개\n모두 6,800원", options: [{ label: "결제하기", icon: "card", ok: true }, { label: "처음부터", icon: "back" }] },
  ] },
  { id: "clinic", classId: "hospital-kiosk", group: "키오스크", title: "병원에서 접수하기", goal: "예약한 내과 진료를 기계로 접수해요.", icon: "hospital", device: "kiosk", end: "접수증을 받는 것까지 해냈어요.", steps: [
    { say: "오늘 할 일을 골라요. ‘진료 접수’를 누르세요.", head: "무엇을 도와드릴까요?", layout: "apps", options: [{ label: "진료 접수", icon: "hospital", ok: true }, { label: "진료비 내기", icon: "card" }, { label: "처방전 받기", icon: "paper" }, { label: "주차 등록", icon: "car" }] },
    { say: "미리 예약했으니 ‘예약했어요’를 누르세요.", head: "예약하셨나요?", layout: "list", options: [{ label: "예약했어요", icon: "cal", ok: true }, { label: "예약하지 않았어요", icon: "user" }] },
    { say: "내 정보를 확인하는 화면이에요. 뒤에 사람이 없는지 보고 ‘확인’을 누르세요.", head: "본인 확인", layout: "list", field: "생년월일 ● ● ● ● ● ●", options: [{ label: "확인", icon: "check", ok: true }, { label: "지우기", icon: "bin" }] },
    { say: "과와 시간이 맞으면 ‘접수하기’를 누르세요.", head: "예약 내용", layout: "list", msg: "내과 · 오전 10시 30분", options: [{ label: "접수하기", icon: "check", ok: true }, { label: "내 예약이 아니에요", icon: "user" }] },
    { say: "기다리는 번호가 적힌 종이를 받아요. ‘접수증 받기’를 누르세요.", head: "접수했습니다", layout: "list", msg: "내과 앞에서 기다려 주세요.", options: [{ label: "접수증 받기", icon: "print", ok: true }, { label: "처음으로", icon: "home" }] },
  ] },
  { id: "paper", classId: "civil-paper", group: "키오스크", title: "무인 발급기로 등본 떼기", goal: "주민등록등본 한 통을 기계에서 받아요.", icon: "paper", device: "kiosk", end: "등본을 떼는 순서를 모두 해냈어요.", steps: [
    { say: "필요한 서류를 골라요. ‘주민등록’을 누르세요.", head: "어떤 서류가 필요하세요?", layout: "apps", options: [{ label: "주민등록", icon: "user", ok: true }, { label: "가족관계", icon: "talk" }, { label: "땅과 건물", icon: "home" }, { label: "자동차", icon: "car" }] },
    { say: "가족이 함께 나오는 서류는 등본이에요. ‘등본’을 누르세요.", head: "주민등록", layout: "list", options: [{ label: "등본", sub: "함께 사는 가족이 모두 나와요", icon: "paper", ok: true }, { label: "초본", sub: "나의 주소 기록이 나와요", icon: "paper" }] },
    { say: "실제 기계에서는 주민등록번호를 넣고 지문을 대요. 연습에서는 ‘다음’을 누르세요.", head: "본인 확인", layout: "list", field: "주민등록번호 ● ● ● ● ● ●", options: [{ label: "다음", icon: "next", ok: true }, { label: "처음으로", icon: "home" }] },
    { say: "주민등록번호 뒷자리는 꼭 필요할 때만 보이게 해요. ‘숨기기’를 누르세요.", head: "번호 뒷자리를 보일까요?", layout: "list", options: [{ label: "보이기", icon: "search" }, { label: "숨기기", icon: "shield", ok: true }] },
    { say: "몇 장이 필요한지 보고 ‘1통’을 누르세요.", head: "몇 통이 필요하세요?", layout: "apps", options: [{ label: "1통", icon: "paper", ok: true }, { label: "2통", icon: "paper" }] },
    { say: "‘발급하기’를 누르세요. 종이가 다 나올 때까지 기다려요.", head: "주민등록등본 1통", layout: "list", options: [{ label: "발급하기", icon: "print", ok: true }, { label: "취소", icon: "back" }] },
  ] },
  { id: "bus", classId: "bus-map", group: "생활", title: "버스로 가는 길 찾기", goal: "집에서 시립도서관까지 버스로 가 봐요.", icon: "bus", device: "phone", end: "가는 길과 버스 시간을 찾아냈어요.", steps: [
    { say: "길을 찾는 앱을 열어요. ‘지도’를 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "카메라", icon: "photo" }, { label: "메신저", icon: "talk" }, { label: "지도", icon: "pin", ok: true }, { label: "사진", icon: "album" }] },
    { say: "가고 싶은 곳을 골라요. ‘시립도서관’을 누르세요.", head: "어디로 갈까요?", layout: "list", field: "도서관", options: [{ label: "시립도서관", sub: "2.4킬로미터", icon: "book", ok: true }, { label: "어린이도서관", sub: "5.1킬로미터", icon: "book" }] },
    { say: "가는 방법을 보려면 ‘길 찾기’를 누르세요.", head: "시립도서관", layout: "list", options: [{ label: "길 찾기", icon: "bus", ok: true }, { label: "사진 보기", icon: "album" }, { label: "전화하기", icon: "phone" }] },
    { say: "버스로 갈 거예요. ‘대중교통’을 누르세요.", head: "무엇을 타고 갈까요?", layout: "apps", options: [{ label: "자동차", icon: "car" }, { label: "대중교통", icon: "bus", ok: true }, { label: "걷기", icon: "user" }, { label: "택시", icon: "car" }] },
    { say: "덜 걷고 갈아타지 않는 길이 편해요. ‘5번 버스’를 누르세요.", head: "가는 길 2가지", layout: "list", options: [{ label: "5번 버스", sub: "18분 · 갈아타지 않음 · 3분 걷기", icon: "bus", ok: true }, { label: "12번 타고 갈아타기", sub: "16분 · 한 번 갈아탐 · 11분 걷기", icon: "bus" }] },
  ] },
  { id: "taxi", classId: "taxi-train", group: "생활", title: "앱으로 택시 부르기", goal: "병원까지 가는 택시를 불러요.", icon: "car", device: "phone", end: "택시를 부르고 차 번호까지 확인했어요.", steps: [
    { say: "‘택시’를 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "지도", icon: "pin" }, { label: "택시", icon: "car", ok: true }, { label: "문자", icon: "mail" }, { label: "설정", icon: "gear" }] },
    { say: "타는 곳이 맞는지 보세요. 맞으면 ‘여기서 탈게요’를 누르세요.", head: "어디서 타세요?", layout: "list", msg: "지금 있는 곳: 행복아파트 정문", options: [{ label: "여기서 탈게요", icon: "pin", ok: true }, { label: "다른 곳 고르기", icon: "search" }] },
    { say: "가는 곳을 골라요. ‘튼튼병원’을 누르세요.", head: "어디로 가세요?", layout: "list", options: [{ label: "튼튼병원", icon: "hospital", ok: true }, { label: "중앙시장", icon: "cart" }, { label: "기차역", icon: "train" }] },
    { say: "예상 요금을 보고 ‘일반 택시’를 누르세요.", head: "어떤 택시를 부를까요?", layout: "list", options: [{ label: "일반 택시", sub: "예상 7,200원", icon: "car", ok: true }, { label: "큰 택시", sub: "예상 14,000원", icon: "bus" }] },
    { say: "타서 직접 내려면 ‘기사님께 직접’을 누르세요.", head: "요금을 어떻게 낼까요?", layout: "list", options: [{ label: "등록한 카드로 자동", icon: "card" }, { label: "기사님께 직접", sub: "현금이나 카드", icon: "user", ok: true }] },
    { say: "타기 전에 차 번호를 꼭 맞춰 봐요. 같으면 ‘번호가 같아요’를 누르세요.", head: "택시가 왔어요", layout: "list", msg: "앱에 나온 번호: 12가 3456\n앞에 온 차 번호: 12가 3456", options: [{ label: "번호가 같아요", icon: "check", ok: true }, { label: "번호가 달라요", icon: "stop" }] },
  ] },
  { id: "train", classId: "taxi-train", group: "생활", title: "기차표 예매하기", goal: "토요일 오전, 부산 가는 표 한 장을 사요.", icon: "train", device: "phone", end: "기차표를 예매하는 순서를 모두 해냈어요.", steps: [
    { say: "‘기차표’를 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "기차표", icon: "train", ok: true }, { label: "지도", icon: "pin" }, { label: "사진", icon: "album" }, { label: "전화", icon: "phone" }] },
    { say: "출발은 서울이에요. 도착할 곳으로 ‘부산’을 누르세요.", head: "서울에서 어디로?", layout: "apps", options: [{ label: "대전", icon: "pin" }, { label: "동대구", icon: "pin" }, { label: "부산", icon: "pin", ok: true }, { label: "강릉", icon: "pin" }] },
    { say: "가는 날을 골라요. ‘토요일’을 누르세요.", head: "언제 가세요?", layout: "list", options: [{ label: "금요일", icon: "cal" }, { label: "토요일", icon: "cal", ok: true }, { label: "일요일", icon: "cal" }] },
    { say: "자리가 있는 표를 골라요. ‘오전 10시 출발’을 누르세요.", head: "토요일 서울 → 부산", layout: "list", options: [{ label: "오전 8시 출발", sub: "자리 없음", icon: "clock" }, { label: "오전 10시 출발", sub: "자리 있음", icon: "clock", ok: true }] },
    { say: "나이에 맞는 할인을 확인해요. ‘경로’를 누르세요.", head: "누가 타세요?", layout: "list", options: [{ label: "어른", icon: "user" }, { label: "경로", sub: "만 65세 이상", icon: "user", ok: true }, { label: "어린이", icon: "user" }] },
    { say: "날짜와 시간을 소리 내어 읽어 보고 ‘예매하기’를 누르세요.", head: "마지막 확인", layout: "list", msg: "토요일 오전 10시\n서울 → 부산 · 경로 1명", options: [{ label: "예매하기", icon: "check", ok: true }, { label: "다시 고르기", icon: "back" }] },
  ] },
  { id: "bank", classId: "bank-app", group: "생활", title: "은행 앱으로 돈 보내기", goal: "모임 총무에게 회비 20,000원을 보내요. 연습용 돈이에요.", icon: "bank", device: "phone", end: "보내기 전에 이름과 금액을 확인하는 습관을 익혔어요.", steps: [
    { say: "은행 앱은 문자 속 주소가 아니라 휴대폰 화면에서 열어요. ‘내 은행’을 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "문자", icon: "mail" }, { label: "인터넷", icon: "search" }, { label: "내 은행", icon: "bank", ok: true }, { label: "사진", icon: "album" }] },
    { say: "‘돈 보내기’를 누르세요.", head: "내 통장", layout: "list", msg: "생활비 통장\n연습용 350,000원", options: [{ label: "돈 보내기", icon: "share", ok: true }, { label: "들어오고 나간 기록", icon: "list" }] },
    { say: "전에 보낸 적이 있는 사람이에요. ‘총무 이영희’를 누르세요.", head: "누구에게 보낼까요?", layout: "list", options: [{ label: "총무 이영희", sub: "지난달에 보냄", icon: "user", ok: true }, { label: "새 계좌 적기", icon: "text" }] },
    { say: "회비는 이만 원이에요. ‘20,000원’을 누르세요.", head: "얼마를 보낼까요?", layout: "list", options: [{ label: "2,000원", icon: "card" }, { label: "20,000원", icon: "card", ok: true }, { label: "200,000원", icon: "card" }] },
    { say: "이름과 금액을 소리 내어 읽어 보세요. 맞으면 ‘맞아요, 보내기’를 누르세요.", head: "마지막 확인", layout: "list", msg: "받는 분: 이영희\n보낼 돈: 20,000원", options: [{ label: "맞아요, 보내기", icon: "check", ok: true }, { label: "고칠게요", icon: "back" }] },
    { say: "잘 갔는지 확인해요. ‘들어오고 나간 기록’을 누르세요.", head: "보냈습니다", layout: "list", options: [{ label: "들어오고 나간 기록", icon: "list", ok: true }, { label: "앱 닫기", icon: "home" }] },
  ] },
  { id: "smishing", classId: "safe-money", group: "안전과 AI", title: "수상한 문자 처리하기", goal: "모르는 택배 문자를 안전하게 처리해요.", icon: "shield", device: "phone", end: "누르지 않고, 확인하고, 신고하는 순서를 해냈어요.", steps: [
    { say: "시킨 물건이 없는데 온 문자예요. 주소를 누르지 말고 ‘누르지 않고 멈추기’를 고르세요.", head: "모르는 번호", layout: "list", msg: "[택배] 주소가 잘못되어 배송이 멈췄습니다. 오늘까지 확인하세요.\n(인터넷 주소)", options: [{ label: "인터넷 주소 열기", icon: "search" }, { label: "누르지 않고 멈추기", icon: "stop", ok: true }] },
    { say: "정말 온 택배인지 따로 확인해요. ‘쇼핑 앱에서 직접 보기’를 누르세요.", head: "어떻게 확인할까요?", layout: "list", options: [{ label: "문자 온 번호로 전화하기", icon: "phone" }, { label: "쇼핑 앱에서 직접 보기", icon: "bag", ok: true }] },
    { say: "주문한 것이 없어요. 이 문자는 가짜예요. ‘문자로 돌아가기’를 누르세요.", head: "내 주문 목록", layout: "list", msg: "배송 중인 물건이 없습니다.", options: [{ label: "문자로 돌아가기", icon: "back", ok: true }, { label: "물건 구경하기", icon: "cart" }] },
    { say: "다른 분도 속지 않게 ‘스팸으로 신고’를 누르세요.", head: "이 문자를 어떻게 할까요?", layout: "list", options: [{ label: "답장하기", icon: "talk" }, { label: "스팸으로 신고", icon: "shield", ok: true }, { label: "친구에게 전달", icon: "share" }] },
    { say: "다시 오지 않게 ‘번호 차단’을 누르세요.", head: "신고했습니다", layout: "list", options: [{ label: "번호 차단", icon: "stop", ok: true }, { label: "그냥 두기", icon: "back" }] },
  ] },
  { id: "ai", classId: "ai-first", group: "안전과 AI", title: "AI에게 물어보기", goal: "감자로 만들 저녁 반찬을 물어봐요.", icon: "spark", device: "phone", end: "묻고, 더 쉽게 부탁하고, 확인하는 것까지 해냈어요.", steps: [
    { say: "‘AI 도우미’를 누르세요.", head: "휴대폰 첫 화면", layout: "apps", options: [{ label: "사진", icon: "album" }, { label: "AI 도우미", icon: "spark", ok: true }, { label: "지도", icon: "pin" }, { label: "문자", icon: "mail" }] },
    { say: "자세히 물을수록 답이 좋아요. ‘감자로 만드는 쉬운 반찬 두 가지 알려 줘’를 누르세요.", head: "무엇이 궁금하세요?", layout: "list", options: [{ label: "반찬", icon: "talk" }, { label: "감자로 만드는 쉬운 반찬 두 가지 알려 줘", icon: "talk", ok: true }] },
    { say: "답이 어려우면 다시 부탁하면 돼요. ‘더 쉽게 말해 줘’를 누르세요.", head: "AI 도우미", layout: "list", msg: "감자조림과 감자채볶음을 추천해요. 감자채는 전분기를 제거한 뒤 볶으세요.", options: [{ label: "더 쉽게 말해 줘", icon: "talk", ok: true }, { label: "그만하기", icon: "stop" }] },
    { say: "이제 알기 쉬워요. ‘고마워’를 누르세요.", head: "AI 도우미", layout: "list", msg: "감자를 채 썰어 찬물에 5분 담갔다가, 물기를 빼고 기름에 볶으세요.", options: [{ label: "고마워", icon: "talk", ok: true }, { label: "처음부터 묻기", icon: "back" }] },
    { say: "약이나 건강은 AI 답만 믿지 않아요. ‘의사나 약사에게 묻기’를 누르세요.", head: "약을 바꿔도 될지 궁금하다면?", layout: "list", options: [{ label: "AI 답대로 하기", icon: "spark" }, { label: "의사나 약사에게 묻기", icon: "hospital", ok: true }] },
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
