// 템플릿 · 목록(여러 객체 — 상품 목록 · 주문 표) — 영역 filter → header → actions → notice → main(D10 ④)
// 왼쪽 필터 영역(filter)은 94 Split filter(부모 760부터 208 + 32 · 세로선 · 아래는 숨김 — 드로어는 ListPageFilterToggle(= 94 FilterToggle) 안)
// 근거: SAP Fiori List Report(「여러 객체면 목록」) · Primer PageLayout Pane(position start) · 70 화면1 · 화면2 · 판정 「1AB 둘다」
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { Split } from "../layout/Grid.tsx"
import {
  actionsOf,
  BandHead,
  Banded,
  BodySlot,
  HeadSlot,
  NoticeSlot,
} from "./page-head.tsx"
import type { PageHeadSlots } from "./types.ts"

export type ListPageProps = DomProps &
  PageHeadSlots & {
    /** 페이지 너비 — page 1200(기본 · 웹) · full(어드민) */
    width?: "page" | "full"
    /** 왼쪽 필터 영역 — 이름(aside의 aria-label)과 내용(FilterPanel). 없으면 한 열 */
    filter?: DomProps & { label: string; children: ReactNode }
    /** 결과(검색 줄 · 걸린 조건 · CardGrid · ListPanel · 페이지 번호) */
    children: ReactNode
  }

/** 목록 템플릿 — 왼쪽 필터 영역이 있으면 열마다 위아래 --sec(필터 영역의 세로선이 헤더 아래부터 닿게 — W2 판정 3-3) */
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
  const actions = actionsOf({ primaryAction, secondaryActions })
  // 밴드 헤더(header.band — 결정 161 G4)면 헤더 행은 템플릿 맨 위 화면 너비 밴드 안으로(필터 영역 위 — 밴드 아래에서 필터 영역 · 결과가 나뉨)
  const band = header?.band ? (
    <BandHead header={header} actions={actions} width={width} />
  ) : null
  const body = (
    <>
      {band == null && <HeadSlot header={header} actions={actions} />}
      <NoticeSlot notice={notice} />
      <BodySlot header={header} loading={loading}>
        <div className="kui-page-main" data-slot="page-main">
          {children}
        </div>
      </BodySlot>
    </>
  )
  return (
    <Banded band={band}>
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
    </Banded>
  )
}

export type ListPageFilterToggleProps = DomProps & {
  /** 필터 드로어 버튼(36 FilterDrawer) */
  children: ReactNode
}

/** 왼쪽 필터 영역이 숨는 너비(목록 템플릿 760 아래)에서만 보이는 영역 — 검색 줄 안의 필터 드로어 버튼을 담는다.
 *  94 FilterToggle과 같은 것(목록 템플릿 밖 Split filter에도 쓰는 이름 — 결정 162 G23-1) — 컨테이너 쿼리 kui-filter 하나로 필터 영역과 함께 바뀐다 */
export function ListPageFilterToggle({
  children,
  ...rest
}: ListPageFilterToggleProps) {
  return (
    <div
      {...domProps(rest, "list-filter-toggle")}
      className="kui-filter-toggle"
    >
      {children}
    </div>
  )
}
