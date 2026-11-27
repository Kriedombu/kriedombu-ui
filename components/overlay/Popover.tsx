"use client"

import { Popover as HeroPopover } from "@heroui/react"
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { useScopeAttrs } from "../core/scope.tsx"

export type PopoverProps = DomProps & {
  trigger: ReactNode
  title?: ReactNode
  children: ReactNode
  placement?: "top" | "bottom" | "start" | "end" | "bottom start" | "bottom end"
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
}

/** 말풍선 판 — 짧은 풀이(명세 62). 제목이 없으면 aria-label을 준다 */
export function Popover({
  trigger,
  title,
  children,
  placement = "bottom",
  isOpen,
  defaultOpen,
  onOpenChange,
  ...rest
}: PopoverProps) {
  const scope = useScopeAttrs()
  return (
    <HeroPopover
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      {trigger}
      <HeroPopover.Content
        {...scope}
        data-slot="popover-panel"
        placement={placement}
        className="kui-popover"
      >
        <HeroPopover.Dialog
          {...domProps(rest)}
          data-slot="popover"
          className="kui-popover-dialog"
        >
          {title && (
            <HeroPopover.Heading className="kui-popover-title">
              {title}
            </HeroPopover.Heading>
          )}
          <div className="kui-popover-body">{children}</div>
        </HeroPopover.Dialog>
      </HeroPopover.Content>
    </HeroPopover>
  )
}
