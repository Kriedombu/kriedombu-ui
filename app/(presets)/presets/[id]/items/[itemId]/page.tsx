// 프리셋 견본 ② 상세 — 대장의 variants.detail로 고른 변형 + 명령 칸(견본 신청 칸 = 공용 명령 패널)
import { createElement } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import type { QueryRecord } from "@/components/kit/list-query"
import { GuestBlock } from "@/components/presets/parts"
import { detailOf } from "@/components/presets/variants"
import { getItem } from "@/lib/api/server"
import { loadDetail } from "@/lib/presets/samples/load"
import { samplePreset } from "@/lib/presets/samples/shell"
import { RequestPanel } from "@/lib/sample/screens/request-panel"

type Params = Promise<{ id: string; itemId: string }>

export async function generateMetadata({
  params,
}: {
  params: Params
}): Promise<Metadata> {
  const item = await getItem((await params).itemId)
  return { title: item.ok ? item.data.title : "항목 상세" }
}

export default async function PresetDetail({
  params,
  searchParams,
}: {
  params: Params
  searchParams: Promise<QueryRecord>
}) {
  const [{ id, itemId }, sp] = await Promise.all([params, searchParams])
  const preset = samplePreset(id)
  const loaded = await loadDetail(preset, itemId, sp)
  if (!loaded) notFound()
  const { model, detail, settings, guest, review, me } = loaded
  const base = `/presets/${preset.id}`
  const command = guest ? (
    <GuestBlock
      guest={{
        title: "신청하려면 로그인해 주세요",
        text: "로그인하면 단위마다 지금 신청할 수 있는지 바로 보여 드려요.",
        action: { label: "내 신청에서 로그인", href: `${base}/me` },
      }}
    />
  ) : detail && settings ? (
    <RequestPanel
      key={`${me?.id ?? "guest"}:${review ?? ""}`}
      item={detail}
      settings={settings}
      review={review}
      links={{ me: `${base}/me`, list: `${base}/items` }}
    />
  ) : null
  return createElement(detailOf(preset), { model: { ...model, command } })
}
