import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PageHead, SectionHead } from "kriedombu-ui"

import { DocsPage } from "../../../_showcase/docs"
import { COMPONENTS, componentHref, firstName } from "../../../_showcase/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  COMPONENTS.map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = COMPONENTS.find((x) => x.slug === slug)
  return { title: p && firstName(p) }
}

/** 상세 절(설계 5-1) — 머리 → 개요 → 예제 → 사용 지침 → API → 접근성 → 이전 · 다음 */
const SECTIONS = [
  { id: "overview", label: "개요" },
  { id: "examples", label: "예제" },
  { id: "usage", label: "사용 지침" },
  { id: "api", label: "API" },
  { id: "accessibility", label: "접근성" },
]

/** 컴포넌트 상세 — 골격. 절마다 내용은 3단계(Button부터)에서 */
export default async function ComponentPage({ params }: Props) {
  const { slug } = await params
  const p = COMPONENTS.find((x) => x.slug === slug)
  if (!p) notFound()
  return (
    <DocsPage area="components" current={componentHref(p.slug)} toc={SECTIONS}>
      <PageHead title={firstName(p)} size="display" description={p.title} />
      {SECTIONS.map((s) => (
        <SectionHead key={s.id} id={s.id} title={s.label} />
      ))}
    </DocsPage>
  )
}
