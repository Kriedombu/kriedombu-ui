"use client"

// 화면1 본문 — 제목 줄(83 · 건수) → 위쪽 줄(검색 · 정렬) → 37 조건 줄 → 카드 격자(50 · 테두리 없는 상품 카드) → 41
// 조건은 주소(101 — 검색 · 정렬 replace, 페이지 push). 조건을 바꾸는 동안 앞 카드가 남고 「목록을 불러오는 중」을 읽는다
import { Package } from "lucide-react"
import {
  Alert,
  ButtonLink,
  CardGrid,
  EmptyState,
  FilterChips,
  PageHead,
  Pagination,
  Price,
  ProductCard,
  SearchField,
  SortMenu,
  StatusBadge,
} from "kriedombu-ui"
import { ListPending, useListQuery } from "kriedombu-ui/next"

import { won } from "@/lib/screens/copy"
import { screenCopy } from "@/lib/screens/screen-copy"
import type { Product, ProductPage } from "@/lib/screens/types"

const c = screenCopy.products
const d = screenCopy.detail
const PATH = "/screens/products"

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
}: {
  data: ProductPage
  size: "sm" | "md" | "lg"
  total: string
}) {
  const nav = useListQuery({ sortDefault: "new" })
  const sp = nav.params
  const q = sp.get("q") ?? ""
  const sort = sp.get("sort") ?? "new"
  const conds = q ? [{ key: "q", label: screenCopy.orders.searchChip(q) }] : []
  const clearHref = nav.hrefWith({ q: null })
  const o = data.outcome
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
      <div className="flex flex-col gap-(--kui-k)">
        <div
          role="search"
          aria-label={c.searchLabel}
          className="flex min-w-0 flex-wrap items-center gap-(--kui-k)"
        >
          <div className="min-w-0 flex-1 basis-[260px]">
            <SearchField
              label={c.searchLabel}
              placeholder={c.searchPlaceholder}
              value={q}
              onSearch={(v) => nav.set({ q: v || null })}
              name="q"
              action={PATH}
              keep={{
                sort: sp.get("sort") ?? undefined,
                cards: sp.get("cards") ?? undefined,
              }}
            />
          </div>
          <SortMenu
            options={c.sort}
            value={sort}
            onChange={(v) => nav.set({ sort: v })}
          />
          <ListPending />
        </div>
        <FilterChips
          items={conds}
          getRemoveHref={(k) => nav.hrefWith({ [k]: null })}
          clearHref={clearHref}
          total={data.total}
          allTotal={data.allTotal}
          unit="개"
          isLoading={nav.isPending}
        />
      </div>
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
        <div aria-busy={nav.isPending || undefined} className="min-w-0">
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
      />
    </>
  )
}
