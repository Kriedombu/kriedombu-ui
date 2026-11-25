import type { CSSProperties } from "react"

/** 칸을 여럿 늘어놓는 견본 — 240부터 한 열 */
export const COLS: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(240px, 100%), 1fr))",
  gap: 12,
  alignItems: "start",
  minWidth: 0,
}
