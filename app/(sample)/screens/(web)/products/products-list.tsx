"use client"

// 화면1 본문 — 제목 줄(83 · 건수) → 필터 · 정렬 → 37 조건 줄 → 카드 격자(50 · 테두리 없는 상품 카드) → 41
// 필터 자리(70 화면1): 왼쪽 — 부모 760부터 왼쪽 칸 208 + 사이 32(36 FilterPanel), 아래는 필터 단추가 36 서랍(오른쪽)을 연다 ·
// 위쪽 — 제목 아래 가로 줄(36 FilterBar: 검색 · 필터 단추 · 정렬, 좁으면 줄바꿈). 조건은 주소(101 — 필터 · 검색 · 정렬 replace, 페이지 push)
import { Package } from "lucide-react"
import {
  Alert,
  ButtonLink,
  CardGrid,
  EmptyState,
  FilterBar,
  FilterChips,
  FilterDrawer,
  FilterPanel,
  FilterPick,
  PageHead,
  Pagination,
  Price,
  ProductCard,
  SearchField,
  SortMenu,
  StatusBadge,
  type FilterPanelGroup,
} from "kriedombu-ui"
import { ListPending, useListQuery } from "kriedombu-ui/next"

import { won } from "@/lib/screens/copy"
import { screenCopy } from "@/lib/screens/screen-copy"
import type { Product, ProductPage } from "@/lib/screens/types"

const c = screenCopy.products
const d = screenCopy.detail
const PATH = "/screens/products"
const CATS = Object.keys(c.cats) as Product["category"][]

function Badges({ p }: { p: Product }) {
  return (
    <>
      {p.stock === "out" && (
        <StatusBadge tone="danger">{c.soldOut}</StatusBadge>
      )}
      {p.stock === "low" && <StatusBadge tone="warning">{c.low}</StatusBadge>}
      {p.isNew && <StatusBadge tone="info">{c.isNew}</StatusBadge>}
    </>
  )
}

export function ProductsList({
  data,
  size,
  total,
  filterAt,
}: {
  data: ProductPage
  size: "sm" | "md" | "lg"
  total: string
  filterAt: "left" | "top"
}) {
  const nav = useListQuery({ sortDefault: "new" })
  const sp = nav.params
  const q = sp.get("q") ?? ""
  const cat = (sp.get("cat") ?? "") as Product["category"] | ""
  const stock = sp.get("stock") === "1"
  const sort = sp.get("sort") ?? "new"
  const conds = [
    q && { key: "q", label: screenCopy.orders.searchChip(q) },
    cat && CATS.includes(cat) && { key: "cat", label: c.catChip(c.cats[cat]) },
    stock && { key: "stock", label: c.stockChip },
  ].filter(Boolean) as { key: string; label: string }[]
  const clearHref = nav.hrefWith({ q: null, cat: null, stock: null })
  const filterCount = (cat ? 1 : 0) + (stock ? 1 : 0)
  const o = data.outcome
  const groups: FilterPanelGroup[] = [
    {
      title: c.catTitle,
      items: [
        { label: c.catAll, href: nav.hrefWith({ cat: null }), isCurrent: !cat },
        ...data.cats
          .filter((x) => x.count > 0)
          .map((x) => ({
            key: x.key,
            label: c.cats[x.key],
            count: x.count,
            href: nav.hrefWith({ cat: x.key }),
            isCurrent: cat === x.key,
          })),
      ],
    },
    {
      title: c.showTitle,
      kind: "check",
      items: [],
      toggle: {
        label: c.inStock,
        href: nav.hrefWith({ stock: stock ? null : "1" }),
        isCurrent: stock,
      },
    },
  ]
  const search = (
    <SearchField
      label={c.searchLabel}
      placeholder={c.searchPlaceholder}
      value={q}
      onSearch={(v) => nav.set({ q: v || null })}
      name="q"
      action={PATH}
      keep={{
        cat: cat || undefined,
        stock: stock ? "1" : undefined,
        sort: sp.get("sort") ?? undefined,
        cards: sp.get("cards") ?? undefined,
        filter: sp.get("filter") ?? undefined,
      }}
    />
  )
  const sortMenu = (
    <SortMenu
      options={c.sort}
      value={sort}
      onChange={(v) => nav.set({ sort: v })}
    />
  )
  const list = (
    <div className="flex min-w-0 flex-col gap-(--kui-sec)">
      <FilterChips
        items={conds}
        getRemoveHref={(k) => nav.hrefWith({ [k]: null })}
        clearHref={clearHref}
        total={data.total}
        allTotal={data.allTotal}
        unit="개"
        isLoading={nav.isPending}
      />
      {data.items.length === 0 ? (
        <EmptyState
          title={c.emptyTitle}
          description={c.emptyText}
          actions={
            <ButtonLink variant="outline" href={clearHref}>
              {c.reset}
            </ButtonLink>
          }
        />
      ) : (
        <div
          id="product-grid"
          aria-busy={nav.isPending || undefined}
          className="min-w-0"
        >
          <CardGrid size={size} aria-label={c.listLabel}>
            {data.items.map((p, i) => (
              <ProductCard
                key={p.id}
                href={`${PATH}/${p.id}`}
                name={p.name}
                code={p.code}
                spec={p.spec}
                photo={{
                  src: null,
                  ratio: "1:1",
                  loading: i < 4 ? "eager" : "lazy",
                  fallbackIcon: <Package />,
                }}
                badges={<Badges p={p} />}
                price={
                  data.isGuest ? (
                    <Price value={c.guestPrice} />
                  ) : (
                    <Price value={won(p.price)} note={d.note} isStacked />
                  )
                }
              />
            ))}
          </CardGrid>
        </div>
      )}
      <Pagination
        page={data.page}
        size={data.size}
        total={data.total}
        path={PATH}
        query={Object.fromEntries(sp)}
        unit="개"
        scrollTargetId="product-grid"
      />
    </div>
  )
  return (
    <>
      <PageHead title={c.title} description={c.description} meta={total} />
      {o?.kind === "reject" && (
        <Alert
          tone="danger"
          live="alert"
          title={o.problem.title}
          description={o.problem.detail}
        />
      )}
      {o?.kind === "warn" && (
        <Alert
          tone="warning"
          title={o.warning.title}
          description={o.warning.detail}
        />
      )}
      {filterAt === "top" ? (
        <>
          <FilterBar
            label={c.filterLabel}
            sort={sortMenu}
            data-testid="filter-bar"
          >
            {search}
            <FilterPick
              label={c.catTitle}
              options={CATS.map((k) => ({ value: k, label: c.cats[k] }))}
              value={cat || null}
              onChange={(v) => nav.set({ cat: v })}
            />
            <FilterPick
              label={c.showTitle}
              options={[{ value: "1", label: c.inStock }]}
              value={stock ? "1" : null}
              onChange={(v) => nav.set({ stock: v })}
            />
            <ListPending />
          </FilterBar>
          {list}
        </>
      ) : (
        <div className="@container/filter min-w-0" data-testid="filter-wrap">
          <div className="grid min-w-0 gap-(--kui-sec) @min-[760px]/filter:grid-cols-[208px_minmax(0,1fr)] @min-[760px]/filter:gap-x-[32px]">
            <aside
              aria-label={c.filterLabel}
              className="min-w-0 @max-[760px]/filter:hidden"
              data-testid="filter-left"
            >
              <FilterPanel groups={groups} />
            </aside>
            <div className="flex min-w-0 flex-col gap-(--kui-k)">
              {/* 검색 줄도 36 FilterBar — 검색 칸 224-320 · 남는 폭은 정렬 앞 빈자리(W2 판정 2-6). 서랍 단추의 폭 기준은 바깥 틀(filter) */}
              <FilterBar
                label={c.searchLabel}
                sort={sortMenu}
                data-testid="search-bar"
              >
                {search}
                <div
                  className="@min-[760px]/filter:hidden"
                  data-testid="filter-drawer-box"
                >
                  <FilterDrawer
                    count={filterCount}
                    isLoading={nav.isPending}
                    resultLabel={data.total ? c.result(data.total) : undefined}
                    resetHref={nav.hrefWith({ cat: null, stock: null })}
                  >
                    <FilterPanel groups={groups} headingLevel={3} />
                  </FilterDrawer>
                </div>
                <ListPending />
              </FilterBar>
              {list}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
