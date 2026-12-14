"use client"

// 117 ValueCompare — 같은 항목의 두 값을 표로 나란히(명세 30의 117 · 05 30-14 · 30-30 · 30-31). 글을 견주지 않는다 — 다름은 앱이 state로
// 원본: 대런에 없음. 데모 데모.jsx:53-54 · 138 · 비교7.jsx:22 · 31 · 컴포넌트.css:146
import type { ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { ScrollShadow } from "../layout/ScrollShadow.tsx"
import { EmptyState } from "../notice/EmptyState.tsx"
import { StatusBadge } from "../status/StatusBadge.tsx"
import { EmptyValue } from "../text/Num.tsx"

export type CompareState = "different" | "same" | "onlyLeft" | "onlyRight"
export type CompareItem = {
  id: string
  label: ReactNode
  left?: ReactNode
  right?: ReactNode
  state: CompareState
}

export type ValueCompareProps = DomProps & {
  /** 표 이름 */
  label: string
  items: readonly CompareItem[]
  /** 「내 입력」 */
  leftLabel: string
  /** 「저장된 값」 */
  rightLabel: string
  /** 같은 항목도 보임 */
  showSame?: boolean
  /** 다름에서 굵게 할 쪽(05 30-31). 한쪽 없음은 있는 값만 600 */
  emphasize?: "right" | "left" | "both"
  /** 보일 행이 없을 때 대신(showSame=false로 같은 항목을 빼 0개가 된 때도) — 기본 「표시할 항목이 없습니다」 빈 상태(line) */
  empty?: ReactNode
}

const blank = (v: ReactNode) => v === null || v === undefined || v === ""

export function ValueCompare({
  label,
  items,
  leftLabel,
  rightLabel,
  showSame = true,
  emphasize = "right",
  empty,
  ...rest
}: ValueCompareProps) {
  const copy = useCopy()
  const c = copy.compare
  const rows = showSame ? items : items.filter((i) => i.state !== "same")
  const badge = (s: CompareState) =>
    s === "same" ? (
      <StatusBadge icon={null}>{c.same}</StatusBadge>
    ) : (
      <StatusBadge tone="warning">
        {s === "different" ? c.different : c.onlyOne}
      </StatusBadge>
    )
  const strong = (s: CompareState, side: "left" | "right") =>
    (s === "different" && (emphasize === "both" || emphasize === side)) ||
    (s === "onlyLeft" && side === "left") ||
    (s === "onlyRight" && side === "right")
  // 빈 값은 EmptyValue — 「—」만 읽히지 않고 「값 없음」으로
  const value = (v: ReactNode) => (blank(v) ? <EmptyValue /> : v)
  if (!rows.length)
    return (
      <div {...domProps(rest, "value-compare")} data-empty="">
        {empty ?? <EmptyState variant="line" title={copy.list.emptyNone} />}
      </div>
    )
  return (
    <div {...domProps(rest, "value-compare")} className="kui-compare">
      <ScrollShadow orientation="horizontal" size={24} label={label}>
        <table className="kui-compare-table">
          <caption className="kui-sr-only">{label}</caption>
          <thead>
            <tr>
              <th scope="col">{c.item}</th>
              <th scope="col">{leftLabel}</th>
              <th scope="col">{rightLabel}</th>
              <th scope="col" className="kui-compare-result">
                {c.result}
                {/* 비교 열 너비 고정 — 나올 수 있는 배지를 겹쳐 둔다(명세 0.1) */}
                <span className="kui-table-fit" aria-hidden="true">
                  <span>{badge("different")}</span>
                  <span>{badge("same")}</span>
                  <span>{badge("onlyLeft")}</span>
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} data-state={r.state}>
                <th scope="row">{r.label}</th>
                <td data-strong={strong(r.state, "left") ? "" : undefined}>
                  {value(r.left)}
                </td>
                <td data-strong={strong(r.state, "right") ? "" : undefined}>
                  {value(r.right)}
                </td>
                <td className="kui-compare-result">{badge(r.state)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollShadow>
    </div>
  )
}
