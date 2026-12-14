import type { Metadata } from "next"
import Link from "next/link"

import { PageHead, SectionHead } from "kriedombu-ui"

import { DocsPage } from "../../_showcase/docs"
import { TEMPLATES, firstName, templateHref } from "../../_showcase/site"

export const metadata: Metadata = { title: "템플릿" }

/** 템플릿 고르기(설계 1-1 · 1-2) — 골격. 셸 3 · 페이지 템플릿 7 · 활용 사례(#showcase)는 5단계에서 */
export default function TemplatesPage() {
  return (
    <DocsPage area="templates" current="/templates" wide>
      <PageHead title="템플릿" size="display" />
      <ul>
        {TEMPLATES.map((p) => (
          <li key={p.slug}>
            <Link href={templateHref(p.slug)}>{firstName(p)}</Link>
            {` — ${p.title}`}
          </li>
        ))}
      </ul>
      <SectionHead id="showcase" title="활용 사례" />
    </DocsPage>
  )
}
