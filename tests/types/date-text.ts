// 날짜 글 꼴의 형(빈틈 G9 · 결정 161) — 막혀야 하는 쓰임이 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
// 꼴은 셋으로 닫혀 있고(G9-1) · 숫자 꼴은 요일 · 기준 날을 받지 않으며 · 기준 날은 월일 꼴만(G9-4 — 긴 꼴은 늘 연도)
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
]

export const blocked = [
  // @ts-expect-error 없는 꼴(하이픈 「2026-10-12」은 쓰지 않음 — G9-7)
  dateText("2026-10-12", { style: "dash" }),
  // @ts-expect-error 숫자 꼴에 요일
  dateText("2026-10-12", { weekday: true }),
  // @ts-expect-error 숫자 꼴에 기준 날
  dateText("2026-10-12", { style: "numeric", today: "2026-12-07" }),
  // @ts-expect-error 긴 꼴에 기준 날(늘 연도가 있음)
  dateText("2026-10-12", { style: "long", today: "2026-12-07" }),
  // @ts-expect-error 시각 12 · 24 고르기는 없음(G9-8 — 12시간 하나)
  dateTimeText("2026-12-07T00:05:00Z", { hour12: false }),
]
