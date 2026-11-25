// 프리셋 견본 레이아웃 — 경로의 id로 고른 프리셋의 셸(테마 블록 · 머리글 · 바닥글) + 검토 막대(검토 모드만) (backlog 31 · B38)
// 대장(lib/presets/registry.json)에 없는 id · 화면이 따로 있는 프리셋(기본 = 템플릿 자기 화면 / · /sample)은 404
// 템플릿 전용(잎은 app/(presets)째 지운다)
import type { Metadata } from "next"

import { PresetShell } from "@/components/presets/preset-shell"
import { REVIEW_MODE } from "@/components/review/mode"
import { ReviewBar } from "@/components/review/review-bar"
import { currentUserId, getMe, reviewUsers } from "@/lib/api/server"
import { type Preset, presetOf } from "@/lib/presets"
import { samplePreset, sampleShell } from "@/lib/presets/samples/shell"
import { PRESET_REVIEW_SCREENS } from "@/lib/presets/samples/states"
import { tierLabel } from "@/lib/sample/screens/labels"

type Params = Promise<{ id: string }>

export async function generateMetadata({
  params,
}: {
  params: Params
}): Promise<Metadata> {
  const p = presetOf((await params).id)
  return p ? { title: { default: p.name, template: `%s · ${p.name}` } } : {}
}

export default async function PresetSampleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Params
}) {
  const preset = samplePreset((await params).id)
  const me = await getMe()
  return (
    <PresetShell
      id={preset.id}
      site={sampleShell(preset, me.ok ? me.data : null)}
      before={REVIEW_MODE && <PresetReviewBar preset={preset} />}
    >
      {children}
    </PresetShell>
  )
}

async function PresetReviewBar({ preset }: { preset: Preset }) {
  const [users, current] = await Promise.all([reviewUsers(), currentUserId()])
  const base = `/presets/${preset.id}`
  return (
    <ReviewBar
      label={`프리셋 견본 · ${preset.name}`}
      users={users.map((u) => ({
        id: u.id,
        label: `${u.name}(${tierLabel[u.tier]}) — ${u.short}`,
      }))}
      currentUserId={current}
      screens={PRESET_REVIEW_SCREENS}
      links={[
        { href: "/presets", label: "프리셋 목록" },
        { href: base, label: "메인" },
        { href: `${base}/items`, label: "목록" },
        { href: `${base}/items/${preset.detailItemId}`, label: "상세" },
        { href: `${base}/me`, label: "내 신청" },
      ]}
    />
  )
}
