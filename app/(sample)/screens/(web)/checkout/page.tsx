// 화면4 폼(주문서 · 웹)(명세 70 화면4 · 판정 「5번도 둘다 가능하긴한데 A도 좌우 마진을 주는게 좋지 않겠니?」 · 1B 2B 3B)
// 폼 템플릿 FormPage wide(880 · 좌우 여백 포함 · D10 ④)로 가운데 — 부모 800부터 본문 1fr + 320, 아래는 요약 패널이 맨 아래. 배치 선택 ?layout=one(한 열 560 · 요약이 아래)
import type { Metadata } from "next"
import { ButtonLink, EmptyState, FormPage, Skeleton } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { Checkout } from "@/lib/screens/types"

import { ErrorFill, ForbiddenFill, GuestFill } from "../../../_sample/fills"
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
      <FormPage
        width="wide"
        header={{ title: c.loading, isHidden: true }}
        loading={{ label: c.loading, "data-testid": "loading" }}
        aside={<Skeleton shape="box" />}
      >
        <Skeleton shape="box" />
      </FormPage>
    )
  const r = await getJson<Checkout>("/checkout", state)
  if (!r.ok) {
    if (r.status === 401) return <GuestFill next="/screens/checkout" />
    if (r.status === 403) return <ForbiddenFill home="/screens/products" />
    return (
      <FormPage width="wide" header={{ title: c.errorTitle, isHidden: true }}>
        <ErrorFill title={c.errorTitle} />
      </FormPage>
    )
  }
  if (r.data.lines.length === 0)
    return (
      <FormPage width="wide" header={{ title: c.title, isHidden: true }}>
        <EmptyState
          level={2}
          title={c.emptyTitle}
          description={c.emptyText}
          actions={
            <ButtonLink href="/screens/products">{c.toProducts}</ButtonLink>
          }
        />
      </FormPage>
    )
  return <CheckoutForm data={r.data} state={state} layout={layout} />
}
