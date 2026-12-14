// 명세 · 매니페스트 글의 `코드` 조각을 Code로 — 나머지는 글 그대로
import { Fragment } from "react"

import { Code } from "kriedombu-ui"

export function Rich({ children }: { children: string }) {
  return children
    .split(/`([^`]+)`/)
    .map((t, i) =>
      i % 2 ? <Code key={i}>{t}</Code> : <Fragment key={i}>{t}</Fragment>
    )
}
