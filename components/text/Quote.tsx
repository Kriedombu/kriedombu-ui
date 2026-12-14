"use client"

// 119 인용 글(명세 60의 119 · 05 60-15) — 원문에서 옮긴 글과 그 위치로 가는 링크. 왼쪽 테두리 하나(6A)
// 원문이 사라지면 글이 흐리고 링크가 없으며 이유 글(기본 quote.gone, 앱이 goneText로)을 보인다
// 원본: 대런에 없음 · 데모 데모.jsx:56 · 189 · 컴포넌트.css:148
import type { ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { TextLink } from "../nav/TextLink.tsx"

export type QuoteSource = {
  /** 「3페이지 원문 보기」 */
  label: string
  href?: string
  /** 그 위치로 가는 일(PDF 페이지 · 앵커) — 앱 */
  onPress?: () => void
}

export type QuoteProps = DomProps & {
  children: ReactNode
  source?: QuoteSource
  /** 원문이 사라진 때 */
  isGone?: boolean
  /** 원문이 사라진 이유 */
  goneText?: ReactNode
}

export function Quote({
  children,
  source,
  isGone = false,
  goneText,
  ...rest
}: QuoteProps) {
  const copy = useCopy()
  const from = (() => {
    if (!source) return null
    if (isGone) return <span>{source.label}</span>
    if (source.href)
      return (
        <TextLink href={source.href} tone="inherit" isStandalone>
          {source.label}
        </TextLink>
      )
    if (source.onPress)
      return (
        <button
          type="button"
          className="kui-quote-button"
          onClick={source.onPress}
        >
          {source.label}
        </button>
      )
    return <span>{source.label}</span>
  })()
  return (
    <blockquote
      {...domProps(rest, "quote")}
      data-gone={isGone ? "" : undefined}
      className="kui-quote"
    >
      <div className="kui-quote-text">{children}</div>
      {(from || isGone) && (
        <footer className="kui-quote-source">
          {from}
          {from && isGone && <SrGap />}
          {isGone && <span>{goneText ?? copy.quote.gone}</span>}
        </footer>
      )}
    </blockquote>
  )
}
