import type { ReactNode } from "react"

import { Showcase } from "../_showcase/shell"

/** 문서 사이트(쇼케이스 재설계 — 설계 2판)의 영역 여섯 · 검색 결과 — 셸은 app/_showcase */
export default function DocsLayout({ children }: { children: ReactNode }) {
  return <Showcase>{children}</Showcase>
}
