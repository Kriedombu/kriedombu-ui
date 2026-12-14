"use client"

// 폼 템플릿(명세 20의 0-5) — 브라우저 기본 검증 메시지를 쓰지 않고(noValidate), 맨 위에 늘 있는 실패 얼럿 영역.
// 성공은 토스트라 폼이 밀리지 않는다. 버튼 그룹의 버튼은 부모 480 이하에서만 꽉 찬다(Button fullWidth="narrow")
// 하이드레이션 전 제출(React PR #29019 「하이드레이션 전엔 action, 하이드레이션 후엔 onSubmit」):
//  - action이 있으면 막지 않는다 — JS가 늦거나 끝내 실패해도 브라우저가 action으로 보낸다(GOV.UK 점진적 향상). 주소 action의 기본 method는 post
//    (값이 주소 · 기록 · 리퍼러에 남지 않게 — F18). 하이드레이션 후에는 앱의 onSubmit이 preventDefault 뒤 useSave로 가로챈다
//  - action이 없으면 받을 곳이 없으니 기본 제출은 해만 된다(지금 주소로 GET — 값이 주소에 포함되고 친 값은 사라짐) →
//    하이드레이션 전에는 method="dialog"(대화 상자 밖의 dialog 제출은 아무것도 보내지 않음 — HTML) · 안의 제출 버튼은 aria-disabled(모양 그대로),
//    하이드레이션 후에는 늘 preventDefault. 필드는 비우지 않는다(4.4 「값은 그대로」)
import type { ComponentProps, ReactNode } from "react"

import { FormGate } from "../behavior/form-gate.ts"
import { useReady } from "../behavior/use-ready.ts"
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
    /** 실패 · 주의 얼럿(65) — 비면 자리를 차지하지 않는다 */
    notice?: ReactNode
    /** 버튼 그룹 */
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
  const ready = useReady()
  const hasAction = action !== undefined
  const gated = !hasAction && !ready
  return (
    <form
      {...domProps(rest, "form-frame")}
      className="kui-form"
      noValidate
      ref={ref}
      onSubmit={(e) => {
        if (!hasAction) e.preventDefault()
        onSubmit?.(e)
      }}
      onReset={onReset}
      action={action}
      method={
        gated
          ? "dialog"
          : (method ?? (typeof action === "string" ? "post" : undefined))
      }
      autoComplete={autoComplete}
    >
      <FormGate value={gated}>
        <div className="kui-form-notice" aria-live="polite">
          {notice}
        </div>
        <RequiredMarkProvider value={requiredMark ?? inherited}>
          {children}
        </RequiredMarkProvider>
        {actions && <div className="kui-form-actions">{actions}</div>}
      </FormGate>
    </form>
  )
}

export type FormSectionProps = DomProps & {
  /** 그룹 제목 — 없으면 필드만 묶는다 */
  title?: ReactNode
  /** 제목 아래 보조 글(문단) — 필드 위에 나온다 */
  description?: ReactNode
  /** 한 폼에서는 하나만 — 별표(기본) 또는 「(선택)」(05 20-2) */
  requiredMark?: RequiredMark
  headingLevel?: 2 | 3 | 4
  children: ReactNode
}

/** 폼의 그룹 — 필드 사이 간격과 필수 표시 방식 */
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
    <div {...domProps(rest, "form-section")} className="kui-form-section">
      {title && <Heading className="kui-form-title">{title}</Heading>}
      {description && <p className="kui-form-text">{description}</p>}
      <RequiredMarkProvider value={requiredMark ?? inherited}>
        {children}
      </RequiredMarkProvider>
    </div>
  )
}
