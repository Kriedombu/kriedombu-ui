// 날짜 글 — 보이는 꼴은 2026.11.25(05 여쭘-2), 값은 ISO
import {
  parseDate,
  parseTime,
  type CalendarDate,
  type Time,
} from "@internationalized/date"

import { ko } from "../copy/ko.ts"

/** 못 읽는 글은 null(어드민 form-fields.tsx:255-260) */
export function readDate(iso: string | null | undefined): CalendarDate | null {
  if (!iso) return null
  try {
    return parseDate(iso)
  } catch {
    return null
  }
}

/** 「2026-11-25」 → 「2026.11.25」. 못 읽으면 빈 글 */
export const dateText = (iso: string | null | undefined) =>
  readDate(iso)?.toString().replaceAll("-", ".") ?? ""

/** 「2026.11.25 - 2026.11.30」 — 한쪽만 있으면 그 쪽과 하이픈 */
export function dateRangeText(
  from: string | null | undefined,
  to: string | null | undefined
) {
  const a = dateText(from)
  const b = dateText(to)
  return a || b ? `${a} - ${b}`.trim() : ""
}

/** 「HH:MM」 — 못 읽는 글은 null */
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

/**
 * 「09:05」 → 「오전 9:05」(05 15). 못 읽으면 빈 글.
 * 런타임 ICU(Intl.DateTimeFormat)에 맡기지 않는다 — ICU · CLDR 판마다 글이 달라질 수 있고(CLDR 49의 한국어 날짜 「/」처럼)
 * 서버와 브라우저의 판이 다르면 서버 HTML과 첫 그림이 갈린다. 낱말은 문구(copy/ko.ts time.am · pm)
 */
export function timeText(text: string | null | undefined) {
  const t = readTime(text)
  if (!t) return ""
  const half = t.hour < 12 ? ko.time.am : ko.time.pm
  return `${half} ${t.hour % 12 || 12}:${String(t.minute).padStart(2, "0")}`
}
