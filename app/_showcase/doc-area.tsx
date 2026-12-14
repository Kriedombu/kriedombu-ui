import { notFound } from "next/navigation"

import { PageHead, Stack } from "kriedombu-ui"

import type { DocContent } from "./doc-kit"
import { DocsPage } from "./docs"
import { FOUNDATIONS } from "./pages/foundations"
import { GET_STARTED } from "./pages/get-started"
import { GUIDELINES } from "./pages/guidelines"
import { PATTERNS } from "./pages/patterns"
import { DOC_PAGES, docHref } from "./site"

type Area = keyof typeof DOC_PAGES

/** 글 문서 영역(시작하기 · 파운데이션 · 패턴 · 가이드라인)의 내용 — 영역 · 하위 페이지마다 하나(app/_showcase/pages) */
export const DOC_CONTENT: Record<Area, Record<string, () => DocContent>> = {
  "get-started": GET_STARTED,
  foundations: FOUNDATIONS,
  patterns: PATTERNS,
  guidelines: GUIDELINES,
}

export function docParams(area: Area) {
  return DOC_PAGES[area].map((d) => ({ page: d.slug ? [d.slug] : [] }))
}

export function docTitle(area: Area, page?: string[]) {
  return DOC_PAGES[area].find((d) => d.slug === (page?.[0] ?? ""))?.label
}

export function DocArea({ area, page }: { area: Area; page?: string[] }) {
  const slug = page?.[0] ?? ""
  const doc = DOC_PAGES[area].find((d) => d.slug === slug)
  const make = DOC_CONTENT[area][slug]
  if (!doc || !make || (page?.length ?? 0) > 1) notFound()
  const content = make()
  return (
    <DocsPage area={area} current={docHref(area, slug)} toc={content.toc}>
      <Stack gap="section">
        <PageHead
          title={doc.label}
          size="display"
          description={content.description}
        />
        {content.body}
      </Stack>
    </DocsPage>
  )
}
