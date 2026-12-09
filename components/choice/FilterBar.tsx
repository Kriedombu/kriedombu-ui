// 36 필터 줄(FilterBar) — 목록 위 도구 줄: 검색 구역(role=search + 이름) → 검색 칸 19 · 필터 단추 FilterPick들 · 오른쪽 끝 정렬(31 SortMenu)
// 원본: 대런 어드민 kit/toolbar.tsx:36-53(Toolbar) · 견본 되살림-D.jsx:119-121 · 부품.css:392. 사이 8, 줄바꿈 됨
// 칩 줄 옆에 서서 높이 32를 쓰려면 data-height="chip"을 준다(05 10-26) — 안의 필터 · 정렬 단추가 32
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { SearchScope } from "../input/search-scope.tsx"

export type FilterBarProps = DomProps & {
  /** 검색 구역의 이름 — 「주문 필터」 */
  label: string
  /** 검색 칸 · 필터 단추들 */
  children: ReactNode
  /** 오른쪽 끝의 정렬 */
  sort?: ReactNode
}

/** 서버 컴포넌트에서도 그린다 */
export function FilterBar({ label, children, sort, ...rest }: FilterBarProps) {
  return (
    <div
      {...domProps(rest, "filter-bar")}
      role="search"
      aria-label={label}
      className="kui-filter-bar"
    >
      <SearchScope>{children}</SearchScope>
      {sort && <div className="kui-filter-bar-sort">{sort}</div>}
    </div>
  )
}
