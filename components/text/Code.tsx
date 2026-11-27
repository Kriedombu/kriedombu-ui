// 112 코드 글 · 글쇠(명세 60의 112 · 05 60-13) — Code는 바탕 없이 고정폭, Kbd는 HeroUI Kbd에 1px 투명 테두리(강제 색에서 보임)
// 원본: 웹 app/globals.css:271-273 · 견본 견본.jsx:190
import { Kbd as HeroKbd } from "@heroui/react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type CodeProps = DomProps & {
  children: string
  /** 고정폭 글꼴의 넓은 한글 빈칸을 좁힌다(word-spacing -0.32em) */
  isKorean?: boolean
}

export function Code({ children, isKorean = false, ...rest }: CodeProps) {
  return (
    <code
      {...domProps(rest)}
      data-slot="code"
      data-korean={isKorean ? "" : undefined}
      className="kui-code"
    >
      {children}
    </code>
  )
}

export type KbdProps = DomProps & { children: string }

export function Kbd({ children, ...rest }: KbdProps) {
  return (
    <HeroKbd {...domProps(rest)} data-slot="kbd" className="kui-kbd">
      {children}
    </HeroKbd>
  )
}
