"use client"

// 화면2r ListPanel — 주소가 조건을 든다(101 useListQuery · 필터 · 정렬 · 검색 replace, 페이지 push)
// 필터 슬롯은 36 필터 버튼(FilterPick — 점선 · 고른 값만 · 패널 아래 해제)
import {
  ButtonLink,
  CellEnd,
  CellLink,
  DataTable,
  EmptyState,
  FilterPick,
  ListPanel,
  Pagination,
  SearchField,
  SortMenu,
  StatusBadge,
  type Column,
} from "kriedombu-ui"
import { useListQuery } from "kriedombu-ui/app/next"

import { Section } from "./_section"
import { ORDERS, STATES, TONE, won, type Order } from "./_orders"

const PATH = "/parts/list-panel"
const ALL: Order[] = Array.from({ length: 23 }, (_, i) => {
  const o = ORDERS[i % ORDERS.length]
  return {
    ...o,
    id: `OR-${String(3000 + i)}`,
    co: o.co.slice(0, 18),
    st: STATES[i % 5],
    amt: o.amt + i,
  }
})
const SIZE = 6
const SORTS = [
  { value: "-day", label: "최근 주문순" },
  { value: "day", label: "오래된 주문순" },
  { value: "-amt", label: "금액 높은순" },
  { value: "amt", label: "금액 낮은순" },
]

function Screen() {
  const nav = useListQuery({ sortDefault: "-day" })
  const sp = nav.params
  const q = sp.get("q") ?? ""
  const st = sp.get("st") ?? ""
  const co = sp.get("co") ?? ""
  const sort = sp.get("sort") ?? "-day"
  const page = Number(sp.get("page") ?? 1)
  const loading = sp.get("loading") === "1"
  const hit = ALL.filter(
    (o) =>
      (!q || `${o.id}${o.co}${o.goods}`.includes(q)) &&
      (!st || o.st === st) &&
      (!co || o.co === co)
  )
  const key = sort.replace("-", "") as "day" | "amt"
  const dir = sort.startsWith("-") ? -1 : 1
  const rows = [...hit].sort((a, b) =>
    a[key] < b[key] ? -dir : a[key] > b[key] ? dir : 0
  )
  const at = Number.isInteger(page) && page > 0 ? page : 1
  const shown = rows.slice((at - 1) * SIZE, at * SIZE)
  const conds = [
    q && { key: "q", label: `검색: ${q}` },
    st && { key: "st", label: `상태: ${st}` },
    co && { key: "co", label: `거래처: ${co}` },
  ].filter(Boolean) as { key: string; label: string }[]
  const query = Object.fromEntries(sp)
  const clearHref = nav.hrefWith({ q: null, st: null, co: null })
  const columns: Column<Order>[] = [
    {
      id: "id",
      label: "주문번호",
      isRowHeader: true,
      isNowrap: true,
      cell: (o) => <CellLink href={`${PATH}?view=${o.id}`}>{o.id}</CellLink>,
    },
    {
      id: "amt",
      label: "금액",
      isNumeric: true,
      isSortable: true,
      cell: (o) => won(o.amt),
    },
    {
      id: "co",
      label: "거래처",
      cell: (o) => (
        <CellEnd
          action={
            co !== o.co ? (
              <a
                href={nav.hrefWith({ co: o.co })}
                // 같은 글 링크가 여럿 — 이름은 보이는 글로 시작하고 대상을 덧붙인다(WCAG 2.5.3 · axe label-content-name-mismatch)
                aria-label={`이 거래처만 보기: ${o.co}`}
                onClick={(e) => {
                  e.preventDefault()
                  nav.set({ co: o.co })
                }}
              >
                이 거래처만 보기
              </a>
            ) : null
          }
        >
          {o.co}
        </CellEnd>
      ),
    },
    {
      id: "st",
      label: "상태",
      fit: STATES.map((s) => (
        <StatusBadge key={s} tone={TONE[s]}>
          {s}
        </StatusBadge>
      )),
      cell: (o) => <StatusBadge tone={TONE[o.st]}>{o.st}</StatusBadge>,
    },
    {
      id: "day",
      label: "주문일",
      isNowrap: true,
      isSortable: true,
      cell: (o) => o.day,
    },
  ]
  const missing = hit.length > 0 && shown.length === 0
  return (
    <ListPanel
      data-testid="panel"
      searchLabel="주문 필터"
      isLoading={loading}
      total={hit.length}
      allTotal={ALL.length}
      toolbar={
        <>
          <SearchField
            data-testid="search"
            label="주문 필터"
            placeholder="주문번호 · 거래처 · 상품"
            value={q}
            onSearch={(v) => nav.set({ q: v || null })}
            name="q"
            action={PATH}
          />
          <FilterPick
            data-testid="st"
            label="상태"
            options={STATES.map((s) => ({ value: s, label: s }))}
            value={st || null}
            onChange={(v) => nav.set({ st: v })}
          />
        </>
      }
      sort={
        <SortMenu
          data-testid="sort"
          options={SORTS}
          value={sort}
          onChange={(v) => nav.set({ sort: v })}
        />
      }
      conditions={{
        items: conds,
        getRemoveHref: (k) => nav.hrefWith({ [k]: null }),
        clearHref,
      }}
      pagination={
        <Pagination
          data-testid="pager"
          page={page}
          size={SIZE}
          total={hit.length}
          path={PATH}
          query={query}
        />
      }
    >
      <DataTable
        data-testid="table"
        variant="flush"
        label="주문 목록"
        columns={columns}
        rows={shown}
        isLoading={loading}
        skeletonRows={SIZE}
        minWidth={720}
        sort={{ column: key, direction: dir < 0 ? "descending" : "ascending" }}
        sortHref={(s) =>
          nav.hrefWith({
            sort: `${s.direction === "descending" ? "-" : ""}${s.column}`,
          })
        }
        empty={
          missing ? (
            <EmptyState
              title="없는 페이지입니다"
              actions={
                <ButtonLink
                  variant="outline"
                  href={nav.hrefWith({ page: null })}
                >
                  첫 페이지로
                </ButtonLink>
              }
            />
          ) : conds.length ? (
            <EmptyState
              title="조건에 맞는 주문이 없습니다"
              description="조건을 줄이거나 다른 검색어를 입력해 주십시오."
              actions={
                <ButtonLink variant="outline" href={clearHref}>
                  필터 초기화
                </ButtonLink>
              }
            />
          ) : (
            <EmptyState title="주문이 없습니다" />
          )
        }
      />
    </ListPanel>
  )
}

export default function ListPanelDemo() {
  return (
    <>
      <Section id="screen" title="목록 패널 — 툴바 · 조건 행 · 표 · 페이지">
        <Screen />
      </Section>
      <div style={{ height: 900 }} data-testid="spacer" />
    </>
  )
}
