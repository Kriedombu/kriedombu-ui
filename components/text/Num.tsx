"use client"

// 86 숫자 글 · 빈 값(명세 60의 86) — 숫자 폭을 고르게(tabular-nums), 빈 값은 「—」를 보이고 「값 없음」을 읽는다
// 견본은 역할 없는 span에 aria-label을 달았으나 ARIA가 금해 숨은 글로 바꿨다([만든 쪽])
import type { ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type NumProps = DomProps & {
  /** 앱이 쉼표까지 만든 글 */
  children: ReactNode
  /** 표의 열쇠 값만 600 */
  isStrong?: boolean
}

export function Num({ children, isStrong = false, ...rest }: NumProps) {
  return (
    <span
      {...domProps(rest)}
      data-slot="num"
      data-strong={isStrong ? "" : undefined}
      className="kui-num"
    >
      {children}
    </span>
  )
}

export type EmptyValueProps = DomProps & {
  /** 읽는 글 — 기본 empty.value. 뜻이 있는 빈 값(없음 · 해당 없음)은 이 부품 대신 그 글을 적는다 */
  label?: string
}

export function EmptyValue({ label, ...rest }: EmptyValueProps) {
  const copy = useCopy()
  return (
    <span
      {...domProps(rest)}
      data-slot="empty-value"
      className="kui-empty-value"
    >
      <span aria-hidden="true">{copy.emptyValue}</span>
      <span className="kui-sr-only">{label ?? copy.empty.value}</span>
    </span>
  )
}
