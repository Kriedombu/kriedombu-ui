// 템플릿 · 셸 없는 템플릿(로그인 · 전체 페이지 안내처럼 헤더 · 사이드바 없이) — 영역 main 하나(D10 ④)
// main id="main" · tabIndex -1 하나(4.9 「화면에 main 하나 · h1 하나」) · 바탕은 페이지 바탕(--page, 없으면 --background)
// 안에는 FocusPage(가운데 한 장)나 ErrorState variant="page"(전체 페이지 안내 — 68)를 둔다
// 근거: 70 화면6 · 4A 「셸 밖 전체 높이 템플릿」 · Atlassian navigation-system(Main 슬롯)
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type PlainFrameProps = DomProps & {
  children: ReactNode
}

/** 셸 없는 템플릿 */
export function PlainFrame({ children, ...rest }: PlainFrameProps) {
  return (
    <main
      {...domProps(rest, "plain-frame")}
      id="main"
      tabIndex={-1}
      className="kui-plain-frame"
    >
      {children}
    </main>
  )
}
