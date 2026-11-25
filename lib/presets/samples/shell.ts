// 프리셋 견본의 셸 값 — 메뉴 · 검색 · 계정이 그 프리셋의 견본 화면(/presets/<id>/…)을 가리킨다 (backlog 31 · B38)
// 템플릿 전용(잎은 lib/presets/samples째 지운다). 잎의 셸 값은 lib/site.ts(components/presets/preset-shell.tsx의 siteShell)
import { notFound } from "next/navigation"

import type { ShellSite } from "@/components/presets/types"
import type { User } from "@/lib/api/types"
import { type Preset, presetOf } from "@/lib/presets"
import { siteConfig } from "@/lib/site"

export const sampleBase = (p: Preset) => `/presets/${p.id}`

/** 경로의 id → 견본이 있는 프리셋. 대장에 없거나 화면이 따로 있는 프리셋(기본 = 템플릿 자기 화면)이면 404 */
export function samplePreset(id: string): Preset {
  const p = presetOf(id)
  if (!p || p.screens) notFound()
  return p
}

export function sampleShell(p: Preset, me: User | null): ShellSite {
  const base = sampleBase(p)
  return {
    name: siteConfig.name,
    home: base,
    nav: [
      { title: "홈", href: base, icon: "home" },
      { title: "항목 목록", href: `${base}/items`, icon: "grid" },
      {
        title: "신청 가능한 항목",
        href: `${base}/items?available=true`,
        icon: "check",
      },
      { title: "내 신청", href: `${base}/me`, icon: "user", emphasis: true },
    ],
    search: {
      action: `${base}/items`,
      label: "항목 검색",
      placeholder: "항목 이름 검색",
    },
    account: {
      label: me ? `${me.name} 님` : "로그인",
      href: `${base}/me`,
      initial: me?.name.slice(0, 1),
    },
    footer: {
      company: siteConfig.footer.company,
      note: `프리셋 견본 — ${p.name}`,
      links: [
        { title: "항목 목록", href: `${base}/items` },
        { title: "내 신청", href: `${base}/me` },
        { title: "프리셋 목록", href: "/presets" },
      ],
    },
  }
}
