// 화면3 상세(상품 · 웹)(명세 70 화면3 · 판정 1B 2B 3B) — 왼쪽 90 사진 넘김(머리글 아래에 붙음), 오른쪽(최대 448) 이름 · 규격 · 84 · 16 · 단추 둘 · 51 카드 묶음
// 부모 760부터 반반(사이 05 40-27), 아래는 한 칸. 상태: 로딩(71) · 오류(68) · 품절(84 자리 글 + 단추 막힘) · 긴 이름(줄바꿈) · 없는 상품은 4A
import type { Metadata } from "next"
import { ButtonLink, ErrorState, Skeleton, Split } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { ProductDetail } from "@/lib/screens/types"

import {
  ErrorFill,
  ForbiddenFill,
  LoadingFill,
} from "../../../../_sample/fills"
import { PageBody } from "../../../../_sample/page-body"
import { readState, type SearchParams } from "../../../../_sample/states"
import { getJson } from "../../../../_sample/server-api"
import { ProductView } from "./product-view"

const c = screenCopy.detail
type Props = { params: Promise<{ id: string }>; searchParams: SearchParams }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await params).id }
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { id } = await params
  const state = readState(await searchParams)
  if (state === "loading")
    return (
      <PageBody>
        <h1 className="sr-only">{c.loading}</h1>
        <LoadingFill label={c.loading}>
          <Split layout="half">
            <Skeleton shape="box" />
            {/* kui-allow no-arbitrary-width: 상품 구매 칸 448(불러오는 중 뼈대) — 견본 화면의 한 단 폭 — D10 ④ 슬롯 템플릿(폭 열거형)으로 옮길 자리 */}
            <div className="flex max-w-[448px] flex-col gap-(--kui-k)">
              <Skeleton width="80%" />
              <Skeleton width="40%" />
              <Skeleton lines={3} />
            </div>
          </Split>
        </LoadingFill>
      </PageBody>
    )
  const r = await getJson<ProductDetail>(
    `/products/${encodeURIComponent(id)}`,
    state
  )
  if (!r.ok) {
    if (r.status === 403) return <ForbiddenFill home="/screens/products" />
    if (r.status === 404)
      return (
        <ErrorState
          variant="page"
          inShell
          title={c.notFoundTitle}
          description={c.notFoundText}
          actions={<ButtonLink href="/screens/products">{c.back}</ButtonLink>}
        />
      )
    return (
      <PageBody>
        <h1 className="sr-only">{c.errorTitle}</h1>
        <ErrorFill title={c.errorTitle} />
      </PageBody>
    )
  }
  return (
    <PageBody>
      <ProductView product={r.data} state={state} />
    </PageBody>
  )
}
