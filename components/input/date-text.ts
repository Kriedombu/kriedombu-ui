// 날짜 · 시각 글 — 보이는 형식은 시스템이 닫는다(규칙 27 · 누락 기능 G9 · 결정 161), 값은 ISO
//   형식 넷(G9-1 — Atlassian full · long · medium · CLDR dateStyle처럼 길이 단계로 닫음 · 결정 162 G19-2가 넓힘):
//     numeric 「2026.10.12」(기본 — 05 여쭘-2 · 어드민도 점 · G9-7) · monthDay 「10월 12일」 · long 「2026년 10월 12일」
//     short 「10.12」(차트 축 · 툴팁 · 글 요약 — 숫자 형식에서 연도만 뺀 것 · G19-1)
//   요일은 쓰는 쪽이 켬(G9-2) · 괄호 앞 붙임 「10월 12일(월)」(G9-3) · 월일 · 짧은 형식의 연도는 기준 날(today)과 다른 해만(G9-4 · G19-3)
//   날짜 + 시각은 12시간 「2026.12.07 오전 9:05」(G9-8 — timeText 형식). 하이픈 「2026-10-12」 · 24시간 「09:00」은 내지 않음(결정 162 G18)
// 런타임 ICU(Intl.DateTimeFormat)에 맡기지 않는다 — ICU · CLDR 버전마다 글이 달라질 수 있고(CLDR 49의 한국어 날짜 「/」처럼)
// 서버와 브라우저의 버전이 다르면 서버 HTML과 첫 렌더가 갈린다(결정 121). 낱말은 문구(copy/ko.ts date · time), 계산은 여기
import {
  parseDate,
  parseTime,
  type CalendarDate,
  type Time,
} from "@internationalized/date"

import { ko } from "../copy/ko.ts"

/** 필드 값 읽기 — 「2026-11-25」 형식만(DateField 값). 못 읽는 글은 null(어드민 form-fields.tsx:255-260) */
export function readDate(iso: string | null | undefined): CalendarDate | null {
  if (!iso) return null
  try {
    return parseDate(iso)
  } catch {
    return null
  }
}

/** 필드 값 읽기 — 「HH:MM」 형식만(TimeField 값). 못 읽는 글은 null */
export function readTime(text: string | null | undefined): Time | null {
  if (!text) return null
  try {
    return parseTime(text)
  } catch {
    return null
  }
}

/** Time → 「HH:MM」 */
export const writeTime = (t: Time) => t.toString().slice(0, 5)

// ── 글 함수가 받는 값 ─────────────────────────────────────
// 필드 값 읽기(readDate · readTime)는 필드가 쓰는 형식 하나만 받는다(필드는 받은 형식으로 다시 써 내므로). 글 함수는 보여 주기만 하므로
// 앱이 가진 ISO 형식을 모두 받는다 — 날짜만 · 시각만 · 날짜 + 시각(시간대 표시 없음 · Z · ±hh:mm). 시각이 든 값을 빈 글로 내던 결함(누락 기능 G9 결함 1)

type Moment = {
  y: number
  m: number
  d: number
  /** 시각이 든 값만 */
  time?: { h: number; min: number }
}

/** 서울 — IANA Asia/Seoul은 1988년 뒤 서머타임이 없어 +09:00 고정 계산과 같다(시간대 데이터 · ICU 없이 계산) */
const SEOUL_MIN = 9 * 60

const DATE = String.raw`(\d{4})-(\d{2})-(\d{2})`
const CLOCK = String.raw`(\d{2}):(\d{2})(?::(\d{2})(?:[.,]\d+)?)?`
const ZONE = String.raw`(Z|[+-]\d{2}(?::?\d{2})?)`
/** 날짜만 · 날짜 + 시각(T 또는 빈칸 — RFC 3339 5.6) · 끝 시간대는 있어도 없어도 */
const DATE_RE = new RegExp(`^${DATE}(?:[T ]${CLOCK}${ZONE}?)?$`, "i")
/** 시각만 — 「09:05」 · 「09:05:30」(TimeField 값 형식) */
const TIME_RE = new RegExp(`^${CLOCK}$`)

const daysIn = (y: number, m: number) =>
  m === 2
    ? (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
      ? 29
      : 28
    : [4, 6, 9, 11].includes(m)
      ? 30
      : 31

const isDay = (y: number, m: number, d: number) =>
  m >= 1 && m <= 12 && d >= 1 && d <= daysIn(y, m)
const isClock = (h: number, min: number, s: number) =>
  h <= 23 && min <= 59 && s <= 59

/** 그날 0시(UTC 계산 — 0-99년이 1900년대로 바뀌지 않게 setUTCFullYear) */
function utcDay(y: number, m: number, d: number) {
  const t = new Date(0)
  t.setUTCFullYear(y, m - 1, d)
  return t
}

/** 시간대 글 → 분(Z = 0 · 「+09:00」 · 「+0900」 · 「+09」). 시간대가 없으면 null */
function zoneMinutes(z: string | undefined): number | null {
  if (!z) return null
  if (z.toUpperCase() === "Z") return 0
  const sign = z[0] === "-" ? -1 : 1
  const digits = z.slice(1).replace(":", "")
  const h = Number(digits.slice(0, 2))
  const min = Number(digits.slice(2) || "0")
  return h > 23 || min > 59 ? NaN : sign * (h * 60 + min)
}

/** 글 함수가 받는 값을 읽음 — 못 읽으면 null. 시간대가 든 값은 서울 날짜 · 시각으로 */
function readMoment(value: string | null | undefined): Moment | null {
  if (!value) return null
  const a = DATE_RE.exec(value.trim())
  if (!a) return null
  const [y, m, d] = [Number(a[1]), Number(a[2]), Number(a[3])]
  if (!isDay(y, m, d)) return null
  if (a[4] === undefined) return { y, m, d }
  const [h, min, s] = [Number(a[4]), Number(a[5]), Number(a[6] ?? "0")]
  if (!isClock(h, min, s)) return null
  const zone = zoneMinutes(a[7])
  if (zone === null) return { y, m, d, time: { h, min } }
  if (Number.isNaN(zone)) return null
  // 그 시각의 UTC → 서울
  const at = utcDay(y, m, d)
  at.setUTCMinutes(h * 60 + min - zone + SEOUL_MIN)
  return {
    y: at.getUTCFullYear(),
    m: at.getUTCMonth() + 1,
    d: at.getUTCDate(),
    time: { h: at.getUTCHours(), min: at.getUTCMinutes() },
  }
}

/** 시각만 읽음 — 「09:05」 형식이거나 시각이 든 날짜 값. 날짜만이면 null */
function readClock(
  value: string | null | undefined
): { h: number; min: number } | null {
  if (!value) return null
  const t = TIME_RE.exec(value.trim())
  if (t) {
    const [h, min, s] = [Number(t[1]), Number(t[2]), Number(t[3] ?? "0")]
    return isClock(h, min, s) ? { h, min } : null
  }
  return readMoment(value)?.time ?? null
}

// ── 형식 ────────────────────────────────────────────────

/** 날짜 형식 — numeric 「2026.10.12」 · monthDay 「10월 12일」 · long 「2026년 10월 12일」(G9-1) · short 「10.12」(G19-2) */
export type DateTextStyle = "numeric" | "monthDay" | "long" | "short"

/**
 * 날짜 글의 형식(G9-1 · 2 · 4 · G19-2 · 3) — 형식마다 받는 것을 형으로 닫는다.
 * 숫자 형식은 요일 · 기준 날을 받지 않고, 기준 날은 월일 · 짧은 형식만(긴 형식은 늘 연도가 있다). 짧은 형식은 요일을 받지 않는다(축 글)
 */
export type DateTextOptions =
  | { style?: "numeric"; weekday?: never; today?: never }
  | {
      style: "monthDay"
      /** 요일 「(월)」을 붙임 — 일정 · 가까운 날 · 다른 날과의 관계를 볼 때(G9-2) */
      weekday?: boolean
      /**
       * 기준 날(ISO — 보통 앱이 서버 시각 하나로 정한 오늘). 이 날과 다른 해이면 연도를 붙인다(G9-4).
       * 주지 않거나 못 읽으면 연도를 붙이지 않는다 — 컴포넌트는 시계를 보지 않는다(DueText 관례)
       */
      today?: string | null
    }
  | {
      style: "long"
      /** 요일 「(월)」을 붙임(G9-2) */
      weekday?: boolean
      today?: never
    }
  | {
      /**
       * 짧은 형식 「10.12」 — 차트 축 글 · 툴팁 · 글 요약의 기간(「11.16 - 11.22」 — dateRangeText). 숫자 형식에서 연도만 뺀 것(G19-1)
       */
      style: "short"
      weekday?: never
      /**
       * 기준 날(ISO). 이 날과 다른 해이면 숫자 형식 「2025.12.29」로 낸다(G19-3 — G9-4와 한 식).
       * 주지 않거나 못 읽으면 연도를 붙이지 않는다 — 컴포넌트는 시계를 보지 않는다
       */
      today?: string | null
    }

const pad = (n: number) => String(n).padStart(2, "0")

const numericText = (v: Moment) =>
  `${String(v.y).padStart(4, "0")}.${pad(v.m)}.${pad(v.d)}`

function dayText(v: Moment, options: DateTextOptions | undefined): string {
  const o = options ?? {}
  const c = ko.date
  let text: string
  if (o.style === "monthDay") {
    const ref = readMoment(o.today)
    text = ref && ref.y !== v.y ? c.long(v.y, v.m, v.d) : c.monthDay(v.m, v.d)
  } else if (o.style === "long") text = c.long(v.y, v.m, v.d)
  else if (o.style === "short") {
    const ref = readMoment(o.today)
    return ref && ref.y !== v.y ? numericText(v) : `${pad(v.m)}.${pad(v.d)}`
  } else return numericText(v)
  if (!o.weekday) return text
  const w = c.weekdays[utcDay(v.y, v.m, v.d).getUTCDay()] ?? ""
  return c.withWeekday(text, w)
}

const clockText = (t: { h: number; min: number }) =>
  `${t.h < 12 ? ko.time.am : ko.time.pm} ${t.h % 12 || 12}:${pad(t.min)}`

/**
 * 날짜 글. 기본은 숫자 형식 「2026.10.12」(규칙 27), options로 월일 · 긴 형식 · 짧은 형식(차트 축 「10.12」) · 요일 · 기준 날.
 * 받는 값: 「2026-10-12」 · 「2026-10-12T09:05」(적힌 그대로) · 「2026-10-12T00:05:00Z」 · 「…+09:00」(서울 날짜로). 못 읽으면 빈 글
 */
export function dateText(
  value: string | null | undefined,
  options?: DateTextOptions
): string {
  const v = readMoment(value)
  return v ? dayText(v, options) : ""
}

/**
 * 기간 글 「2026.11.25 - 2026.11.30」 — 형식은 dateText와 같음(짧은 형식이면 툴팁 · 글 요약의 「11.16 - 11.22」 — G19-4 · 규칙 4.13 하이픈).
 * 한쪽만 있으면 그 쪽과 하이픈
 */
export function dateRangeText(
  from: string | null | undefined,
  to: string | null | undefined,
  options?: DateTextOptions
): string {
  const a = dateText(from, options)
  const b = dateText(to, options)
  return a || b ? `${a} - ${b}`.trim() : ""
}

/**
 * 날짜 + 시각 글 「2026.12.07 오전 9:05」(G9-8 — 시각은 timeText와 같은 12시간). 날짜 형식은 dateText와 같다.
 * 시각이 없는 값(「2026-12-07」)은 날짜만. 못 읽으면 빈 글
 */
export function dateTimeText(
  value: string | null | undefined,
  options?: DateTextOptions
): string {
  const v = readMoment(value)
  if (!v) return ""
  const day = dayText(v, options)
  return v.time ? `${day} ${clockText(v.time)}` : day
}

/**
 * 시각 글 「09:05」 → 「오전 9:05」(05 15). 시각이 든 날짜 값도 받는다(시간대가 있으면 서울 시각). 못 읽거나 날짜만이면 빈 글
 */
export function timeText(value: string | null | undefined): string {
  const t = readClock(value)
  return t ? clockText(t) : ""
}
