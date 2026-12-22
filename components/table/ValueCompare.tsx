"use client"

// 117 ValueCompare — 같은 항목의 두 값을 표로 나란히(명세 30의 117 · 05 30-14 · 30-30 · 30-31). 글을 견주지 않는다 — 다름은 앱이 state로
// 원본: 대런에 없음. 데모 데모.jsx:53-54 · 138 · 비교7.jsx:22 · 31 · 컴포넌트.css:146
// 좁은 꼴(narrow — 39 DataTable narrow와 같은 이름): list(기본)는 두 벌(표 · 목록)을 그리고 부모 480 아래(표 최소 너비)에서 목록만 —
//   display:none이라 읽기에도 하나만. 목록은 항목마다 이름 + 같음/다름 글(색만으로 가르지 않음 — WCAG 1.4.1) + 두 값의 이름 · 값 목록(dl).
//   scroll은 늘 표(넘치면 표 안에서 가로 스크롤)
import type { ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { ScrollShadow } from "../layout/ScrollShadow.tsx"
import { EmptyState } from "../notice/EmptyState.tsx"
import { StatusBadge } from "../status/StatusBadge.tsx"
import { EmptyValue } from "../text/Num.tsx"
import { DetailList } from "./DetailList.tsx"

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
  /** 좁을 때 — list: 부모 480(표 최소 너비) 아래 항목마다 이름 · 두 값 · 같음/다름 글 목록 / scroll: 늘 표(넘치면 가로 스크롤) */
  narrow?: "list" | "scroll"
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
  narrow = "list",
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
  // 강조 쪽 값 — 표 셀과 목록 값이 같은 표시(data-strong)
  const side = (r: CompareItem, k: "left" | "right") =>
    strong(r.state, k) ? "" : undefined
  return (
    <div
      {...domProps(rest, "value-compare")}
      className="kui-compare"
      data-narrow={narrow}
    >
      <div className="kui-compare-wide">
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
                  <td data-strong={side(r, "left")}>{value(r.left)}</td>
                  <td data-strong={side(r, "right")}>{value(r.right)}</td>
                  <td className="kui-compare-result">{badge(r.state)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollShadow>
      </div>
      {narrow === "list" && (
        <ul className="kui-compare-list" aria-label={label}>
          {rows.map((r) => (
            <li key={r.id} className="kui-compare-item" data-state={r.state}>
              <div className="kui-compare-item-head">
                <span className="kui-compare-item-name">{r.label}</span>
                {badge(r.state)}
              </div>
              <DetailList
                variant="bare"
                items={[
                  {
                    key: "left",
                    label: leftLabel,
                    value: (
                      <span data-strong={side(r, "left")}>{value(r.left)}</span>
                    ),
                  },
                  {
                    key: "right",
                    label: rightLabel,
                    value: (
                      <span data-strong={side(r, "right")}>
                        {value(r.right)}
                      </span>
                    ),
                  },
                ]}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
