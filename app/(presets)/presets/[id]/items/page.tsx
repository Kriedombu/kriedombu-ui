// 프리셋 견본 ① 목록 — 대장의 variants.list로 고른 변형(쪽 넘김 방식까지)에 견본 API 모델을 넘긴다
import { createElement } from "react"
import type { Metadata } from "next"

import type { QueryRecord } from "@/components/kit/list-query"
import { listOf } from "@/components/presets/variants"
import { loadList } from "@/lib/presets/samples/load"
import { samplePreset } from "@/lib/presets/samples/shell"

export const metadata: Metadata = { title: "항목 목록" }

export default async function PresetList({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<QueryRecord>
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const preset = samplePreset(id)
  const { view, paging } = listOf(preset)
  return createElement(view, { model: await loadList(preset, sp, paging) })
}
