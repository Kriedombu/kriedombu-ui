"use client"

import { Button as HeroButton } from "@heroui/react"
import type { ReactNode, Ref } from "react"
import { useFormStatus } from "react-dom"
import type { ButtonProps as AriaButtonProps } from "react-aria-components"

import { useFormGate } from "../behavior/form-gate.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { buttonAttrs } from "./attrs.ts"
import { BusyDot } from "./BusyMark.tsx"
import { useGroupItem } from "./group.tsx"
import { StableLabel } from "./StableLabel.tsx"

export type ButtonVariant =
  "primary" | "secondary" | "outline" | "ghost" | "danger" | "text"
/** md 버튼 높이 · sm 섹션의 「수정」(글 그대로) · xs 표 안 처리(12/16) */
export type ButtonSize = "md" | "sm" | "xs"

/** 스피너 · 그림이 글의 어느 쪽에 서는지 — start 앞 · end 뒤 */
export type SpinnerPlacement = "start" | "end"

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
  /** 처리 중에 읽는 글 — 글을 보이지 않는 처리 중(기본)은 보이는 이름 뒤에 붙어 읽힌다(「저장 처리 중」).
   *  버튼 글의 동사를 되풀이하지 않는다(「저장 저장 중」). showPendingLabel이면 보이는 글 */
  pendingLabel?: string
  /** 처리 중 글을 보이게(확인 다이얼로그) */
  showPendingLabel?: boolean
  /** 처리 중 글을 보일 때 스피너의 위치 — start 글 앞 · end 글 뒤(HeroUI v2 Button의 같은 이름). 글을 보이지 않는 처리 중은 늘 가운데 */
  spinnerPlacement?: SpinnerPlacement
  /** 글이 바뀌는 버튼이 미리 알려 주는 나올 글 */
  labels?: readonly ReactNode[]
  startIcon?: ReactNode
  endIcon?: ReactNode
  ref?: Ref<HTMLButtonElement>
  /** 폼으로 보낼 때 name과 짝이 되는 값 — 같은 name의 제출 버튼 여럿 가운데 누른 것을 받는 쪽이 가린다 */
  value?: AriaButtonProps["value"]
} & Pick<
    AriaButtonProps,
    | "type"
    | "name"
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
  spinnerPlacement = "start",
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
  // 제출 버튼은 폼의 함수 action이 도는 동안 스스로 처리 중(useFormStatus — 앱이 isPending을 전달하지 않아도)
  const formPending = useFormStatus().pending && type === "submit"
  // 하이드레이션 전 제출을 막는 FormFrame 안의 제출 버튼 — 모양 그대로 aria-disabled(05 「105」 · 흐리지 않음 data-gate)
  const gated = useFormGate() && type === "submit"
  const { isPending, isDisabled } = useGroupItem({
    isPending: ownPending || formPending,
    isDisabled: ownDisabled,
  })
  const copy = useCopy()
  const busy = pendingLabel ?? copy.button.pending
  // 처리 중 글 — 스피너(16)를 글 앞(start) 또는 뒤(end)에 나란히(사이 = 아이콘 ↔ 글 · 명세 50 나 · 데모.jsx 63). 너비를 잡는 겹친 글에는 같은 위치에 같은 크기의 빈 공간
  const atEnd = spinnerPlacement === "end"
  const shown =
    showPendingLabel && isPending ? (
      <span className="kui-icon-label">
        {!atEnd && <BusyDot />}
        <span className="kui-label">{busy}</span>
        {atEnd && <BusyDot />}
      </span>
    ) : (
      children
    )
  const all = [
    ...(labels ?? []),
    ...(showPendingLabel
      ? [
          children,
          <span key="busy" className="kui-icon-label">
            {!atEnd && <span className="kui-busy-slot" />}
            <span className="kui-label">{busy}</span>
            {atEnd && <span className="kui-busy-slot" />}
          </span>,
        ]
      : []),
  ]
  const button = (
    <HeroButton
      {...domProps(rest, "button")}
      {...buttonAttrs({ variant, tone, size, fullWidth })}
      data-pending-label={showPendingLabel ? "" : undefined}
      {...(gated ? { "aria-disabled": true, "data-gate": "" } : {})}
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
      {isPending && !showPendingLabel && (
        <>
          <BusyDot />
          <span className="kui-sr-only">{busy}</span>
        </>
      )}
    </HeroButton>
  )
  // react-aria는 처리 중인 제출 버튼을 type="button"으로 바꾼다 — 필드가 하나인 폼은 그래도 Enter로 제출된다(HTML 암묵 제출).
  // 꺼진 제출 버튼이 폼의 기본 버튼이면 막힌다.
  // 트리 구조는 늘 같게 둔다 — 처리 중에 구조가 바뀌면 버튼이 다시 붙어 포커스가 body로 빠진다(파이어폭스 · 다이얼로그 57에서 측정)
  return (
    <>
      {isPending && type === "submit" && (
        <button type="submit" form={form} disabled hidden />
      )}
      {button}
    </>
  )
}
