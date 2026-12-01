// 93 Container · Stack · Row — 쪽 폭 · 쌓기 · 가로 줄(명세 40의 93 · 05 40-25). 서버 컴포넌트에서도 그린다
// 원본: 대런 웹 components/site/container.tsx:6-17(--page-max · 좌우 16)
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type ContainerSize = "page" | "wide" | "text" | "form" | "full"
export type ContainerTag =
  "div" | "main" | "section" | "article" | "header" | "footer"

export type ContainerProps = DomProps & {
  /** 최대 폭 — page 1200 · wide 880 · text 688 · form 448 · full 없음. 좌우 --gut이 그 안에 든다(05 40-25) */
  size?: ContainerSize
  as?: ContainerTag
  children: ReactNode
}

/** 쪽 폭과 좌우 여백 — 이름 kui의 컨테이너를 연다(안의 부품이 이 폭으로 바뀐다). 위아래 여백은 화면이 준다 */
export function Container({
  size = "page",
  as: Tag = "div",
  children,
  ...rest
}: ContainerProps) {
  return (
    <Tag
      {...domProps(rest)}
      data-slot="container"
      data-size={size}
      className="kui-container"
    >
      {children}
    </Tag>
  )
}

export type StackGap = "section" | "card" | "item"
export type StackProps = DomProps & {
  /** section --sec · card --card-p · item --k */
  gap?: StackGap
  children: ReactNode
}

/** 세로 쌓기 */
export function Stack({ gap = "item", children, ...rest }: StackProps) {
  return (
    <div
      {...domProps(rest)}
      data-slot="stack"
      data-gap={gap}
      className="kui-stack"
    >
      {children}
    </div>
  )
}

export type RowProps = DomProps & {
  /** item --k · tight 8 */
  gap?: "item" | "tight"
  align?: "start" | "center" | "end" | "baseline" | "stretch"
  justify?: "start" | "center" | "end" | "between"
  /** 넘치면 다음 줄로(기본) */
  isWrap?: boolean
  children: ReactNode
}

/** 가로 줄 */
export function Row({
  gap = "tight",
  align = "center",
  justify = "start",
  isWrap = true,
  children,
  ...rest
}: RowProps) {
  return (
    <div
      {...domProps(rest)}
      data-slot="row"
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={isWrap ? "" : undefined}
      className="kui-row"
    >
      {children}
    </div>
  )
}
