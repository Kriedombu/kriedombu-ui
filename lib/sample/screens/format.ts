// 날짜 표기 — 서버 · 브라우저가 같은 결과를 내도록 시간대 없이(UTC) 계산한다. 기준일은 운영 설정값 today
const DAY = 86_400_000
const WEEK = "일월화수목금토"
const toUtc = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

export function addDays(iso: string, days: number): string {
  return new Date(toUtc(iso) + days * DAY).toISOString().slice(0, 10)
}

/** b - a (일) */
export function daysBetween(a: string, b: string): number {
  return Math.round((toUtc(b) - toUtc(a)) / DAY)
}

/** 2026-10-15 → 10월 15일(목) */
export function formatDate(iso: string): string {
  const d = new Date(toUtc(iso))
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${WEEK[d.getUTCDay()]})`
}

/** 끝나는 날까지 — 「오늘까지」 · 「내일까지」 · 「3일 남음」 · 「2일 지남」 */
export function dueLabel(today: string, due: string): string {
  const n = daysBetween(today, due)
  if (n === 0) return "오늘까지"
  if (n === 1) return "내일까지"
  return n > 1 ? `${n}일 남음` : `${-n}일 지남`
}

/** 주소의 값 하나(같은 이름이 여럿이면 첫째) */
export function one(v: string | string[] | undefined): string | undefined {
  return (Array.isArray(v) ? v[0] : v)?.trim() || undefined
}

export type SearchParams = Record<string, string | string[] | undefined>
