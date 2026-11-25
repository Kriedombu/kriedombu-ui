"use client"

// 116 오류 요약 — 대런 어드민 error-summary.tsx. 제출 뒤 초점은 앱이 ref로 준다(다음 프레임)
import { useId, type MouseEvent, type Ref } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { AlertFrame } from "./Alert.tsx"

export type ErrorSummaryItem = {
  key: string
  label: string
  message: string
  /** 칸의 앵커(#id) — 자바스크립트 없이도 칸으로 간다 */
  href: string
}
export type ErrorSummaryProps = DomProps & {
  ref?: Ref<HTMLDivElement>
  items: readonly ErrorSummaryItem[]
  title?: string
  hint?: string
  /** 그 칸에 초점 — 없으면 href의 요소로 */
  onGo?: (key: string) => void
}

const FOCUSABLE =
  'input:not([type="hidden"]):not(:disabled),textarea:not(:disabled),select:not(:disabled),button:not(:disabled),[tabindex]:not([tabindex="-1"])'

/** 앵커의 요소 — 묶음이면 안의 눌리는 요소 */
function go(href: string) {
  const el = document.getElementById(decodeURIComponent(href.slice(1)))
  if (!el) return
  const to =
    el.querySelector<HTMLElement>("[data-focus-target]") ??
    (el.matches(FOCUSABLE) ? el : el.querySelector<HTMLElement>(FOCUSABLE)) ??
    el
  // 고정 머리글 · 아래 막대에 가리지 않게 — scroll-padding을 지키는 길로
  to.focus({ preventScroll: true })
  ;(to.closest("[data-invalid][data-slot]") ?? to).scrollIntoView({
    block: "nearest",
  })
}

export function ErrorSummary({
  ref,
  items,
  title,
  hint,
  onGo,
  ...rest
}: ErrorSummaryProps) {
  const copy = useCopy()
  const titleId = useId()
  if (!items.length) return null
  const onClick = (e: MouseEvent, it: ErrorSummaryItem) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (onGo) onGo(it.key)
    else go(it.href)
  }
  return (
    <div
      {...domProps(rest)}
      ref={ref}
      data-slot="error-summary"
      role="group"
      tabIndex={-1}
      aria-labelledby={titleId}
      className="kui-error-summary"
    >
      <AlertFrame
        tone="danger"
        titleId={titleId}
        title={title ?? copy.errorSummary.title(items.length)}
        description={hint ?? copy.errorSummary.hint}
      >
        <ul className="kui-alert-list">
          {items.map((it) => (
            <li key={it.key}>
              <a
                href={it.href}
                onClick={(e) => onClick(e, it)}
                className="kui-error-summary-link"
              >
                {copy.errorSummary.item(it.label, it.message)}
              </a>
            </li>
          ))}
        </ul>
      </AlertFrame>
    </div>
  )
}
