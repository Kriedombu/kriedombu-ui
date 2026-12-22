// 93 Container · Stack · Row · RowItem — 페이지 너비 · 세로 스택 · 가로 행(명세 40의 93 · 05 40-25). 서버 컴포넌트에서도 그린다
// 원본: 대런 웹 components/site/container.tsx:6-17(--page-max · 좌우 16)
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type ContainerSize = "page" | "wide" | "text" | "form" | "full"
export type ContainerTag =
  "div" | "main" | "section" | "article" | "header" | "footer"

export type ContainerProps = DomProps & {
  /** 최대 너비 — page 1200 · wide 880 · text 688 · form 448 · full 없음. 좌우 --gut이 그 안에 든다(05 40-25) */
  size?: ContainerSize
  as?: ContainerTag
  children: ReactNode
}

/** 페이지 너비와 좌우 여백 — 이름 kui의 컨테이너를 연다(안의 컴포넌트가 이 너비로 바뀐다). 위아래 여백은 화면이 준다 */
export function Container({
  size = "page",
  as: Tag = "div",
  children,
  ...rest
}: ContainerProps) {
  return (
    <Tag
      {...domProps(rest, "container")}
      data-size={size}
      className="kui-container"
    >
      {children}
    </Tag>
  )
}

/**
 * 배치 컴포넌트 사이 간격 — 형제 사이 간격은 이 열거형으로만 준다(컴포넌트는 바깥 여백을 내지 않는다 · Braid Layout 「간격은 부모가 쥔다」).
 * none 0 · tight 8(--kui-space-2) · item --k · card --card-p · section --sec — 값은 이미 있는 토큰 단계(Radix Themes space · 밀도 토큰)
 */
export type LayoutGap = "none" | "tight" | "item" | "card" | "section"
export type StackGap = LayoutGap

/**
 * 접힘 임계값 — 부모(이름 kui의 컨테이너) 너비가 이보다 좁으면 한 열로(Braid `collapseBelow` · Every Layout Switcher — 화면이 아니라 그릇 너비).
 * 값은 이미 쓰는 컨테이너 임계값만(480 패널 헤더 · 560 폼 두 열 · 640 패널 그룹 · 760 반반 · 설정 섹션 · 800 본문 + 사이드 영역 — 05 40-2 · 70 템플릿 공통)
 */
export type CollapseBelow = 480 | 560 | 640 | 760 | 800

export type StackProps = DomProps & {
  /** 사이 — none · tight · item(기본) · card · section */
  gap?: LayoutGap
  children: ReactNode
}

/** 세로 스택 */
export function Stack({ gap = "item", children, ...rest }: StackProps) {
  return (
    <div {...domProps(rest, "stack")} data-gap={gap} className="kui-stack">
      {children}
    </div>
  )
}

export type RowProps = DomProps & {
  /** 사이 — tight 8(기본) · item --k · none · card · section */
  gap?: LayoutGap
  align?: "start" | "center" | "end" | "baseline" | "stretch"
  justify?: "start" | "center" | "end" | "between"
  /** 넘치면 다음 줄로(기본) */
  isWrap?: boolean
  /** 부모 너비가 이보다 좁으면 세로로 쌓는다(칸은 꽉 채움) — 없으면 접지 않음 */
  collapseBelow?: CollapseBelow
  children: ReactNode
}

/** 가로 행 */
export function Row({
  gap = "tight",
  align = "center",
  justify = "start",
  isWrap = true,
  collapseBelow,
  children,
  ...rest
}: RowProps) {
  return (
    <div
      {...domProps(rest, "row")}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={isWrap ? "" : undefined}
      data-collapse={collapseBelow}
      className="kui-row"
    >
      {children}
    </div>
  )
}

/** Row 한 칸의 너비 — auto 내용 너비에서 줄어듦(기본 · 칸 없이 둔 자식과 같음) · content 내용 너비 그대로(줄지 않고 쪼개지지 않음) · fill 남는 자리를 채움 */
export type RowItemWidth = "auto" | "content" | "fill"

export type RowItemProps = DomProps & {
  /** auto(기본) · content(시각 · 수 · 버튼처럼 쪼개지면 안 되는 끝 칸) · fill(긴 글 칸 — 남는 자리를 채우고 그 안에서 줄바꿈) */
  width?: RowItemWidth
  children: ReactNode
}

/** Row 안 한 칸 — 칸이 늘어나고 줄어드는 방식을 정한다(Braid Columns의 Column width 「content」 · 「fill」). 칸 사이는 Row의 gap */
export function RowItem({ width = "auto", children, ...rest }: RowItemProps) {
  return (
    <div
      {...domProps(rest, "row-item")}
      data-width={width}
      className="kui-row-item"
    >
      {children}
    </div>
  )
}
