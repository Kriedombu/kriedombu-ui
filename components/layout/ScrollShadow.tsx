"use client"

// 96 ScrollShadow — 넘치는 칸의 남은 쪽 가장자리를 바래게(명세 40의 96 · 05 40-31). HeroUI ScrollShadow를 감싼다
// 원본: 대런 어드민 components/kit/data-table.tsx:70-81(바램 24) · 견본 부품.css:128 · :407
// 바램(mask)은 칸 자신의 초점 고리까지 지우므로, 고리는 바래지 않는 바깥 상자에 그린다
import { ScrollShadow as HeroScrollShadow } from "@heroui/react"
import { useRef, useState, type FocusEvent, type ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type ScrollShadowProps = DomProps & {
  orientation?: "horizontal" | "vertical"
  /** 바램 폭(HeroUI 기본 40을 24로) */
  size?: number
  /** 오른쪽 끝 열이 붙어 있으면 start — 오른쪽은 바래지 않고 붙은 열의 그림자가 대신한다 */
  fadeEdge?: "both" | "start"
  /** 있으면 글쇠로 넘기는 구역(role="region") — 넘칠 때만 Tab이 선다 */
  label?: string
  children: ReactNode
}

export function ScrollShadow({
  orientation = "horizontal",
  size = 24,
  fadeEdge = "both",
  label,
  children,
  ...rest
}: ScrollShadowProps) {
  const [over, setOver] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const ring = (e: FocusEvent<HTMLDivElement>, on: boolean) => {
    if (e.target !== e.currentTarget) return
    if (on && !e.currentTarget.matches(":focus-visible")) return
    box.current?.toggleAttribute("data-focus-visible", on)
  }
  return (
    <div ref={box} className="kui-scroll-box" data-orientation={orientation}>
      <HeroScrollShadow
        {...domProps(rest)}
        data-slot="scroll-shadow"
        data-fade-edge={fadeEdge}
        className="kui-scroll"
        orientation={orientation}
        size={size}
        onVisibilityChange={(v) => setOver(v !== "none")}
        {...(label && {
          role: "region",
          "aria-label": label,
          tabIndex: over ? 0 : undefined,
          onFocus: (e: FocusEvent<HTMLDivElement>) => ring(e, true),
          onBlur: (e: FocusEvent<HTMLDivElement>) => ring(e, false),
        })}
      >
        {children}
      </HeroScrollShadow>
    </div>
  )
}
