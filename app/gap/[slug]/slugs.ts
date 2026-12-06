// 빈틈 G 판정 쪽 주소(결정 160 ③) — 서버 쪽(page.tsx)이 읽는 값이라 "use client" 파일 밖에 둔다
export const GAP_SLUGS = [
  "g1",
  "g2",
  "g14",
  "g3",
  "g4",
  "g5",
  "g6",
  "g7",
  "g8",
  "g9",
  "g10",
  "g11",
  "g12",
] as const
export type GapSlug = (typeof GAP_SLUGS)[number]

/** 주소 질의 — 후보 · 판정 항목 값(?k=v). 모르는 값은 각 쪽의 기본 */
export type GapQuery = Record<string, string | undefined>
