import type { Metadata } from "next"
import { headers } from "next/headers"
import { notFound } from "next/navigation"

import {
  Breadcrumb,
  Scope,
  type Density,
  type Radius,
  type ThemeMode,
} from "kriedombu-ui"

import { REVIEW_MODE } from "../../../_review/mode"
import { partsHref } from "../../../(showcase)/parts/path"

import { PARTS } from "../registry"
import { USAGE } from "../usage"
import { UsageBlock } from "./usage-block"
import { PartViewBar } from "../../../_showcase/view-bar"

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
  // 캔버스 보기(canvas) — 컴포넌트 테스트가 요청 헤더 x-kui-view: canvas로 요청하면 사용법 블록 없이 데모만(Storybook이 테스트를 docs가 아닌
  // story canvas — iframe.html?viewMode=story — 에서 도는 것과 같은 나눔). 주소는 그대로. 블록은 tests/parts/usage.mjs가 docs 보기에서 검사한다
  const canvas = (await headers()).get("x-kui-view") === "canvas"
  // 공개 빌드(공개 미리보기)에서만 위치(Breadcrumb)와 보기 막대 — 검토 빌드 · 개발 서버의 상세는 그대로(결정 207 · 테스트 · 그림 기준)
  const query = Object.fromEntries(
    Object.entries(sp).flatMap(([k, v]) => {
      const x = one(v)
      return x ? [[k, x]] : []
    })
  )
  return (
    <>
      {!REVIEW_MODE && (
        <div className="mb-3">
          <Breadcrumb
            items={[
              { label: "홈", href: "/" },
              { label: "컴포넌트", href: partsHref({}) },
              { label: part.group, href: partsHref({ group: part.group }) },
              { label: part.name },
            ]}
          />
        </div>
      )}
      <h1 className="text-xl font-bold">
        {`${part.no} ${part.name} — ${part.title}`}
      </h1>
      {part.entry && (
        <p data-testid="part-entry" className="mt-1 text-sm">
          앱 공용 — <code>{part.entry}</code>에서 import합니다(디자인 시스템
          진입점 kriedombu-ui에는 없음)
        </p>
      )}
      {!REVIEW_MODE && (
        <div className="mt-3">
          <PartViewBar path={`/parts/${part.slug}`} query={query} />
        </div>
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
