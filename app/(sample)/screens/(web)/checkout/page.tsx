// 화면4 폼(주문서 · 웹)(명세 70 화면4 · 판정 「5번도 둘다 가능하긴한데 A도 좌우 마진을 주는게 좋지 않겠니?」 · 1B 2B 3B)
// Container wide(880 · 좌우 여백 포함)로 가운데 — 부모 800부터 본문 1fr + 320, 아래는 요약 판이 맨 아래. 배치 선택 ?layout=one(한 열 560 · 요약이 아래)
import type { Metadata } from "next"
import { ButtonLink, EmptyState, Skeleton, Split } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { Checkout } from "@/lib/screens/types"

import {
  ErrorFill,
  ForbiddenFill,
  GuestFill,
  LoadingFill,
} from "../../../_sample/fills"
import { PageBody } from "../../../_sample/page-body"
import { one, readState, type SearchParams } from "../../../_sample/states"
import { getJson } from "../../../_sample/server-api"
import { CheckoutForm } from "./checkout-form"

const c = screenCopy.checkout
export const metadata: Metadata = { title: c.title }

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  const state = readState(sp)
  const layout = one(sp.layout) === "one" ? "one" : "side"
  if (state === "loading")
    return (
      <PageBody size="wide">
        <h1 className="sr-only">{c.loading}</h1>
        <LoadingFill label={c.loading}>
          <Split layout="aside" asideWidth={320}>
            <Skeleton shape="box" />
            <Skeleton shape="box" />
          </Split>
        </LoadingFill>
      </PageBody>
    )
  const r = await getJson<Checkout>("/checkout", state)
  if (!r.ok) {
    if (r.status === 401) return <GuestFill next="/screens/checkout" />
    if (r.status === 403) return <ForbiddenFill home="/screens/products" />
    return (
      <PageBody size="wide">
        <h1 className="sr-only">{c.errorTitle}</h1>
        <ErrorFill title={c.errorTitle} />
      </PageBody>
    )
  }
  if (r.data.lines.length === 0)
    return (
      <PageBody size="wide">
        <h1 className="sr-only">{c.title}</h1>
        <EmptyState
          level={2}
          title={c.emptyTitle}
          description={c.emptyText}
          actions={
            <ButtonLink href="/screens/products">{c.toProducts}</ButtonLink>
          }
        />
      </PageBody>
    )
  return (
    <PageBody size="wide">
      <CheckoutForm data={r.data} state={state} layout={layout} />
    </PageBody>
  )
}
