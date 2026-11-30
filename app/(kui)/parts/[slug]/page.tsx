import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Scope, type Density, type Radius, type ThemeMode } from "kriedombu-ui"

import { PARTS } from "../registry"
import { USAGE } from "../usage"
import { UsageBlock } from "./usage-block"

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: PARTS.find((p) => p.slug === slug)?.title }
}

export default async function PartPage({ params, searchParams }: Props) {
  const { slug } = await params
  const sp = await searchParams
  const part = PARTS.find((p) => p.slug === slug)
  if (!part) notFound()
  const { default: Demo } = await part.load()
  return (
    <>
      <h1 className="text-xl font-bold">
        {part.no} {part.name} — {part.title}
      </h1>
      {part.entry && (
        <p data-testid="part-entry" className="mt-1 text-sm">
          앱 공용 — <code>{part.entry}</code>에서 부릅니다(디자인 시스템 진입점
          kriedombu-ui에는 없음 · 결정 104 ②)
        </p>
      )}
      {USAGE[part.slug] && (
        <UsageBlock layer={part.layer} usage={USAGE[part.slug]} />
      )}
      <Scope
        density={one(sp.density) as Density | undefined}
        radius={one(sp.radius) as Radius | undefined}
        theme={one(sp.theme)}
        mode={one(sp.mode) as ThemeMode | undefined}
      >
        <Demo />
      </Scope>
    </>
  )
}
