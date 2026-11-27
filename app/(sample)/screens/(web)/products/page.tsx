// 화면1 목록(상품 · 웹)(명세 70 화면1 · 판정 1AB 2A 3B) — 80 → 83(제목 · 건수 · 필터 단추) → 37(걸린 조건) → 94 CardGrid의 50 → 41. 정렬은 31
// 카드는 화면이 작게 · 보통 · 크게를 고르고 끝까지 채운다(?size=sm|md|lg — 3B). 필터 자리(왼쪽 208 · 위쪽 줄)는 36이 들어온 뒤에 놓는다(지시)
import type { Metadata } from "next"
import { CardGrid, PageHead, Skeleton } from "kriedombu-ui"

import { count } from "@/lib/screens/copy"
import { screenCopy } from "@/lib/screens/screen-copy"
import type { ProductPage } from "@/lib/screens/types"

import { ErrorFill, ForbiddenFill, LoadingFill } from "../../../_sample/fills"
import { PageBody } from "../../../_sample/page-body"
import { one, readState, type SearchParams } from "../../../_sample/states"
import { getJson } from "../../../_sample/server-api"
import { ProductsList } from "./products-list"

const c = screenCopy.products
export const metadata: Metadata = { title: c.title }
const KEYS = ["q", "sort", "page", "size"] as const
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
      <PageBody>
        <PageHead title={c.title} description={c.description} />
        <LoadingFill label={c.loading}>
          <CardGrid size={size}>
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="flex flex-col gap-(--kui-k)">
                <Skeleton shape="box" />
                <Skeleton lines={2} />
              </div>
            ))}
          </CardGrid>
        </LoadingFill>
      </PageBody>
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
      <PageBody>
        <PageHead title={c.title} description={c.description} />
        <ErrorFill title={c.errorTitle} />
      </PageBody>
    )
  }
  return (
    <PageBody>
      <ProductsList
        data={r.data}
        size={size}
        total={count(r.data.total, "개")}
      />
    </PageBody>
  )
}
