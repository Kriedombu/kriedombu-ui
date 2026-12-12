// 상세 → 목록 돌아가기 — 목록의 링크가 붙인 from을 검사해 쓴다. 같은 출처 · 허용한 경로만(어드민 lib/list-back.ts)
export const FROM_PARAM = "from"

/** 돌아올 주소 */
export function listBack(
  raw: string | string[] | undefined,
  fallback: string,
  allow: readonly string[] = [fallback]
): string {
  const v = Array.isArray(raw) ? raw[0] : raw
  if (!v || v.length > 500 || !v.startsWith("/") || v.startsWith("//"))
    return fallback
  if (/[\\\s]/.test(v)) return fallback
  let u: URL
  try {
    u = new URL(v, "http://list.invalid")
  } catch {
    return fallback
  }
  if (u.origin !== "http://list.invalid" || !allow.includes(u.pathname))
    return fallback
  return u.pathname + u.search
}

/** 상세로 갈 주소 — 지금 목록에 조건이 있으면 from으로 포함한다 */
export function withFrom(href: string, path: string, query: string): string {
  if (!query || href.includes("?")) return href
  return `${href}?${FROM_PARAM}=${encodeURIComponent(`${path}?${query}`)}`
}
