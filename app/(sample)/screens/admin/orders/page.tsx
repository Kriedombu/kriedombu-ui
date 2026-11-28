// 화면2 목록(어드민 표) — 81 + 상단바 → 83(제목 · 설명 · 등록 단추) → 화면2r ListPanel(검색 19 · 필터 36 · 정렬 31 · 칩 37 · 표 39 · 41)
// 조건은 주소(101 useListQuery — 필터 · 정렬 · 검색 replace, 페이지 push). 데이터는 서버가 정적 견본 값(lib/mock)에서 받아 넘긴다
// 필터는 36 FilterPick(상태 — 도구 줄이 이미 role=search라 단추만 · 05 36)
import type { Metadata } from "next"
import { ButtonLink, PageHead, Skeleton } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { OrderPage } from "@/lib/screens/types"

import {
  ErrorFill,
  ForbiddenFill,
  GuestFill,
  LoadingFill,
} from "../../../_sample/fills"
import { PageBody } from "../../../_sample/page-body"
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
  const head = (
    <PageHead
      title={c.title}
      description={c.description}
      actions={
        <ButtonLink href="/screens/admin/products/new">{c.create}</ButtonLink>
      }
    />
  )
  if (state === "loading")
    return (
      <PageBody size="full">
        {head}
        <LoadingFill label={c.loading}>
          <Skeleton shape="box" />
          <Skeleton lines={6} />
        </LoadingFill>
      </PageBody>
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
      <PageBody size="full">
        {head}
        <ErrorFill title={c.errorTitle} />
      </PageBody>
    )
  }
  return (
    <PageBody size="full">
      {head}
      <OrdersList data={r.data} />
    </PageBody>
  )
}
