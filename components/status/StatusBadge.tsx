// 69 상태 배지 · 꼬리표 — 상태 → 색 대응표는 앱. 서버 컴포넌트에서도 앱의 아이콘을 받게 HeroUI Chip의 클래스만 쓴다
import type { ComponentType, ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { StatusIcon } from "./StatusIcon.tsx"

export type IconType = ComponentType<{
  size?: number | string
  "aria-hidden"?: boolean | "true" | "false"
}>
/** info는 진행 · 안내 */
export type StatusTone = "info" | "success" | "warning" | "danger" | "neutral"
export type StatusBadgeProps = DomProps & {
  tone?: StatusTone
  /** 뜻 있는 아이콘(상자 · 트럭)으로 바꾼다 — 12로 그림. 원 · 세모는 권하지 않는다. null이면 없음 */
  icon?: IconType | null
  children: ReactNode
}

export function StatusBadge({
  tone = "neutral",
  icon: Icon,
  children,
  ...rest
}: StatusBadgeProps) {
  return (
    <span
      {...domProps(rest, "status-badge")}
      data-tone={tone}
      className="chip chip--soft kui-badge"
    >
      {Icon ? (
        <Icon size={12} aria-hidden />
      ) : Icon === undefined && tone !== "neutral" ? (
        <StatusIcon kind={tone} size={12} narrow />
      ) : null}
      {/* 글 앞뒤 낭독 경계 — 나란히 선 배지 · 글과 붙어 읽히지 않게(결정 194 「재고 있음신상품」) */}
      <SrGap />
      <span className="chip__label kui-badge-label">{children}</span>
      <SrGap />
    </span>
  )
}

/** 꼬리표 — 상태가 아닌 짧은 말(분류 · 날짜 · 횟수) */
export function Tag({ children, ...rest }: DomProps & { children: ReactNode }) {
  return (
    <span {...domProps(rest, "tag")} className="kui-tag">
      <SrGap />
      {children}
      <SrGap />
    </span>
  )
}
