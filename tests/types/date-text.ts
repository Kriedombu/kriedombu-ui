// 날짜 글 형식의 형(누락 기능 G9 · 결정 161) — 막혀야 하는 쓰임이 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
// 형식은 넷으로 닫혀 있고(G9-1 · 결정 162 G19-2 짧은 형식) · 숫자 형식은 요일 · 기준 날을 받지 않으며 · 기준 날은 월일 · 짧은 형식만(G9-4 · G19-3 — 긴 형식은 늘 연도) · 짧은 형식은 요일 없음
import { dateRangeText, dateText, dateTimeText } from "kriedombu-ui"

export const ok = [
  dateText("2026-10-12"),
  dateText("2026-10-12", { style: "numeric" }),
  dateText("2026-10-12", { style: "monthDay", weekday: true, today: null }),
  dateText("2026-10-12", { style: "long", weekday: true }),
  dateRangeText("2026-12-29", "2027-01-04", {
    style: "monthDay",
    today: "2026-12-07",
  }),
  dateTimeText("2026-12-07T00:05:00Z", { style: "monthDay", weekday: true }),
  // 짧은 형식(G19-2) — 차트 축 · 툴팁 · 글 요약 · 기준 날과 다른 해만 연도(G19-3)
  dateText("2026-10-12", { style: "short" }),
  dateText("2025-12-29", { style: "short", today: "2026-12-08" }),
  dateRangeText("2026-11-16", "2026-11-22", { style: "short", today: null }),
]

export const blocked = [
  // @ts-expect-error 없는 형식(하이픈 「2026-10-12」은 쓰지 않음 — G9-7)
  dateText("2026-10-12", { style: "dash" }),
  // @ts-expect-error 숫자 형식에 요일
  dateText("2026-10-12", { weekday: true }),
  // @ts-expect-error 숫자 형식에 기준 날
  dateText("2026-10-12", { style: "numeric", today: "2026-12-07" }),
  // @ts-expect-error 긴 형식에 기준 날(늘 연도가 있음)
  dateText("2026-10-12", { style: "long", today: "2026-12-07" }),
  // @ts-expect-error 시각 12 · 24 고르기는 없음(G9-8 — 12시간 하나 · 결정 162 G18-2)
  dateTimeText("2026-12-07T00:05:00Z", { hour12: false }),
  // @ts-expect-error 하이픈 형식은 없음(결정 162 G18-1)
  dateText("2026-10-12", { style: "iso" }),
  // @ts-expect-error 짧은 형식(축 글)에 요일
  dateText("2026-10-12", { style: "short", weekday: true }),
]
