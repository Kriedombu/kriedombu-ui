"use client"

import { ToggleButton as HeroToggle } from "@heroui/react"
import type { ReactNode, Ref } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { buttonAttrs } from "./attrs.ts"

export type ToggleButtonProps = DomProps & {
  isSelected?: boolean
  defaultSelected?: boolean
  onChange?: (isSelected: boolean) => void
  isDisabled?: boolean
  ref?: Ref<HTMLButtonElement>
} & (
    | {
        /** 글 — 상태가 바뀌어도 그대로 */
        children: ReactNode
        startIcon?: ReactNode
        isIconOnly?: false
        label?: undefined
      }
    | {
        /** 그림 16 */
        children: ReactNode
        startIcon?: undefined
        isIconOnly: true
        /** 접근 이름이자 풍선 글 */
        label: string
      }
  )

/** 켜짐과 꺼짐을 가진 단추 — 이름은 켜져도 그대로, 상태는 aria-pressed(APG) */
export function ToggleButton({
  isSelected,
  defaultSelected,
  onChange,
  isDisabled,
  children,
  startIcon,
  isIconOnly = false,
  label,
  ref,
  ...rest
}: ToggleButtonProps) {
  const icon = isIconOnly ? children : startIcon
  const button = (
    <HeroToggle
      {...domProps(rest)}
      {...(isIconOnly && { "aria-label": label })}
      data-slot="toggle-button"
      {...buttonAttrs({ isIconOnly })}
      data-variant="toggle"
      ref={ref}
      className="kui-button kui-toggle"
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
    >
      {icon && (
        <span className="kui-button-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {!isIconOnly && <span className="kui-label">{children}</span>}
    </HeroToggle>
  )
  if (!isIconOnly) return button
  return (
    <Tooltip content={label} describes={false} isDisabled={isDisabled}>
      {button}
    </Tooltip>
  )
}
