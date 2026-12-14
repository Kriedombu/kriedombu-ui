// 44 DetailList — 이름 - 값 목록(명세 30의 44 · 05 30-14 · 30-21). 서버 컴포넌트에서도 그린다
// auto는 React 컨텍스트가 아니라 CSS로 — 패널(48 · 51 · 53 · 54) 안이면 lined, 밖이면 boxed
// 원본: 대런 웹 kit/detail-list.tsx:10-46 · 어드민 kit/detail-section.tsx:122-140 · 데모 컴포넌트.css:30 · 138 · 158 · 169 · 390 · 466
import { Children, type CSSProperties, type ReactNode } from "react"

import { EmptyValue } from "../text/Num.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { EmptyState } from "../notice/EmptyState.tsx"
import { TableText } from "./table-text.tsx"

export type DetailItem = {
  /** 이름 — 이름 · 값 목록의 dt(값은 value) */
  label: ReactNode
  /** null · undefined · 빈 글이면 「—」 */
  value?: ReactNode
  key?: string
  /** 값 아래 설명 */
  note?: ReactNode
  /** 값 오른쪽 끝의 글 링크(75)나 작은 버튼 */
  action?: ReactNode
  /** 화면에서만(배송 메모) */
  isPrintHidden?: boolean
}

export type DetailListProps = DomProps & {
  items?: readonly DetailItem[]
  children?: ReactNode
  variant?: "auto" | "boxed" | "lined" | "bare" | "columns"
  /** 이름 열 고정(나란히 선 두 목록) */
  nameWidth?: string
  /** stack = 부모 640 아래 한 열 */
  narrow?: "two" | "stack"
  /** columns variant의 열 수(2-4 — 넷이면 부모 900부터 네 열, 640-899는 두 열) */
  columns?: 2 | 3 | 4
  /** 항목이 없을 때(05 30-14) — 기본 67 line */
  empty?: ReactNode
}

const blank = (v: ReactNode) => v === null || v === undefined || v === ""

export function DetailRow({
  label,
  value,
  note,
  action,
  isPrintHidden,
  ...rest
}: Omit<DetailItem, "key"> & DomProps) {
  return (
    <div
      {...domProps(rest)}
      className="kui-detail-row"
      data-print-hide={isPrintHidden ? "" : undefined}
    >
      <dt className="kui-detail-name">{label}</dt>
      <dd className="kui-detail-value">
        <span className="kui-detail-main">
          <span className="kui-detail-text">
            {/* 빈 값은 EmptyValue — 「—」만 읽히지 않고 「값 없음」으로 */}
            {blank(value) ? <EmptyValue /> : value}
          </span>
          {action && <span className="kui-detail-action">{action}</span>}
        </span>
        {note && (
          <>
            <SrGap />
            <span className="kui-detail-note">{note}</span>
          </>
        )}
      </dd>
    </div>
  )
}

export function DetailList({
  items,
  children,
  variant = "auto",
  nameWidth,
  narrow = "two",
  columns = 3,
  empty,
  ...rest
}: DetailListProps) {
  const count = (items?.length ?? 0) + Children.toArray(children).length
  return (
    <div className="kui-detail-box">
      {count === 0 ? (
        <div {...domProps(rest, "detail-list")} data-empty="">
          {empty ?? (
            <EmptyState
              variant="line"
              title={<TableText pick="list.emptyNone" />}
            />
          )}
        </div>
      ) : (
        <dl
          {...domProps(rest, "detail-list")}
          data-variant={variant}
          data-narrow={narrow}
          data-columns={variant === "columns" ? columns : undefined}
          data-fixed={nameWidth ? "" : undefined}
          className="kui-detail"
          style={
            nameWidth
              ? ({ "--kui-detail-name": nameWidth } as CSSProperties)
              : undefined
          }
        >
          {items?.map(({ key, ...it }, i) => (
            <DetailRow key={key ?? i} {...it} />
          ))}
          {children}
        </dl>
      )}
    </div>
  )
}
