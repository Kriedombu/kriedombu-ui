import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PageHead } from "kriedombu-ui"

import { DocsPage } from "../../../_showcase/docs"
import { TEMPLATES, firstName, templateHref } from "../../../_showcase/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  TEMPLATES.map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = TEMPLATES.find((x) => x.slug === slug)
  return { title: p && firstName(p) }
}

/** 템플릿 상세 — 골격(5단계에서 채움) */
export default async function TemplatePage({ params }: Props) {
  const { slug } = await params
  const p = TEMPLATES.find((x) => x.slug === slug)
  if (!p) notFound()
  return (
    <DocsPage area="templates" current={templateHref(p.slug)}>
      <PageHead title={firstName(p)} size="display" description={p.title} />
    </DocsPage>
  )
}
