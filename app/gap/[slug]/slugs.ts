// 빈틈 G15–G27 판정 쪽 주소(액션플랜-빈틈G15-G27 ③) — 서버 쪽(page.tsx)이 읽는 값이라 "use client" 파일 밖에 둔다
export const GAP_SLUGS = [
  "g15",
  "g16",
  "g17",
  "g18",
  "g19",
  "g20",
  "g21",
  "g22",
  "g23",
  "g24",
  "g25",
  "g26",
  "g27",
] as const
export type GapSlug = (typeof GAP_SLUGS)[number]

/** 주소 질의 — 후보 · 판정 항목 값(?k=v). 모르는 값은 각 쪽의 기본 */
export type GapQuery = Record<string, string | undefined>
