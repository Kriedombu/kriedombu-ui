// 69 상태 배지 · 태그 — 상태 → 색 대응표는 앱. 서버 컴포넌트에서도 앱의 아이콘을 받게 HeroUI Chip의 클래스만 쓴다
import type { ComponentType, ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { StatusIcon } from "./StatusIcon.tsx"

export type IconType = ComponentType<{
  size?: number | string
  "aria-hidden"?: boolean | "true" | "false"
}>
/** 배지 크기 — Polaris Badge size(base · large · large-100)처럼 세 단계 */
export type StatusBadgeSize = "md" | "lg" | "xl"
/** info는 진행 · 안내 */
export type StatusTone = "info" | "success" | "warning" | "danger" | "neutral"
export type StatusBadgeProps = DomProps & {
  tone?: StatusTone
  /** 뜻 있는 아이콘(상자 · 트럭)으로 바꾼다 — 12로 그림. 원 · 세모는 권하지 않는다. null이면 없음 */
  icon?: IconType | null
  /** 크기 — md(기본 · 칩 크기) · lg(본문 글 크기 · 아이콘 16) · xl(멀리서 읽는 상태 밴드 · 사이니지 — 글 28 굵게 · 아이콘 글 크기) */
  size?: StatusBadgeSize
  children: ReactNode
}

export function StatusBadge({
  tone = "neutral",
  icon: Icon,
  size = "md",
  children,
  ...rest
}: StatusBadgeProps) {
  // 아이콘 크기는 CSS가 정한다(md 12 · lg 16 · xl 글 크기 --kui-display-7 — StatusIcon 크기 단계에 28이 없음). 속성은 CSS 전 그림 크기
  const iconSize = size === "md" ? 12 : 16
  return (
    <span
      {...domProps(rest, "status-badge")}
      data-tone={tone}
      data-size={size === "md" ? undefined : size}
      className="chip chip--soft kui-badge"
    >
      {Icon ? (
        <Icon size={iconSize} aria-hidden />
      ) : Icon === undefined && tone !== "neutral" ? (
        <StatusIcon kind={tone} size={iconSize} narrow />
      ) : null}
      {/* 글 앞뒤 낭독 경계 — 나란히 선 배지 · 글과 붙어 읽히지 않게(「재고 있음신상품」) */}
      <SrGap />
      <span className="chip__label kui-badge-label">{children}</span>
      <SrGap />
    </span>
  )
}

/** 태그 — 상태가 아닌 짧은 말(분류 · 날짜 · 횟수) */
export function Tag({ children, ...rest }: DomProps & { children: ReactNode }) {
  return (
    <span {...domProps(rest, "tag")} className="kui-tag">
      <SrGap />
      {children}
      <SrGap />
    </span>
  )
}
