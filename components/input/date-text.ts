// 날짜 글 — 보이는 꼴은 2026.11.25(05 여쭘-2), 값은 ISO
import { parseDate, type CalendarDate } from "@internationalized/date"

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
