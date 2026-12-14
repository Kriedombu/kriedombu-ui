import { notFound } from "next/navigation"

import { PageHead } from "kriedombu-ui"

import { DocsPage } from "./docs"
import { DOC_PAGES, docHref } from "./site"

type Area = keyof typeof DOC_PAGES

/** 글 문서 영역(시작하기 · 파운데이션 · 패턴 · 가이드라인)의 한 장 — 골격. 내용은 5단계에서 docs/*.md · 토큰 · 린트 규칙에서 채운다 */
export function docParams(area: Area) {
  return DOC_PAGES[area].map((d) => ({ page: d.slug ? [d.slug] : [] }))
}

export function docTitle(area: Area, page?: string[]) {
  return DOC_PAGES[area].find((d) => d.slug === (page?.[0] ?? ""))?.label
}

export function DocArea({ area, page }: { area: Area; page?: string[] }) {
  const slug = page?.[0] ?? ""
  const doc = DOC_PAGES[area].find((d) => d.slug === slug)
  if (!doc || (page?.length ?? 0) > 1) notFound()
  return (
    <DocsPage area={area} current={docHref(area, slug)}>
      <PageHead title={doc.label} size="display" />
    </DocsPage>
  )
}
