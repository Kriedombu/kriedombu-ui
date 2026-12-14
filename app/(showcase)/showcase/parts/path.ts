import { REVIEW_MODE } from "../../../_review/mode"

/** 공개 미리보기의 컴포넌트 목록 주소(결정 206) — 일반 빌드는 /parts(next.config rewrites → /showcase/parts) ·
 * 개발 서버 · 검토 빌드는 rewrites가 없어 /showcase/parts 그대로. rewrites 조건(개발 서버이거나 NEXT_PUBLIC_REVIEW=1)과 REVIEW_MODE가 같다 */
export const PARTS_PATH = REVIEW_MODE ? "/showcase/parts" : "/parts"

/** 조건 → 주소. 빈 값은 빼고, 순서는 layer · group · q */
export function partsHref(s: { layer?: string; group?: string; q?: string }) {
  const p = new URLSearchParams()
  if (s.layer) p.set("layer", s.layer)
  if (s.group) p.set("group", s.group)
  if (s.q) p.set("q", s.q)
  const qs = p.toString()
  return qs ? `${PARTS_PATH}?${qs}` : PARTS_PATH
}
