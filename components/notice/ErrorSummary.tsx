"use client"

// 116 오류 요약 — 대런 어드민 error-summary.tsx. 제출 뒤 포커스는 앱이 ref로 준다(다음 프레임)
// 항목은 75 TextLink(둘레 글색 · 혼자 선 링크 — 눌리는 높이 24). 크기 · 띄움은 요약의 목록 글을 따른다(notice.css)
import { useId, type MouseEvent, type Ref } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { TextLink } from "../nav/TextLink.tsx"
import { AlertFrame } from "./Alert.tsx"

export type ErrorSummaryItem = {
  key: string
  label: string
  message: string
  /** 필드의 앵커(#id) — 자바스크립트 없이도 필드로 간다 */
  href: string
}
export type ErrorSummaryProps = DomProps & {
  ref?: Ref<HTMLDivElement>
  items: readonly ErrorSummaryItem[]
  title?: string
  hint?: string
  /** 그 필드에 포커스 — 없으면 href의 요소로 */
  onGo?: (key: string) => void
}

const FOCUSABLE =
  'input:not([type="hidden"]):not(:disabled),textarea:not(:disabled),select:not(:disabled),button:not(:disabled),[tabindex]:not([tabindex="-1"])'

/** 앵커의 요소 — 그룹이면 안의 눌리는 요소 */
function go(href: string) {
  const el = document.getElementById(decodeURIComponent(href.slice(1)))
  if (!el) return
  const to =
    el.querySelector<HTMLElement>("[data-focus-target]") ??
    (el.matches(FOCUSABLE) ? el : el.querySelector<HTMLElement>(FOCUSABLE)) ??
    el
  // 고정 헤더 · 하단 바에 가리지 않게 — scroll-padding을 지키는 길로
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
      {...domProps(rest, "error-summary")}
      ref={ref}
      role="group"
      tabIndex={-1}
      aria-labelledby={titleId}
      className="kui-error-summary"
    >
      <AlertFrame
        tone="danger"
        titleId={titleId}
        // 요약 제목은 h2 — 제목으로 건너뛰는 사람이 오류 요약에 닿는다(결정 174 D5 · GOV.UK error summary)
        titleAs="h2"
        title={title ?? copy.errorSummary.title(items.length)}
        description={hint ?? copy.errorSummary.hint}
      >
        <ul className="kui-alert-list">
          {items.map((it) => (
            <li key={it.key}>
              <TextLink
                href={it.href}
                tone="inherit"
                isStandalone
                onClick={(e) => onClick(e, it)}
              >
                {copy.errorSummary.item(it.label, it.message)}
              </TextLink>
            </li>
          ))}
        </ul>
      </AlertFrame>
    </div>
  )
}
