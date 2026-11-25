// 프리셋 견본 ① 메인 — 대장의 variants.home으로 고른 변형에 견본 API 모델을 넘긴다(화면 코드는 components/presets)
import { createElement } from "react"

import { homeOf } from "@/components/presets/variants"
import type { QueryRecord } from "@/components/kit/list-query"
import { loadHome } from "@/lib/presets/samples/load"
import { samplePreset } from "@/lib/presets/samples/shell"

export default async function PresetHome({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<QueryRecord>
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const preset = samplePreset(id)
  return createElement(homeOf(preset), { model: await loadHome(preset, sp) })
}
