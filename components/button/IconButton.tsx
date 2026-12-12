"use client"

import { Button as HeroButton } from "@heroui/react"
import type { ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Tooltip, type TooltipPlacement } from "../overlay/Tooltip.tsx"
import { buttonAttrs } from "./attrs.ts"
import { BusyDot } from "./BusyMark.tsx"
import type { ButtonProps } from "./Button.tsx"
import { useGroupItem } from "./group.tsx"

export type IconButtonProps = DomProps & {
  /** 접근 가능한 이름이자 툴팁 글 */
  label: string
  /** 그림 16 */
  icon: ReactNode
  variant?: "outline" | "ghost"
  /** 메뉴를 여는 버튼처럼 툴팁이 겹치면 false */
  tooltip?: boolean
  tooltipPlacement?: TooltipPlacement
} & Pick<
    ButtonProps,
    | "isPending"
    | "pendingLabel"
    | "isDisabled"
    | "onPress"
    | "size"
    | "tone"
    | "type"
    | "slot"
    | "autoFocus"
    | "ref"
  >

/** 그림만 있는 네모 버튼 — 툴팁이 늘 이름을 보인다(규칙 3) */
export function IconButton({
  label,
  icon,
  variant = "outline",
  tooltip = true,
  tooltipPlacement,
  isPending: ownPending,
  pendingLabel,
  isDisabled: ownDisabled,
  onPress,
  size,
  tone,
  type,
  slot,
  autoFocus,
  ref,
  ...rest
}: IconButtonProps) {
  const copy = useCopy()
  const { isPending, isDisabled } = useGroupItem({
    isPending: ownPending,
    isDisabled: ownDisabled,
  })
  const name = isPending
    ? copy.iconButton.pendingName(label, pendingLabel ?? copy.button.pending)
    : label
  const button = (
    <HeroButton
      {...domProps(rest, "icon-button")}
      {...buttonAttrs({ variant, tone, size, isIconOnly: true })}
      ref={ref}
      className="kui-button"
      aria-label={name}
      type={type}
      slot={slot}
      autoFocus={autoFocus}
      isDisabled={isDisabled}
      isPending={isPending}
      onPress={onPress}
    >
      <span className="kui-button-icon" aria-hidden="true">
        {icon}
      </span>
      {isPending && <BusyDot />}
    </HeroButton>
  )
  if (!tooltip) return button
  return (
    <Tooltip
      content={label}
      describes={false}
      placement={tooltipPlacement}
      isDisabled={isDisabled}
    >
      {button}
    </Tooltip>
  )
}
