import type { ReactNode } from "react"

import { ShowcaseFrame } from "../_showcase/frame"

/** 공개 미리보기 쇼케이스(결정 202 · 203) — 셸은 app/_showcase/frame.tsx(상세 /parts/<slug> 와 함께 씀 · 결정 207) */
export default function ShowcaseLayout({ children }: { children: ReactNode }) {
  return <ShowcaseFrame>{children}</ShowcaseFrame>
}
