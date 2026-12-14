/** 공개 미리보기의 컴포넌트 목록 주소(결정 206) — 실제 경로 app/(showcase)/parts(개발 서버 · 검토 빌드 · 일반 빌드 모두 /parts).
 * rewrites로 두지 않는다: 일반 빌드 rewrites(/parts → /showcase/parts)는 응답 x-nextjs-rewritten-query가 비어
 * 클라이언트 라우터가 /parts?layer=… 를 /parts 와 같은 캐시로 보고 목록을 바꾸지 않았다(Next 16.5 실측 · 결정 206 고침) */
export const PARTS_PATH = "/parts"

/** 조건 → 주소. 빈 값은 빼고, 순서는 layer · group · q */
export function partsHref(s: { layer?: string; group?: string; q?: string }) {
  const p = new URLSearchParams()
  if (s.layer) p.set("layer", s.layer)
  if (s.group) p.set("group", s.group)
  if (s.q) p.set("q", s.q)
  const qs = p.toString()
  return qs ? `${PARTS_PATH}?${qs}` : PARTS_PATH
}
