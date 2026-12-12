// 예제 페이지(D10 ⑤) — examples/<slug>.tsx를 그 셸 템플릿 레이아웃(examples/<셸>.tsx) 안에 그린다. 루트 레이아웃(app/layout.tsx) 바로 아래라
// 데모 앱의 셸 · 검토 바가 끼지 않는다 — 앱이 같은 파일을 옮겨 쓴 모습 그대로. 레지스트리는 examples/examples.json(이 표와 같은지는 pnpm check:manifest)
// 요청마다 그린다(질의를 읽음 — list-detail-page의 searchParams). 이 경로는 요청마다 그려서 정적 경로의 문제(Suspense 밖 useSearchParams)를 가린다 —
// 앱이 옮겨 쓴 첫날 모습(정적 경로 · 데모 레이아웃 없음)은 pnpm check:examples-app이 독립 실행 앱에서 next build로 검사한다(D10 ⑥ 고침 2)
import type { Metadata } from "next"
import type { ReactNode } from "react"
import { notFound } from "next/navigation"

import AdminLayout from "@/examples/admin-frame"
import ContractReviewPage from "@/examples/document-page"
import OrderDetailPage from "@/examples/detail-page"
import CheckoutPage from "@/examples/form-page"
import LoginPage from "@/examples/focus-page"
import ApplicationsPage from "@/examples/list-detail-page"
import ProductsPage from "@/examples/list-page"
import DashboardPage from "@/examples/overview-page"
import BareLayout from "@/examples/plain-frame"
import WebLayout from "@/examples/site-frame"
import EXAMPLE_PAGES from "@/examples/examples.json"

type SearchParams = Promise<{ id?: string | string[] }>
type Props = { params: Promise<{ slug: string }>; searchParams: SearchParams }

/** 페이지 템플릿 slug → [셸 레이아웃, 페이지] */
const PAGES: Record<
  string,
  readonly [
    (p: { children: ReactNode }) => ReactNode,
    (p: { searchParams: SearchParams }) => ReactNode | Promise<ReactNode>,
  ]
> = {
  "list-page": [WebLayout, ProductsPage],
  "form-page": [WebLayout, CheckoutPage],
  "detail-page": [AdminLayout, OrderDetailPage],
  "overview-page": [AdminLayout, DashboardPage],
  "list-detail-page": [AdminLayout, ApplicationsPage],
  "document-page": [AdminLayout, ContractReviewPage],
  "focus-page": [BareLayout, LoginPage],
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const row = EXAMPLE_PAGES.pages.find((p) => p.slug === slug)
  return {
    title: row ? `예제 페이지 ${row.template} — ${row.title}` : "예제 페이지",
  }
}

export default async function ExamplePage({ params, searchParams }: Props) {
  const { slug } = await params
  const pair = PAGES[slug]
  if (!pair) notFound()
  const query = await searchParams
  const [Frame, Page] = pair
  return (
    <Frame>
      <Page searchParams={Promise.resolve(query)} />
    </Frame>
  )
}
