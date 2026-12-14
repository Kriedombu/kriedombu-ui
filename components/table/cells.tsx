"use client"

// 표 셀의 글 — 39와 함께 내보낸다(명세 30의 39 「함께 내보냄」 · 0.1 · 05 30-1 · 30-6)
// 원본: 대런 어드민 kit/data-table.tsx:290-344(CellLink · Truncate) · audit-list.tsx:97-117(셀 끝 링크) · 데모 복원-D .rvd-end
import type { ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useCut } from "../choice/use-cut.ts"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { Truncate } from "../text/Truncate.tsx"

export type CellLinkProps = DomProps & {
  /** 갈 주소 — 미리 불러오기(prefetch) 없는 앱 링크 */
  href: string
  /** 보이는 글 — 한 줄 말줄임(18rem) */
  children: string
  /** 잘렸을 때 툴팁 글(기본 children). title 속성은 쓰지 않는다(05 30-1) */
  title?: string
  /** 행마다 같은 글이면 항목 이름을 넣은 접근 가능한 이름 */
  label?: string
  /** 기록을 더하지 않고 바꾼다 — 같은 화면 안 조건(05 70-7 · 3A 줄 바꿈). 위치도 지킨다(scroll 없음 — 37 · 38 · 41과 같음). 기본은 기록을 더함(상세로 가는 이름 링크) */
  replace?: boolean
}

/** 이름 셀 링크 — 미리 불러오기를 끈다(목록만 열어도 「조회」 기록이 남던 것 — 대런 :291) */
export function CellLink({
  href,
  children,
  title,
  label,
  replace = false,
  ...rest
}: CellLinkProps) {
  const [cutRef, isCut] = useCut(children)
  return (
    <Tooltip content={title ?? children} describes={false} isDisabled={!isCut}>
      <AppLink
        {...domProps(rest, "cell-link")}
        href={href}
        prefetch={false}
        replace={replace || undefined}
        scroll={replace ? false : undefined}
        aria-label={label}
        className="kui-cell-link"
      >
        <span ref={cutRef} className="kui-cell-link-text">
          {children}
        </span>
      </AppLink>
    </Tooltip>
  )
}

/** 한 줄 말줄임(최대 16rem) — 잘렸을 때만 툴팁, 포커스를 받아 키보드로도 연다 */
export function CellText({
  children,
  maxWidth = "16rem",
  ...rest
}: DomProps & { children: string; maxWidth?: string }) {
  return (
    <Truncate {...rest} maxWidth={maxWidth}>
      {children}
    </Truncate>
  )
}

/** 두 줄 셀 — 첫 줄 본문, 둘째 줄 보조(줄바꿈이 기본, isSubTruncated면 말줄임) */
export function CellStack({
  children,
  sub,
  isSubTruncated = false,
  ...rest
}: DomProps & {
  children: ReactNode
  sub?: ReactNode
  isSubTruncated?: boolean
}) {
  return (
    <span {...domProps(rest, "cell-stack")} className="kui-cell-stack">
      <span className="kui-cell-stack-main">{children}</span>
      {sub !== undefined && sub !== null && sub !== "" && (
        <>
          <SrGap />
          <span
            className="kui-cell-stack-sub"
            data-cut={isSubTruncated ? "" : undefined}
          >
            {sub}
          </span>
        </>
      )}
    </span>
  )
}

/** 값 + 셀 오른쪽 끝의 작은 링크(행마다 같은 위치) — 링크는 인쇄에서 숨긴다 */
export function CellEnd({
  children,
  action,
  ...rest
}: DomProps & {
  children: ReactNode
  /** 셀 오른쪽 끝의 작은 링크나 버튼 — 행마다 같은 자리, 인쇄에서 숨김 */
  action?: ReactNode
}) {
  return (
    <span {...domProps(rest, "cell-end")} className="kui-cell-end">
      <span className="kui-cell-end-value">{children}</span>
      {action && (
        <span className="kui-cell-end-action" data-print-hide="">
          {action}
        </span>
      )}
    </span>
  )
}
