"use client"

// 95 Divider — 나눔선(명세 40의 95). HeroUI Separator를 감싼다. 선은 테두리로 그려 강제 색 모드에서도 남는다
import { Separator } from "@heroui/react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type DividerProps = DomProps & {
  orientation?: "horizontal" | "vertical"
  /** 뜻 없는 선이면 읽지 않는다(role="none") — 묶음을 나누는 뜻이 있으면 false */
  isDecorative?: boolean
}

export function Divider({
  orientation = "horizontal",
  isDecorative = true,
  ...rest
}: DividerProps) {
  const own = {
    ...domProps(rest),
    "data-slot": "divider",
    "data-orientation": orientation,
    className: "kui-divider",
  }
  if (isDecorative)
    return (
      <Separator
        orientation={orientation}
        {...own}
        // 장식 — 역할과 방향을 걷는다(react-aria는 role을 늘 separator로 덮는다)
        render={(p) => <div {...p} role="none" aria-orientation={undefined} />}
      />
    )
  return (
    <Separator
      orientation={orientation}
      {...own}
      render={(p) => <div {...p} role="separator" />}
    />
  )
}
