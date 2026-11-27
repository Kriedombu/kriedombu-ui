import type { CSSProperties } from "react"

/** 칸을 여럿 늘어놓는 견본 — 240부터 한 열 */
export const COLS: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(240px, 100%), 1fr))",
  gap: 12,
  alignItems: "start",
  minWidth: 0,
}

/** 견본의 칸 격자(.st — 240부터 한 열 · 사이 16)와 같은 것 — 그림 비교 짝을 견본과 같은 폭으로 놓는 자리 */
export const ST: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
  gap: 16,
  alignItems: "start",
}

/** 견본의 판(.panel — 부품.css:34 안쪽 --card-p · 선 1 separator · 모서리 --card-r) — 견본 13+처럼 판 안에 둔 짝 */
export const PANEL: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  padding: "var(--kui-card-p)",
  border: "1px solid var(--separator)",
  borderRadius: "var(--kui-card-r)",
  background: "var(--surface)",
}
