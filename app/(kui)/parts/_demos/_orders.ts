import { EN60, KO60 } from "./_section"

/** 표와 목록 데모의 주문 — 대런 어드민 주문 · 입금 목록의 형식(데모 복원-D ORD) */
export type Order = {
  id: string
  co: string
  goods: string
  amt: number
  st: "승인 대기" | "결제 완료" | "출고 준비" | "배송 중" | "배송 완료" | "취소"
  pm: "무통장 입금" | "카드" | "가상계좌"
  day: string
}

export const STATES: Order["st"][] = [
  "승인 대기",
  "결제 완료",
  "출고 준비",
  "배송 중",
  "배송 완료",
  "취소",
]

export const ORDERS: Order[] = [
  {
    id: "OR-1124-03",
    co: "나란상사",
    goods: "이중골 택배 박스 A-12 외 3건",
    amt: 1284500,
    st: "승인 대기",
    pm: "무통장 입금",
    day: "2026.11.24",
  },
  {
    id: "OR-1124-02",
    co: "한빛식품",
    goods: "냉장 배송용 은박 보냉 박스",
    amt: 310000,
    st: "결제 완료",
    pm: "카드",
    day: "2026.11.24",
  },
  {
    id: "OR-1123-11",
    co: "가온물류 남동센터",
    goods: "불투명 폴리 봉투(대) 외 12건",
    amt: 4920000,
    st: "출고 준비",
    pm: "무통장 입금",
    day: "2026.11.23",
  },
  {
    id: "OR-1123-09",
    co: "도담문구",
    goods: "크라프트 쇼핑백 무지(중)",
    amt: 9,
    st: "취소",
    pm: "가상계좌",
    day: "2026.11.23",
  },
  {
    id: "OR-1122-04",
    co: KO60,
    goods: "감열 라벨지 100×150 특수 코팅 냉동 보관용 외 5건",
    amt: 736800,
    st: "배송 중",
    pm: "무통장 입금",
    day: "2026.11.22",
  },
  {
    id: "OR-1121-07",
    co: EN60,
    goods: EN60,
    amt: 120000000000,
    st: "배송 완료",
    pm: "카드",
    day: "2026.11.21",
  },
  {
    id: "OR-1120-02",
    co: "새벽유통",
    goods: "친환경 완충재 벌집지 롤",
    amt: 23900,
    st: "승인 대기",
    pm: "무통장 입금",
    day: "2026.11.20",
  },
  {
    id: "OR-1119-15",
    co: "푸른농장",
    goods: "냉동 보관용 아이스팩 대형",
    amt: 58000,
    st: "결제 완료",
    pm: "가상계좌",
    day: "2026.11.19",
  },
]

/** 많은 행(50) — 서버 스트리밍 테스트 */
export const MANY: Order[] = Array.from({ length: 50 }, (_, i) => {
  const o = ORDERS[i % ORDERS.length]
  return {
    ...o,
    id: `OR-${String(2000 + i)}`,
    co: i % 7 === 4 ? "나란상사" : o.co.slice(0, 20),
  }
})

export const TONE = {
  "승인 대기": "warning",
  "결제 완료": "success",
  "출고 준비": "info",
  "배송 중": "info",
  "배송 완료": "success",
  취소: "neutral",
} as const

export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`
