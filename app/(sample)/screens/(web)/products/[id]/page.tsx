// 화면3 상세(상품 · 웹)(명세 70 화면3 · 판정 1B 2B 3B) — 상세 템플릿 DetailPage half(D10 ④) · 왼쪽 90 사진 슬라이드(헤더 아래에 붙음), 오른쪽(최대 448) 이름 · 규격 · 84 · 16 · 버튼 둘 · 51 카드 그룹
// 부모 760부터 반반(사이 05 40-27), 아래는 한 열. 상태: 로딩(71) · 오류(68) · 품절(84 영역 글 + 버튼 막힘) · 긴 이름(줄바꿈) · 없는 상품은 4A
import type { Metadata } from "next"
import { ButtonLink, DetailPage, ErrorState, Skeleton } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { ProductDetail } from "@/lib/screens/types"

import { ErrorFill, ForbiddenFill } from "../../../../_sample/fills"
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
      // 불러오는 중 — 상세 템플릿이 반반(구매 영역 최대 448)과 스켈레톤 그룹을 그린다
      <DetailPage
        header={{ title: c.loading, isHidden: true }}
        loading={{ label: c.loading, "data-testid": "loading" }}
        asideWidth="half"
        aside={
          <>
            <Skeleton width="80%" />
            <Skeleton width="40%" />
            <Skeleton lines={3} />
          </>
        }
      >
        <Skeleton shape="box" />
      </DetailPage>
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
      <DetailPage header={{ title: c.errorTitle, isHidden: true }}>
        <ErrorFill title={c.errorTitle} />
      </DetailPage>
    )
  }
  return <ProductView product={r.data} state={state} />
}
