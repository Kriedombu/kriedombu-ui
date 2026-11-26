"use client"

// 폼 틀(명세 20의 0-5) — 브라우저 말풍선을 쓰지 않고(noValidate), 맨 위에 늘 있는 실패 알림 자리.
// 성공은 토스트라 폼이 밀리지 않는다. 단추 줄의 단추는 부모 480 이하에서만 꽉 찬다(Button fullWidth="narrow")
import type { ComponentProps, ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import {
  RequiredMarkProvider,
  useRequiredMark,
  type RequiredMark,
} from "./field-parts.tsx"

export type FormFrameProps = DomProps &
  Pick<
    ComponentProps<"form">,
    "onSubmit" | "onReset" | "action" | "method" | "ref" | "autoComplete"
  > & {
    /** 실패 · 주의 알림(65) — 비면 자리를 차지하지 않는다 */
    notice?: ReactNode
    /** 단추 줄 */
    actions?: ReactNode
    requiredMark?: RequiredMark
    children: ReactNode
  }

export function FormFrame({
  notice,
  actions,
  requiredMark,
  children,
  onSubmit,
  onReset,
  action,
  method,
  ref,
  autoComplete,
  ...rest
}: FormFrameProps) {
  const inherited = useRequiredMark()
  return (
    <form
      {...domProps(rest)}
      data-slot="form-frame"
      className="kui-form"
      noValidate
      ref={ref}
      onSubmit={onSubmit}
      onReset={onReset}
      action={action}
      method={method}
      autoComplete={autoComplete}
    >
      <div className="kui-form-notice" aria-live="polite">
        {notice}
      </div>
      <RequiredMarkProvider value={requiredMark ?? inherited}>
        {children}
      </RequiredMarkProvider>
      {actions && <div className="kui-form-actions">{actions}</div>}
    </form>
  )
}

export type FormSectionProps = DomProps & {
  /** 묶음 제목 — 없으면 칸만 묶는다 */
  title?: ReactNode
  description?: ReactNode
  /** 한 폼에서는 하나만 — 별표(기본) 또는 「(선택)」(05 20-2) */
  requiredMark?: RequiredMark
  headingLevel?: 2 | 3 | 4
  children: ReactNode
}

/** 폼의 묶음 — 칸 사이 간격과 필수 표시 방식 */
export function FormSection({
  title,
  description,
  requiredMark,
  headingLevel = 2,
  children,
  ...rest
}: FormSectionProps) {
  const inherited = useRequiredMark()
  const Heading = `h${headingLevel}` as const
  return (
    <div
      {...domProps(rest)}
      data-slot="form-section"
      className="kui-form-section"
    >
      {title && <Heading className="kui-form-title">{title}</Heading>}
      {description && <p className="kui-form-text">{description}</p>}
      <RequiredMarkProvider value={requiredMark ?? inherited}>
        {children}
      </RequiredMarkProvider>
    </div>
  )
}
