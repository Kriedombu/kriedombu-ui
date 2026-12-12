// 화면2 목록(어드민 표) — 목록 템플릿 ListPage(full · D10 ④) — 81 + 상단 바 → 83(제목 · 설명 · 등록 버튼) → 화면2r ListPanel(검색 19 · 필터 36 · 정렬 31 · 칩 37 · 표 39 · 41)
// 조건은 주소(101 useListQuery — 필터 · 정렬 · 검색 replace, 페이지 push). 데이터는 서버가 정적 데모 값(lib/mock)에서 받아 전달한다
// 필터는 36 FilterPick(상태 — 툴바가 이미 role=search라 버튼만 · 05 36)
import type { Metadata } from "next"
import { Plus } from "lucide-react"
import { ListPage, Skeleton, type ListPageProps } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { OrderPage } from "@/lib/screens/types"

import { ErrorFill, ForbiddenFill, GuestFill } from "../../../_sample/fills"
import { readState, type SearchParams } from "../../../_sample/states"
import { getJson } from "../../../_sample/server-api"
import { OrdersList } from "./orders-list"

const c = screenCopy.orders
export const metadata: Metadata = { title: c.title }

const KEYS = ["q", "st", "sort", "page", "size"] as const

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  const state = readState(sp)
  // 헤더 · 주요 액션(등록 — 링크 버튼 하나 · 글 앞 더하기 아이콘 · 결정 161 G3-1)은 목록 템플릿이 그린다
  const head = {
    width: "full",
    header: { title: c.title, description: c.description },
    primaryAction: {
      label: c.create,
      icon: Plus,
      href: "/screens/admin/products/new",
    },
  } satisfies Omit<ListPageProps, "children">
  if (state === "loading")
    return (
      <ListPage
        {...head}
        loading={{ label: c.loading, "data-testid": "loading" }}
      >
        <div className="grid gap-(--kui-k)">
          <Skeleton shape="box" />
          <Skeleton lines={6} />
        </div>
      </ListPage>
    )
  const q = new URLSearchParams()
  for (const k of KEYS) {
    const v = sp[k]
    if (typeof v === "string" && v) q.set(k, v)
  }
  const r = await getJson<OrderPage>(`/admin/orders?${q}`, state)
  if (!r.ok) {
    if (r.status === 401) return <GuestFill next="/screens/admin/orders" />
    if (r.status === 403) return <ForbiddenFill home="/screens/admin" />
    return (
      <ListPage {...head}>
        <ErrorFill title={c.errorTitle} />
      </ListPage>
    )
  }
  return (
    <ListPage {...head}>
      <OrdersList data={r.data} />
    </ListPage>
  )
}
