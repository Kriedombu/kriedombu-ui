import type { CSSProperties } from "react"

/** 셀을 여럿 늘어놓는 데모 — 240부터 한 열 */
export const COLS: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(240px, 100%), 1fr))",
  gap: 12,
  alignItems: "start",
  minWidth: 0,
}

/** 데모의 셀 그리드(.st — 240부터 한 열 · 사이 16)와 같은 것 — 스크린샷 비교 짝을 데모와 같은 너비로 놓는 위치 */
export const ST: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
  gap: 16,
  alignItems: "start",
}

/** 데모의 패널(.panel — 컴포넌트.css:34 안쪽 --card-p · 선 1 separator · radius --card-r) — 데모 13+처럼 패널 안에 둔 짝 */
export const PANEL: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  padding: "var(--kui-card-p)",
  border: "1px solid var(--separator)",
  borderRadius: "var(--kui-card-r)",
  background: "var(--surface)",
}
