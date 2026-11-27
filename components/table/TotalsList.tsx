// 45 TotalsList — 합계 표(명세 30의 45 · 05 30-14). 값은 오른쪽 · 고른 폭 숫자 · 줄바꿈 없음. 폭은 감싸는 쪽이 준다
// 원본: 대런 웹 cart-view.tsx:401-424 · checkout-form.tsx:514-533 · my/orders/[id]/page.tsx:318-337 · my/quotes/[id]/page.tsx:218-244 · 견본.jsx:34
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { EmptyState } from "../notice/EmptyState.tsx"
import { TableText } from "./table-text.tsx"

export type TotalsItem = { label: ReactNode; value: ReactNode; key?: string }

export type TotalsListProps = DomProps & {
  items: readonly TotalsItem[]
  /** 합계 줄 — null이고 줄도 없으면 empty */
  total: TotalsItem | null
  /** 합계 아래 보조 줄(지난 합계) */
  note?: ReactNode
  empty?: ReactNode
}

export function TotalsList({
  items,
  total,
  note,
  empty,
  ...rest
}: TotalsListProps) {
  if (!items.length && !total)
    return (
      <div {...domProps(rest)} data-slot="totals-list" data-empty="">
        {empty ?? (
          <EmptyState
            variant="line"
            title={<TableText pick="list.emptyNone" />}
          />
        )}
      </div>
    )
  return (
    <dl {...domProps(rest)} data-slot="totals-list" className="kui-totals">
      {items.map((it, i) => (
        <div key={it.key ?? i} className="kui-totals-row">
          <dt className="kui-totals-name">{it.label}</dt>
          <dd className="kui-totals-value">{it.value}</dd>
        </div>
      ))}
      {total && (
        // 줄 없이 합계만이면 위 선이 없다(05 30-14)
        <div
          className="kui-totals-row"
          data-total=""
          data-alone={items.length ? undefined : ""}
        >
          <dt className="kui-totals-name">{total.label}</dt>
          <dd className="kui-totals-value">{total.value}</dd>
          {note && <dd className="kui-totals-note">{note}</dd>}
        </div>
      )}
    </dl>
  )
}
