// 날짜 글 — 보이는 꼴은 2026.11.25(05 여쭘-2), 값은 ISO
import {
  parseDate,
  parseTime,
  type CalendarDate,
  type Time,
} from "@internationalized/date"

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

/** 「09:05」 → 「오전 9:05」. 못 읽으면 빈 글 */
export function timeText(text: string | null | undefined) {
  const t = readTime(text)
  if (!t) return ""
  return new Intl.DateTimeFormat("ko-KR", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(Date.UTC(2000, 0, 1, t.hour, t.minute))
}
