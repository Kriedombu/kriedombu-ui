// 황금 페이지(D10 ⑤) — golden/<slug>.tsx를 그 셸 틀 레이아웃(golden/<셸>.tsx) 안에 그린다. 뿌리 레이아웃(app/layout.tsx) 바로 아래라
// 견본 앱의 셸 · 검토 막대가 끼지 않는다 — 앱이 같은 파일을 옮겨 쓴 모습 그대로. 대장은 golden/golden.json(이 표와 같은지는 pnpm check:manifest)
// 요청마다 그린다(질의를 읽음) — 셸의 NextNavLocation이 useSearchParams를 써서, 미리 그리는 정적 페이지면 Suspense 경계가 있어야 한다(Next missing-suspense-with-csr-bailout)
import type { Metadata } from "next"
import type { ReactNode } from "react"
import { notFound } from "next/navigation"

import AdminLayout from "@/golden/admin-frame"
import ContractReviewPage from "@/golden/document-page"
import OrderDetailPage from "@/golden/detail-page"
import CheckoutPage from "@/golden/form-page"
import LoginPage from "@/golden/focus-page"
import ApplicationsPage from "@/golden/list-detail-page"
import ProductsPage from "@/golden/list-page"
import DashboardPage from "@/golden/overview-page"
import BareLayout from "@/golden/plain-frame"
import WebLayout from "@/golden/site-frame"
import GOLDEN from "@/golden/golden.json"

type SearchParams = Promise<{ id?: string | string[] }>
type Props = { params: Promise<{ slug: string }>; searchParams: SearchParams }

/** 페이지 틀 slug → [셸 레이아웃, 페이지] */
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
  const row = GOLDEN.pages.find((p) => p.slug === slug)
  return {
    title: row ? `황금 페이지 ${row.template} — ${row.title}` : "황금 페이지",
  }
}

export default async function GoldenPage({ params, searchParams }: Props) {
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
