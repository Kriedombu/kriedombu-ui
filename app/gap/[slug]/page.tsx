// 빈틈 G15–G27 판정 쪽(액션플랜-빈틈G15-G27 ③ · 앞 묶음 결정 160 ③과 같은 꼴) — 후보 모양을 지금 부품으로 그려 사람이 그림으로 고른다. 구현이 아니다(판정 뒤에 틀에 넣는다)
// 검토 모드(개발 서버 · pnpm build:review)에서만 — 일반 빌드는 없는 쪽. 셸 틀을 그리므로 frame-demo처럼 main 없는 뿌리 레이아웃 바로 아래
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { REVIEW_MODE } from "../../_review/mode"
import "../gap.css"
import { GapDemo } from "./gap-demo"
import { GAP_SLUGS, type GapQuery, type GapSlug } from "./slugs"

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: `빈틈 판정 ${slug}` }
}

export default async function GapPage({ params, searchParams }: Props) {
  const { slug } = await params
  if (!REVIEW_MODE || !GAP_SLUGS.includes(slug as GapSlug)) notFound()
  const raw = await searchParams
  const q: GapQuery = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
  )
  return <GapDemo slug={slug as GapSlug} q={q} />
}
