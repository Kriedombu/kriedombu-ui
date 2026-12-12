// 날짜 · 시각 글 함수 테스트(누락 기능 G9 · 결정 161) — components/input/date-text.ts를 Node가 바로 읽는다(형 지우기 · 서버 없이)
//   ① 받는 값: 글 함수(dateText · dateRangeText · dateTimeText · timeText)가 앱이 가진 ISO 형식을 모두 읽는다 —
//      시각이 든 ISO를 빈 글로 내던 결함(G9 결함 1 · 원인 패턴 「글 함수가 칸 값 읽기(parseDate · parseTime)를 빌려 입력 꼴을 좁게 가정」)이 다시 생기지 않게
//   ② 형식: 판정 G9-1 … G9-8(docs/누락-기능-G-판정.md) 그대로
//   ③ 요일: 계산이 맞는지 따로 만든 계산(첼러 공식)과 1900-2100년 매달 1 · 15 · 끝날을 맞댄다(런타임 ICU를 기준으로 쓰지 않음 — 결정 121)
//   시간대: 함수는 UTC 계산만 한다 — 이 테스트는 TZ와 상관없이 같아야 한다(TZ=America/New_York · Asia/Seoul로도 돌려 봄)
import assert from "node:assert/strict"
import { test } from "node:test"

import {
  dateRangeText,
  dateText,
  dateTimeText,
  timeText,
} from "../components/input/date-text.ts"

/** 앱이 가진 ISO 형식 — 모두 서울 2026-12-07 오전 9:05(날짜만인 것은 그 날) */
const WITH_TIME = [
  "2026-12-07T00:05:00Z",
  "2026-12-07T00:05Z",
  "2026-12-07T00:05:00.123Z",
  "2026-12-07t00:05:00z",
  "2026-12-07T09:05:00+09:00",
  "2026-12-07T09:05:00+0900",
  "2026-12-07T09:05+09",
  "2026-12-06T19:05:00-05:00",
  "2026-12-07T09:05",
  "2026-12-07T09:05:00",
  "2026-12-07 09:05:00",
  " 2026-12-07T09:05:00+09:00 ",
]

test("① 시각이 든 ISO를 모든 글 함수가 읽음(결함 1)", () => {
  for (const v of WITH_TIME) {
    assert.equal(dateText(v), "2026.12.07", `dateText ${v}`)
    assert.equal(dateRangeText(v, v), "2026.12.07 - 2026.12.07", v)
    assert.equal(dateTimeText(v), "2026.12.07 오전 9:05", `dateTimeText ${v}`)
    assert.equal(timeText(v), "오전 9:05", `timeText ${v}`)
  }
})

test("① 날짜만 · 시각만", () => {
  assert.equal(dateText("2026-12-07"), "2026.12.07")
  assert.equal(dateTimeText("2026-12-07"), "2026.12.07", "시각 없으면 날짜만")
  assert.equal(timeText("2026-12-07"), "", "날짜만이면 시각 글 없음")
  assert.equal(timeText("09:05"), "오전 9:05")
  assert.equal(timeText("21:05:30"), "오후 9:05")
  assert.equal(dateText("09:05"), "", "시각만이면 날짜 글 없음")
})

test("① 서울로 계산 — 날이 넘어감 · 해가 넘어감", () => {
  assert.equal(dateTimeText("2026-12-06T15:30:00Z"), "2026.12.07 오전 12:30")
  assert.equal(dateTimeText("2026-12-31T16:20:00Z"), "2027.01.01 오전 1:20")
  assert.equal(dateTimeText("2026-02-28T15:00:00Z"), "2026.03.01 오전 12:00")
  assert.equal(dateTimeText("2028-02-28T15:00:00Z"), "2028.02.29 오전 12:00")
})

test("① 못 읽는 값은 빈 글", () => {
  for (const v of [
    null,
    undefined,
    "",
    "abc",
    "2026-13-01",
    "2026-02-29",
    "2026-04-31",
    "2026-1-5",
    "2026-12-07T24:00",
    "2026-12-07T09:60",
    "2026-12-07T09:05+25:00",
    "2026-12-07T",
    "12:5",
  ]) {
    assert.equal(dateText(v), "", `dateText ${v}`)
    assert.equal(dateTimeText(v), "", `dateTimeText ${v}`)
    assert.equal(timeText(v), "", `timeText ${v}`)
  }
  assert.equal(dateRangeText(null, ""), "")
  assert.equal(dateText("2028-02-29"), "2028.02.29", "윤년")
})

test("② G9-1 형식 셋 · G9-7 숫자 형식은 점", () => {
  assert.equal(dateText("2026-10-12"), "2026.10.12")
  assert.equal(dateText("2026-10-12", { style: "numeric" }), "2026.10.12")
  assert.equal(dateText("2026-10-12", { style: "monthDay" }), "10월 12일")
  assert.equal(dateText("2026-10-12", { style: "long" }), "2026년 10월 12일")
  assert.equal(
    dateText("0099-01-02"),
    "0099.01.02",
    "0-99년이 1900년대로 바뀌지 않음"
  )
})

test("② G9-2 · 3 요일은 켤 때만 · 괄호 앞 붙임", () => {
  assert.equal(
    dateText("2026-10-12", { style: "monthDay", weekday: true }),
    "10월 12일(월)"
  )
  assert.equal(
    dateText("2026-10-15", { style: "monthDay", weekday: true }),
    "10월 15일(목)"
  )
  assert.equal(
    dateText("2026-10-12", { style: "long", weekday: true }),
    "2026년 10월 12일(월)"
  )
  assert.equal(
    dateText("2026-12-07T15:30:00Z", { style: "monthDay", weekday: true }),
    "12월 8일(화)",
    "요일도 서울 날짜로"
  )
})

test("② G9-4 월일 형식은 기준 날과 다른 해만 연도", () => {
  const today = "2026-12-07"
  const md = (v, o = {}) => dateText(v, { style: "monthDay", today, ...o })
  assert.equal(md("2026-12-29"), "12월 29일")
  assert.equal(md("2027-01-04", { weekday: true }), "2027년 1월 4일(월)")
  assert.equal(md("2025-11-20"), "2025년 11월 20일")
  assert.equal(
    dateText("2027-01-04", { style: "monthDay" }),
    "1월 4일",
    "기준 날이 없으면 연도 없음"
  )
  assert.equal(
    dateText("2027-01-04", { style: "monthDay", today: "어제" }),
    "1월 4일",
    "못 읽는 기준 날은 없는 것과 같음"
  )
  assert.equal(
    dateText("2027-01-01", {
      style: "monthDay",
      today: "2026-12-31T16:00:00Z",
    }),
    "1월 1일",
    "기준 날도 서울 날짜로(UTC 12-31 16시 = 서울 2027-01-01)"
  )
})

test("② 기간 글은 같은 형식", () => {
  assert.equal(
    dateRangeText("2026-11-25", "2026-11-30"),
    "2026.11.25 - 2026.11.30"
  )
  assert.equal(
    dateRangeText("2026-12-29", "2027-01-04", {
      style: "monthDay",
      today: "2026-12-07",
    }),
    "12월 29일 - 2027년 1월 4일"
  )
  assert.equal(dateRangeText("2026-11-25", null), "2026.11.25 -")
  assert.equal(dateRangeText(undefined, "2026-11-30"), "- 2026.11.30")
})

test("② G9-8 날짜 + 시각은 12시간", () => {
  assert.equal(
    dateTimeText("2026-12-07T09:05:00+09:00"),
    "2026.12.07 오전 9:05"
  )
  assert.equal(dateTimeText("2026-12-07T12:00"), "2026.12.07 오후 12:00")
  assert.equal(dateTimeText("2026-12-07T00:00"), "2026.12.07 오전 12:00")
  assert.equal(dateTimeText("2026-12-07T23:59"), "2026.12.07 오후 11:59")
  assert.equal(
    dateTimeText("2026-10-12T14:30", { style: "monthDay", weekday: true }),
    "10월 12일(월) 오후 2:30"
  )
})

test("② G19-1 · 3 짧은 형식은 숫자 형식에서 연도만 뺀 것 · 기준 날과 다른 해만 숫자 형식", () => {
  const today = "2026-12-08"
  const sh = (v, o = {}) => dateText(v, { style: "short", ...o })
  assert.equal(sh("2026-10-12"), "10.12")
  assert.equal(sh("2026-01-05"), "01.05", "숫자 형식처럼 두 자리")
  assert.equal(sh("2026-10-12", { today }), "10.12", "같은 해")
  assert.equal(sh("2025-12-29", { today }), "2025.12.29", "다른 해")
  assert.equal(sh("2027-01-04", { today }), "2027.01.04", "다음 해")
  assert.equal(sh("2025-12-29"), "12.29", "기준 날이 없으면 연도 없음")
  assert.equal(
    sh("2025-12-29", { today: "어제" }),
    "12.29",
    "못 읽는 기준 날은 없는 것과 같음"
  )
  assert.equal(
    sh("2026-12-31T16:00:00Z", { today: "2026-12-31" }),
    "2027.01.01",
    "값도 서울 날짜로(UTC 12-31 16시 = 서울 2027-01-01)"
  )
  assert.equal(
    dateTimeText("2026-10-12T14:30", { style: "short" }),
    "10.12 오후 2:30",
    "날짜 + 시각도 같은 형식"
  )
})

test("② G19-4 툴팁 · 글 요약 기간 글 「11.16 - 11.22」(하이픈 · 끝마다 연도 규칙)", () => {
  const o = { style: "short", today: "2026-12-08" }
  assert.equal(dateRangeText("2026-11-16", "2026-11-22", o), "11.16 - 11.22")
  assert.equal(
    dateRangeText("2025-12-29", "2026-01-04", { ...o, today: "2026-01-19" }),
    "2025.12.29 - 01.04",
    "해를 넘는 주 — 다른 해 끝만 연도"
  )
  assert.equal(dateRangeText("2026-11-16", null, o), "11.16 -")
})

/** 첼러 공식(그레고리력) — 0 = 일요일 */
function zeller(y, m, d) {
  if (m < 3) {
    m += 12
    y -= 1
  }
  const k = y % 100
  const j = Math.floor(y / 100)
  const h =
    (d +
      Math.floor((13 * (m + 1)) / 5) +
      k +
      Math.floor(k / 4) +
      Math.floor(j / 4) +
      5 * j) %
    7
  return (h + 6) % 7
}

test("③ 요일 셈 = 첼러 공식(1900-2100 · 매달 1 · 15 · 끝날)", () => {
  const W = "일월화수목금토"
  const end = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate()
  let n = 0
  for (let y = 1900; y <= 2100; y++)
    for (let m = 1; m <= 12; m++)
      for (const d of [1, 15, end(y, m)]) {
        const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`
        const got = dateText(iso, { style: "monthDay", weekday: true })
        assert.equal(got, `${m}월 ${d}일(${W[zeller(y, m, d)]})`, iso)
        n++
      }
  assert.ok(n > 7000)
})
