import type { Metadata } from "next"
import { headers } from "next/headers"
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
  // 캔버스 보기(canvas) — 컴포넌트 테스트가 요청 머리 x-kui-view: canvas로 부르면 사용법 블록 없이 데모만(Storybook이 테스트를 docs가 아닌
  // story canvas — iframe.html?viewMode=story — 에서 도는 것과 같은 나눔). 주소는 그대로. 블록은 tests/parts/usage.mjs가 docs 판에서 잰다
  const canvas = (await headers()).get("x-kui-view") === "canvas"
  return (
    <>
      <h1 className="text-xl font-bold">
        {`${part.no} ${part.name} — ${part.title}`}
      </h1>
      {part.entry && (
        <p data-testid="part-entry" className="mt-1 text-sm">
          앱 공용 — <code>{part.entry}</code>에서 부릅니다(디자인 시스템 진입점
          kriedombu-ui에는 없음 · 결정 104 ②)
        </p>
      )}
      {!canvas && USAGE[part.slug] && (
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
