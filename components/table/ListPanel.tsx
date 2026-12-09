"use client"

// 화면2r ListPanel — 어드민 목록 한 화면의 틀(명세 30의 화면2r · 05 30-32 · 30-33 · 30-35 · 70-7)
// 판(48) → 도구 줄(role=search: 검색 19 · 필터 단추 36 · 오른쪽 끝 정렬) → 조건 줄(37 + 결과 수) → 표(39 flush) → 페이지(41)
// 도구 줄의 값과 주소 잇기는 101(useListQuery). 조건이 생기고 사라져도 표의 자리가 같다(조건 줄 최소 32)
// 원본: 대런 어드민 (admin)/orders/_components/orders-list.tsx:138-274 · kit/toolbar.tsx:29-336 · kit/filter-chips.tsx:10-75 · 견본 되살림-D.jsx:57-90 · 110-139 · 부품.css:392-397 · 409
import type { ReactNode } from "react"

import { Panel } from "../card/Panel.tsx"
import { FilterChips, type FilterChipsProps } from "../choice/FilterChips.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SearchScope } from "../input/search-scope.tsx"

export type ListPanelProps = DomProps & {
  /** 도구 줄과 검색 칸의 이름(05 30-33) — 「주문 필터」 */
  searchLabel: string
  /** 검색(19) · 필터 단추(36)들 */
  toolbar?: ReactNode
  /** 오른쪽 끝의 정렬(31 SortMenu) */
  sort?: ReactNode
  /** 조건 줄(37) — 결과 수는 아래 total · allTotal에서 */
  conditions?: Omit<
    FilterChipsProps,
    "total" | "allTotal" | "unit" | "isLoading"
  >
  total?: number
  /** 서버가 주면 「결과 n건 / 전체 n건」 */
  allTotal?: number
  unit?: string
  /** 불러오는 동안 결과 수는 앞 수를 지키고 다 온 뒤 한 번 읽음(05 30-35) */
  isLoading?: boolean
  /** 표(39 variant="flush") */
  children: ReactNode
  /** 페이지(41) */
  pagination?: ReactNode
}

export function ListPanel({
  searchLabel,
  toolbar,
  sort,
  conditions,
  total,
  allTotal,
  unit,
  isLoading = false,
  children,
  pagination,
  ...rest
}: ListPanelProps) {
  return (
    <Panel {...domProps(rest)} as="div">
      <div data-slot="list-panel" className="kui-listing">
        <div
          role="search"
          aria-label={searchLabel}
          className="kui-listing-tools"
          data-print-hide=""
        >
          <SearchScope>{toolbar}</SearchScope>
          {sort && <div className="kui-listing-sort">{sort}</div>}
        </div>
        <div className="kui-listing-conds">
          <FilterChips
            {...conditions}
            items={conditions?.items ?? []}
            total={total}
            allTotal={allTotal}
            unit={unit}
            isLoading={isLoading}
          />
        </div>
        <div className="kui-listing-body" aria-busy={isLoading || undefined}>
          {children}
        </div>
        {pagination}
      </div>
    </Panel>
  )
}
