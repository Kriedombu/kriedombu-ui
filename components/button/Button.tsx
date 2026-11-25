"use client"

import { Button as HeroButton } from "@heroui/react"
import type { ReactNode, Ref } from "react"
import type { ButtonProps as AriaButtonProps } from "react-aria-components"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { buttonAttrs } from "./attrs.ts"
import { BusyDot } from "./BusyMark.tsx"
import { useGroupItem } from "./group.tsx"
import { StableLabel } from "./StableLabel.tsx"

export type ButtonVariant =
  "primary" | "secondary" | "outline" | "ghost" | "danger" | "text"
/** md 단추 높이 · sm 구역의 「수정」(글 그대로) · xs 표 안 처리(12/16) */
export type ButtonSize = "md" | "sm" | "xs"

export type ButtonProps = DomProps & {
  children: ReactNode
  variant?: ButtonVariant
  /** outline · ghost · text에서 글만 위험색 */
  tone?: "danger"
  size?: ButtonSize
  /** true 늘 꽉 · narrow 부모 480 이하에서만 */
  fullWidth?: boolean | "narrow"
  /** 처리 중 — 흐리지 않고 다시 눌러도 나가지 않는다 */
  isPending?: boolean
  /** 처리 중에 읽는 글 */
  pendingLabel?: string
  /** 처리 중 글을 보이게(확인 창) */
  showPendingLabel?: boolean
  /** 글이 바뀌는 단추가 미리 알려 주는 나올 글 */
  labels?: readonly ReactNode[]
  startIcon?: ReactNode
  endIcon?: ReactNode
  ref?: Ref<HTMLButtonElement>
} & Pick<
    AriaButtonProps,
    | "type"
    | "name"
    | "value"
    | "form"
    | "formAction"
    | "isDisabled"
    | "onPress"
    | "autoFocus"
    | "slot"
  >

export function Button({
  children,
  variant = "primary",
  tone,
  size = "md",
  fullWidth = false,
  isPending: ownPending,
  pendingLabel,
  showPendingLabel = false,
  labels,
  startIcon,
  endIcon,
  type,
  name,
  value,
  form,
  formAction,
  isDisabled: ownDisabled,
  onPress,
  autoFocus,
  slot,
  ref,
  ...rest
}: ButtonProps) {
  const { isPending, isDisabled } = useGroupItem({
    isPending: ownPending,
    isDisabled: ownDisabled,
  })
  const copy = useCopy()
  const busy = pendingLabel ?? copy.button.pending
  const shown = showPendingLabel && isPending ? busy : children
  const all = [...(labels ?? []), ...(showPendingLabel ? [children, busy] : [])]
  const button = (
    <HeroButton
      {...domProps(rest)}
      data-slot={(rest["data-slot"] as string | undefined) ?? "button"}
      {...buttonAttrs({ variant, tone, size, fullWidth })}
      data-pending-label={showPendingLabel ? "" : undefined}
      ref={ref}
      className="kui-button"
      type={type}
      name={name}
      value={value}
      form={form}
      formAction={formAction}
      isDisabled={isDisabled}
      isPending={isPending}
      onPress={onPress}
      autoFocus={autoFocus}
      slot={slot}
    >
      {startIcon && (
        <span className="kui-button-icon" aria-hidden="true">
          {startIcon}
        </span>
      )}
      <StableLabel labels={all}>{shown}</StableLabel>
      {endIcon && (
        <span className="kui-button-icon" aria-hidden="true">
          {endIcon}
        </span>
      )}
      {isPending && (
        <>
          <BusyDot />
          {!showPendingLabel && <span className="kui-sr-only">{busy}</span>}
        </>
      )}
    </HeroButton>
  )
  // react-aria는 처리 중인 제출 단추를 type="button"으로 바꾼다 — 칸이 하나인 폼은 그래도 Enter로 제출된다(HTML 암묵 제출).
  // 꺼진 제출 단추가 폼의 기본 단추면 막힌다
  if (!isPending || type !== "submit") return button
  return (
    <>
      <button type="submit" form={form} disabled hidden />
      {button}
    </>
  )
}
