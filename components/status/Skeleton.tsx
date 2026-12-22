"use client"

// 71 스켈레톤 — 실제 글이 올 때 자리가 밀리지 않게 줄 높이가 같다. 언제 보일지(1초 · 4초)는 앱이 고른다(delay 없음)
import { Skeleton as HeroSkeleton } from "@heroui/react"
import type { ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type SkeletonProps = DomProps & {
  shape?: "line" | "box" | "circle"
  /** CSS 너비 */
  width?: string
  /** CSS 높이 — box만(줄 · 원은 무시). 없으면 감싼 칸의 100%라 높이를 정하지 않은 칸에서는 0이 된다 */
  height?: string
  /** 줄 여럿 — 마지막 줄은 짧다 */
  lines?: number
}

export function Skeleton({
  shape = "line",
  width = "100%",
  height,
  lines = 1,
  ...rest
}: SkeletonProps) {
  // 높이는 네모만 — 줄은 글 줄 높이(--kui-b-lh) · 원은 너비가 정한다
  if (
    process.env.NODE_ENV !== "production" &&
    height !== undefined &&
    shape !== "box"
  )
    console.warn(`Skeleton: height는 shape="box"에서만 씁니다(${shape}는 무시)`)
  const bar = (w: string, key?: number) => (
    <HeroSkeleton
      key={key}
      {...(key === undefined && { ...domProps(rest, "skeleton") })}
      animationType="none"
      aria-hidden="true"
      data-shape={shape}
      className="kui-skeleton"
      style={{ width: w, height: shape === "box" ? height : undefined }}
    />
  )
  if (shape !== "line" || lines <= 1) return bar(width)
  return (
    <div
      {...domProps(rest, "skeleton")}
      aria-hidden="true"
      className="kui-skeleton-lines"
      style={{ width }}
    >
      {Array.from({ length: lines }, (_, i) =>
        bar(i === lines - 1 ? "60%" : "100%", i)
      )}
    </div>
  )
}

/** 그룹 — 읽는 글 하나, 조각은 모두 장식 */
export function SkeletonGroup({
  label,
  children,
  ...rest
}: DomProps & { label?: string; children: ReactNode }) {
  const copy = useCopy()
  return (
    <div
      {...domProps(rest, "skeleton-group")}
      aria-busy="true"
      className="kui-skeleton-group"
    >
      <span role="status" className="kui-sr-only">
        {label ?? copy.skeleton.label}
      </span>
      {/* 불러오는 동안 안쪽은 읽지도 누르지도 않음 — aria-hidden만이면 안쪽 버튼 · 링크가 Tab을 받는다(axe aria-hidden-focus · Chrome 스켈레톤 지침 aria-busy + inert + aria-hidden) */}
      <div aria-hidden="true" inert className="kui-skeleton-body">
        {children}
      </div>
    </div>
  )
}
