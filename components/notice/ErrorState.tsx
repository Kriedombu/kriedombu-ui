"use client"

// 68 오류 · 없음 · 권한 — 대런 어드민 error-frame.tsx(page) · problem-body.tsx(block). 메시지 · 스택 · 코드값은 보이지 않는다
import type { ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type ErrorStateProps = DomProps & {
  /** page 가운데 한 장 · block 카드나 셸 안(왼쪽 + 점선) */
  variant?: "page" | "block"
  code?: string | number
  title?: string
  description?: string
  /** 뒤로(테두리) → 다시 시도 · 홈으로(주) */
  actions?: ReactNode
  level?: 1 | 2 | 3 | 4 | 5 | 6
  /** 나중에 생긴 실패면 role="alert" */
  live?: boolean
}

export function ErrorState({
  variant = "block",
  code,
  title,
  description,
  actions,
  level = variant === "page" ? 1 : 2,
  live = false,
  ...rest
}: ErrorStateProps) {
  const copy = useCopy().errorState
  const key = code === undefined ? undefined : String(code)
  const known =
    key === "404" || key === "403" || key === "500" ? copy[key] : undefined
  const text = description ?? known?.description
  const Title = `h${level}` as const
  return (
    <section
      {...domProps(rest)}
      data-slot="error-state"
      data-variant={variant}
      role={live ? "alert" : undefined}
      className="kui-error"
    >
      <div className="kui-error-in">
        {key && (
          <p className="kui-error-code" aria-hidden="true">
            {key}
          </p>
        )}
        <Title className="kui-error-title">
          {key && <span className="kui-sr-only">{copy.prefix(key)}</span>}
          {title ?? known?.title ?? copy.unknown}
        </Title>
        {text && <p className="kui-error-text">{text}</p>}
        {actions && <div className="kui-error-actions">{actions}</div>}
      </div>
    </section>
  )
}
