// 틀 · 목록(여러 객체 — 상품 목록 · 주문 표) — 영역 filter → header → actions → notice → main(D10 ④)
// 왼쪽 필터 칸(filter)은 94 Split filter(부모 760부터 208 + 32 · 세로선 · 아래는 숨김 — 서랍은 ListPageFilterToggle 안)
// 근거: SAP Fiori List Report(「여러 객체면 목록」) · Primer PageLayout Pane(position start) · 70 화면1 · 화면2 · 판정 「1AB 둘다」
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { Split } from "../layout/Grid.tsx"
import { actionsOf, BodySlot, HeadSlot, NoticeSlot } from "./page-head.tsx"
import type { PageHeadSlots } from "./types.ts"

export type ListPageProps = DomProps &
  PageHeadSlots & {
    /** 페이지 폭 — page 1200(기본 · 웹) · full(어드민) */
    width?: "page" | "full"
    /** 왼쪽 필터 칸 — 이름(aside의 aria-label)과 내용(FilterPanel). 없으면 한 열 */
    filter?: DomProps & { label: string; children: ReactNode }
    /** 결과(검색 줄 · 걸린 조건 · CardGrid · ListPanel · 페이지 번호) */
    children: ReactNode
  }

/** 목록 틀 — 왼쪽 필터 칸이 있으면 칸마다 위아래 --sec(필터 칸의 세로선이 머리글 아래부터 닿게 — W2 판정 3-3) */
export function ListPage({
  width = "page",
  header,
  primaryAction,
  secondaryActions,
  notice,
  loading,
  filter,
  children,
  ...rest
}: ListPageProps) {
  const body = (
    <>
      <HeadSlot
        header={header}
        actions={actionsOf({ primaryAction, secondaryActions })}
      />
      <NoticeSlot notice={notice} />
      <BodySlot header={header} loading={loading}>
        <div className="kui-page-main" data-slot="page-main">
          {children}
        </div>
      </BodySlot>
    </>
  )
  return (
    <Container size={width}>
      <div
        {...domProps(rest, "list-page")}
        className="kui-page"
        data-filter={filter ? "" : undefined}
      >
        {filter ? (
          <Split layout="filter">
            <aside
              {...domProps(filter, "list-filter")}
              aria-label={filter.label}
              className="kui-list-filter"
            >
              {filter.children}
            </aside>
            <div className="kui-page-body" data-slot="page-body">
              {body}
            </div>
          </Split>
        ) : (
          body
        )}
      </div>
    </Container>
  )
}

export type ListPageFilterToggleProps = DomProps & {
  /** 필터 서랍 단추(36 FilterDrawer) */
  children: ReactNode
}

/** 왼쪽 필터 칸이 숨는 폭(목록 틀 760 아래)에서만 보이는 자리 — 검색 줄 안의 필터 서랍 단추를 담는다 */
export function ListPageFilterToggle({
  children,
  ...rest
}: ListPageFilterToggleProps) {
  return (
    <div
      {...domProps(rest, "list-filter-toggle")}
      className="kui-list-filter-toggle"
    >
      {children}
    </div>
  )
}
