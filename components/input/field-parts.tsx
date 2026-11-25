"use client"

// 칸의 이름표 줄과 아래 글(명세 20의 0-1 · 0-2 · 0-4) — 글 칸 · 선택 칸 · 묶음이 함께 쓴다
import { Description, FieldError, Label } from "@heroui/react"
import { createContext, useContext, type ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { StatusIcon } from "../status/StatusIcon.tsx"

export type RequiredMark = "asterisk" | "optional"
const MarkContext = createContext<RequiredMark>("asterisk")
/** FormSection이 준다 — 한 폼에서는 별표나 「(선택)」 하나만 */
export const RequiredMarkProvider = MarkContext.Provider
export const useRequiredMark = () => useContext(MarkContext)

export type FieldCommonProps = {
  label?: ReactNode
  "aria-label"?: string
  description?: ReactNode
  errorMessage?: ReactNode
  warningMessage?: ReactNode
  isRequired?: boolean
  isOptional?: boolean
  hideRequiredMark?: boolean
  isInvalid?: boolean
  isDisabled?: boolean
  isReadOnly?: boolean
  /** 저장 중 — 겉모습은 그대로, 글쇠만 막는다(05 20-3) */
  isPending?: boolean
  name?: string
  form?: string
  autoComplete?: string
}

/** 개발 때 — 이름이 없거나 필수와 선택을 함께 주면 던진다 */
export function assertField(p: FieldCommonProps, what: string) {
  if (process.env.NODE_ENV === "production") return
  if (!p.label && !p["aria-label"])
    throw new Error(`${what}: label이나 aria-label이 필요합니다`)
  if (p.isRequired && p.isOptional)
    throw new Error(`${what}: isRequired와 isOptional을 함께 줄 수 없습니다`)
}

/** 뿌리에 적는 상태 — 시험과 CSS가 본다 */
export const fieldState = (p: FieldCommonProps) => ({
  "data-invalid": p.isInvalid || Boolean(p.errorMessage) || undefined,
  "data-warning": (!p.errorMessage && Boolean(p.warningMessage)) || undefined,
  "data-readonly": p.isReadOnly || undefined,
  "data-disabled": p.isDisabled || undefined,
  "data-required": p.isRequired || undefined,
  "data-pending-field": p.isPending || undefined,
})

/** 이름표 — 별표는 보이기만 하고 읽지 않는다 */
export function FieldLabel({
  label,
  isRequired,
  isOptional,
  hideRequiredMark,
  isHidden,
}: Pick<
  FieldCommonProps,
  "label" | "isRequired" | "isOptional" | "hideRequiredMark"
> & { isHidden?: boolean }) {
  const copy = useCopy()
  const mark = useRequiredMark()
  if (!label) return null
  const star = isRequired && !hideRequiredMark && mark === "asterisk"
  const optional = isOptional && mark === "optional"
  return (
    <Label
      className={isHidden ? "kui-sr-only" : "kui-field-label"}
      data-star={star ? "" : undefined}
    >
      {label}
      {optional && (
        <span className="kui-field-optional">{copy.field.optional}</span>
      )}
    </Label>
  )
}

/** 아래 글 한 자리 — 오류 → 주의 → 도움말. 오른쪽에 글자 수 */
export function FieldNote({
  description,
  errorMessage,
  warningMessage,
  count,
  inset = true,
}: Pick<FieldCommonProps, "description" | "errorMessage" | "warningMessage"> & {
  count?: ReactNode
  /** 칸 안 글자와 시작을 맞춘다 — 체크 · 라디오 · 파일 단추는 false */
  inset?: boolean
}) {
  const note = errorMessage ? (
    <FieldError className="kui-field-note" data-kind="error">
      <StatusIcon kind="danger" size={14} />
      <span>{errorMessage}</span>
    </FieldError>
  ) : warningMessage ? (
    <Description className="kui-field-note" data-kind="warning">
      <StatusIcon kind="warning" size={14} />
      <span>{warningMessage}</span>
    </Description>
  ) : description ? (
    <Description className="kui-field-note" data-kind="help">
      <span>{description}</span>
    </Description>
  ) : null
  if (!note && !count) return null
  return (
    <div className="kui-field-notes" data-inset={inset ? "" : undefined}>
      {note ?? <span />}
      {count}
    </div>
  )
}
