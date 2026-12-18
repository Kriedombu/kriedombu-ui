// 화면1 목록(상품 · 웹)(명세 70 화면1 · 판정 1AB 2A 3B) — 80 → 83(제목 · 건수 · 필터 버튼) → 37(걸린 조건) → 94 CardGrid의 50 → 41. 정렬은 31
// 카드는 화면이 작게 · 보통 · 크게를 고르고 끝까지 채운다(?cards=sm|md|lg — 3B). 필터 위치는 둘이고 앱이 고른다 — 왼쪽(기본 · 부모 760부터 208 + 32, 아래는 36 드로어) · 위쪽(?filter=top — 제목 아래 가로 줄)
import type { Metadata } from "next"
import { CardGrid, ListPage, Skeleton } from "kriedombu-ui"

import { count } from "@/lib/screens/copy"
import { screenCopy } from "@/lib/screens/screen-copy"
import type { ProductPage } from "@/lib/screens/types"

import { ErrorFill, ForbiddenFill } from "../../../_sample/fills"
import { one, readState, type SearchParams } from "../../../_sample/states"
import { getJson } from "../../../_sample/server-api"
import { ProductsList } from "./products-list"

const c = screenCopy.products
export const metadata: Metadata = { title: c.title }
const KEYS = ["q", "cat", "stock", "sort", "page", "size"] as const
const SIZES = ["sm", "md", "lg"] as const

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  const state = readState(sp)
  const asked = one(sp.cards)
  const size = SIZES.find((s) => s === asked) ?? "md"
  if (state === "loading")
    return (
      <ListPage
        header={{ title: c.title, description: c.description }}
        loading={{ label: c.loading, "data-testid": "loading" }}
      >
        <CardGrid size={size}>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex flex-col gap-(--kui-k)">
              {/* 네모는 감싼 것이 높이를 정함 — 상품 사진 기본 비율 1:1 */}
              <div className="aspect-square">
                <Skeleton shape="box" />
              </div>
              <Skeleton lines={2} />
            </div>
          ))}
        </CardGrid>
      </ListPage>
    )
  const q = new URLSearchParams()
  for (const k of KEYS) {
    const v = sp[k]
    if (typeof v === "string" && v) q.set(k, v)
  }
  const r = await getJson<ProductPage>(`/products?${q}`, state)
  if (!r.ok) {
    if (r.status === 403) return <ForbiddenFill home="/screens/products" />
    return (
      <ListPage header={{ title: c.title, description: c.description }}>
        <ErrorFill title={c.errorTitle} />
      </ListPage>
    )
  }
  const filterAt = one(sp.filter) === "top" ? "top" : "left"
  // 페이지 레이아웃(너비 · 필터 영역 · 위아래 여백)는 목록 템플릿 ListPage — 본문 안에서 건수 · 얼럿과 함께 그린다
  return (
    <ProductsList
      data={r.data}
      size={size}
      filterAt={filterAt}
      total={count(r.data.total, "개")}
    />
  )
}
