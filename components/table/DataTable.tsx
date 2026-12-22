// 39 DataTable — 표(폰 너비이면 리스트 · 반 화면 너비는 표 그대로 가로 스크롤). "use client"가 없다: 셀 내용만 여기서 만들고 행 · 셀 요소는 DataTableView(클라이언트)가 만든다(명세 30의 0.6)
// 서버가 행 · 셀 요소를 만들면 스트림 중에 행이 빠진다(React #418 — 대런 웹 kit/table-view.tsx:3-9)
// 원본: 대런 어드민 kit/data-table.tsx:37-344 · 웹 kit/responsive-table.tsx:27-125
import type { ReactNode } from "react"

import type { DomProps } from "../core/dom-props.ts"
import { DataTableView } from "./DataTableView.tsx"
import {
  nextSort,
  type Column,
  type TableSort,
  type ViewColumn,
} from "./table-types.ts"

export type DataTableProps<T extends { id: string }> = DomProps & {
  /** 표와 리스트의 접근 가능한 이름 */
  label: string
  columns: Column<T>[]
  rows: readonly T[]
  /** 지금 정렬 — sort · defaultSort · onSortChange · sortHref가 다 없으면 정렬 헤더를 그리지 않는다. 정렬은 앱(서버)이 한다 */
  sort?: TableSort
  defaultSort?: TableSort
  onSortChange?: (sort: TableSort) => void
  /** 정렬을 링크로 — 자바스크립트 없이도 된다(05 30-7). 이동은 replace(05 70-7) */
  sortHref?: (sort: TableSort) => string
  /** 끝 열에 40 RowMenu */
  rowMenu?: (row: T) => ReactNode
  /** 행 이름 — 선택 · 행 메뉴가 있으면 필수(05 30-5) */
  rowName?: (row: T) => string
  /** 행이 없을 때 — 기본 67 */
  empty?: ReactNode
  isLoading?: boolean
  /** 불러오는 동안 표 · 리스트의 이름이자 읽는 상태 글 — 없으면 「label — 불러오는 중」. 다 불러온 뒤 읽는 건수 글(「label — n건」)은 그대로 */
  loadingLabel?: string
  /** 스켈레톤 행 수 — 페이지 크기를 전달한다(대런 10) */
  skeletonRows?: number
  /** 좁을 때 — list: 부모 400 아래(폰) 리스트 · 400-639는 표 그대로 가로 스크롤 / scroll: 늘 가로 스크롤 */
  narrow?: "list" | "scroll"
  /** narrow="list"에서 리스트로 바뀌는 부모 너비(이 값 아래) — 기본 400(폰). 열이 많아 반 화면(400-639)에서도 많이 밀리면 640 · 목록 옆 상세와 같은 단으로 800.
   *  값은 단계 셋(PatternFly Table gridBreakPoint처럼 이름 단계 — 컨테이너 쿼리라 임의 값을 받지 않음) */
  listBelow?: 400 | 640 | 800
  /** 리스트 한 항목 — 없으면 열에서 만든다 */
  listItem?: (row: T) => ReactNode
  /** 표의 최소 너비(px) — 칸이 이보다 좁으면 표 안에서 가로로 넘김. 기본은 놓인 자리가 정한다: 760 ·
   *  목록 · 상세 템플릿(ListDetailPage)의 목록 칸 안은 0(칸을 따름 — 열 너비는 보이는 열의 내용으로 정해짐). 주면 그 값이 이김 */
  minWidth?: number
  /** 지금 행(상세 패널과 이어진 행) */
  currentId?: string
  selectionMode?: "none" | "multiple"
  selectedKeys?: readonly string[]
  defaultSelectedKeys?: readonly string[]
  onSelectionChange?: (keys: string[]) => void
  /** card = 바깥 테두리 + radius · flush = 패널 안 */
  variant?: "card" | "flush"
  /** 큰 표(수백 행 이상)의 창 그리기 — 보이는 행 + 앞뒤 여유(overscan · 기본 10행) + 포커스 행만 그린다. 행은 그대로 tr · li.
   *  스크린 리더 읽기 모드 · 브라우저 찾기(Ctrl+F)는 그린 행만 본다 — 기본 꺼짐 · 앱의 검색 · 필터와 함께 쓴다 */
  virtualize?: boolean | { overscan?: number }
}

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  rowMenu,
  rowName,
  listItem,
  sortHref,
  sort,
  defaultSort,
  selectionMode = "none",
  ...rest
}: DataTableProps<T>) {
  // 개발 때만 던진다 — 운영에서는 행 id로 이름을 대신한다(DataTableView r.name ?? r.id)
  if (
    process.env.NODE_ENV !== "production" &&
    (selectionMode !== "none" || rowMenu) &&
    !rowName
  )
    throw new Error("DataTable: 선택이나 행 메뉴가 있으면 rowName이 필요합니다")
  if (process.env.NODE_ENV !== "production") {
    // 열 숨김(hideBelow) — 행 머리 열 · 고정 열은 숨기지 않는다(행 이름 · 늘 보이는 동작이 사라짐)
    const head = columns.find((c) => c.isRowHeader) ?? columns[0]
    for (const c of columns) {
      const hide = c.hideBelow
      if (!hide) continue
      if (c === head || c.pin)
        throw new Error(
          `DataTable: 행 머리 열 · 고정 열(pin)은 hideBelow로 숨기지 않습니다 — ${c.id}`
        )
      const below = rest.listBelow ?? 400
      if ((rest.narrow ?? "list") === "list" && hide <= below)
        console.warn(
          `kriedombu-ui DataTable: ${c.id} 열의 hideBelow ${hide}가 리스트로 바뀌는 너비(listBelow ${below}) 이하라 효과가 없습니다.`
        )
    }
  }
  // 함수(cell)는 클라이언트로 전달하지 않는다
  const cols = columns.map(
    (c) =>
      Object.fromEntries(
        Object.entries(c).filter(([k]) => k !== "cell")
      ) as ViewColumn
  )
  const now = sort ?? defaultSort
  // 열마다 헤더를 누르면 갈 곳(next)과 리스트의 정렬 메뉴가 갈 두 방향
  const sortHrefs = sortHref
    ? Object.fromEntries(
        columns
          .filter((c) => c.isSortable)
          .map((c) => [
            c.id,
            {
              next: sortHref(nextSort(now, c.id)),
              ascending: sortHref({ column: c.id, direction: "ascending" }),
              descending: sortHref({ column: c.id, direction: "descending" }),
            },
          ])
      )
    : undefined
  return (
    <DataTableView
      {...rest}
      columns={cols}
      rows={rows.map((r) => ({
        id: r.id,
        name: rowName?.(r),
        cells: columns.map((c) => c.cell(r)),
        menu: rowMenu?.(r),
        item: listItem?.(r),
      }))}
      hasMenu={Boolean(rowMenu)}
      sort={sort}
      defaultSort={defaultSort}
      sortHrefs={sortHrefs}
      canSort={Boolean(sort || defaultSort || rest.onSortChange || sortHref)}
      selectionMode={selectionMode}
    />
  )
}
