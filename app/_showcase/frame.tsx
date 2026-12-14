"use client"

import { Suspense, useEffect, useState, type ReactNode } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { GitBranch } from "lucide-react"

import {
  SiteFrame,
  type SiteFrameSectionNav,
  type Density,
  type Radius,
  type SiteFrameSettings,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import { PLAY_BASE, THEMES, usePlay } from "./intro/play"
import { KriedombuLogo } from "./logo"
import type { AreaKey } from "./site"

/** 문서 사이트(쇼케이스 재설계 — 설계 2판 6절)의 셸 — 헤더(로고 → 주 메뉴 여섯 → 문서 검색 → 미리보기 설정 → 모드 → GitHub) · 푸터.
 * 미리보기 설정(테마 · 밀도 · radius)은 주소(?theme · ?density · ?radius)를 바꾸는 링크 — 문서 안 미리보기 상자만 따른다(설계 6-2).
 * 좁으면 영역 문서 목록이 드로어 안으로(sectionNav). 영역 · 사이트맵은 서버(./site.ts)가 만들어 넘긴다 */
const REPO = "https://github.com/Kriedombu/kriedombu-ui-readme-preview"
const TOOLS = [{ href: REPO, label: "GitHub", icon: <GitBranch /> }]

/** 미리보기 설정 — 선택지는 「주소를 바꾸는 링크」(SiteFrame settings 슬롯의 형식)다. 고르면 주소의 ?theme · ?density · ?radius를 사이트 전체 설정(intro/play.tsx)에 옮기고 주소에서는 지운다.
 * 그래서 헤더에서 고른 것 · 소개 페이지 설정 줄에서 고른 것이 같은 값이고, 페이지를 옮겨도 남는다(결정 221) */
type Key = "theme" | "density" | "radius"
const KEYS: readonly Key[] = ["theme", "density", "radius"]
const DENSITIES = [
  { value: "compact", label: "촘촘" },
  { value: "regular", label: "보통" },
  { value: "roomy", label: "넉넉" },
]
const RADII = [
  { value: "base", label: "기본" },
  { value: "up", label: "한 단계 둥글게" },
]

function settingsFor(
  pathname: string,
  search: string,
  now: Record<Key, string>
): SiteFrameSettings {
  const href = (patch: Partial<Record<Key, string>>) => {
    const next = new URLSearchParams(search)
    for (const k of KEYS) next.delete(k)
    for (const [k, v] of Object.entries(patch)) next.set(k, v)
    return `${pathname}?${next}`
  }
  const option =
    (k: Key) => (o: { value: string; label: string; swatch?: string }) => ({
      label: o.label,
      href: href({ [k]: o.value }),
      isCurrent: now[k] === o.value,
      ...(o.swatch && { swatch: o.swatch }),
    })
  return {
    label: "미리보기 설정",
    description:
      "예제 상자 · 소개 페이지의 실제 컴포넌트가 이 값으로 그려집니다. 어느 페이지에서 바꿔도 사이트 전체에 같은 값입니다. 문서 글 · 사이드바 · 헤더는 그대로입니다.",
    groups: [
      {
        label: "테마",
        description: "컴포넌트의 색 묶음(강조 · 바탕 · 글 · 선)을 바꿉니다.",
        options: THEMES.map((t) => ({
          value: t.id,
          label: t.name,
          swatch: t.color,
        })).map(option("theme")),
      },
      {
        label: "밀도",
        description: "컨트롤 높이 · 글 크기 · 안쪽 여백을 함께 바꿉니다.",
        options: DENSITIES.map(option("density")),
        detail: "높이 32 · 40 · 48 · 글 14 · 16 · 18",
      },
      {
        label: "Radius",
        description: "버튼 · 입력 · 카드 · 다이얼로그의 radius를 바꿉니다.",
        options: RADII.map(option("radius")),
        detail: "버튼 4 · 6 · 8 / 한 단계 둥글게 6 · 8 · 12",
      },
    ],
    reset: { label: "기본값으로", href: href({ ...PLAY_BASE }) },
    note: "라이트 · 다크는 헤더의 모드 버튼입니다.",
  }
}

/** 질의를 읽어 올려 보낸다 — 제 Suspense 경계 안에서만 읽어 정적 페이지도 셸 · 본문을 미리 그린다(kriedombu-ui/next NextNavLocation과 같은 나눔) */
function SearchSync({ onSearch }: { onSearch: (search: string) => void }) {
  const search = useSearchParams().toString()
  useEffect(() => onSearch(search), [search, onSearch])
  return null
}

const areaOf = (pathname: string): AreaKey | null => {
  const head = pathname.split("/")[1]
  return (
    (
      [
        "get-started",
        "foundations",
        "components",
        "patterns",
        "templates",
        "guidelines",
      ] as const
    ).find((a) => a === head) ?? null
  )
}

export function ShowcaseFrame({
  nav,
  sections,
  version,
  children,
}: {
  nav: readonly { href: string; label: string }[]
  sections: Record<AreaKey, SiteFrameSectionNav>
  version: string
  children: ReactNode
}) {
  const pathname = usePathname()
  const [search, setSearch] = useState("")
  const area = areaOf(pathname)
  const play = usePlay()
  const { setTheme, setDensity, setRadius } = play
  // 주소의 설정 값 → 사이트 전체 설정으로 옮기고 주소에서 지운다(설정 링크를 누른 때 · 설정이 든 링크로 들어온 때)
  useEffect(() => {
    const sp = new URLSearchParams(search)
    if (!KEYS.some((k) => sp.has(k))) return
    const theme = sp.get("theme")
    const density = sp.get("density")
    const radius = sp.get("radius")
    if (theme && THEMES.some((t) => t.id === theme)) setTheme(theme)
    if (density && DENSITIES.some((d) => d.value === density))
      setDensity(density as Density)
    if (radius && RADII.some((r) => r.value === radius))
      setRadius(radius as Radius)
    for (const k of KEYS) sp.delete(k)
    const qs = sp.toString()
    window.history.replaceState(
      null,
      "",
      `${pathname}${qs ? `?${qs}` : ""}${window.location.hash}`
    )
  }, [search, pathname, setTheme, setDensity, setRadius])
  // 드로어 · 팝오버는 body 아래로 띄워져(portal) 사이트 색 래퍼(.sc-site) 밖이다 — 문서에 있는 동안 html에도 사이트 테마를 건다.
  // 오버레이는 하이드레이션 뒤에만 열리므로 첫 렌더에는 닿지 않는다. 떠날 때(검토 캔버스로 옮겨 감) 되돌린다
  useEffect(() => {
    const html = document.documentElement
    const before = html.getAttribute("data-kui-theme")
    html.setAttribute("data-kui-theme", "seed-8")
    html.setAttribute("data-sc-site", "")
    return () => {
      if (before === null) html.removeAttribute("data-kui-theme")
      else html.setAttribute("data-kui-theme", before)
      html.removeAttribute("data-sc-site")
    }
  }, [])
  return (
    <NextNavLocation>
      <Suspense fallback={null}>
        <SearchSync onSearch={setSearch} />
      </Suspense>
      <SiteFrame
        brand={{ name: "kriedombu-ui", href: "/", logo: <KriedombuLogo /> }}
        nav={nav}
        navTitle="kriedombu-ui"
        search={{
          action: "/search",
          label: "문서 검색",
          placeholder: "문서 검색",
        }}
        tools={TOOLS}
        settings={settingsFor(pathname, search, play)}
        {...(area && { sectionNav: sections[area] })}
        footer={{
          lines: [
            `kriedombu-ui v${version} · 접근성 WCAG 2.2 AA 테스트 · chromium · firefox · webkit 테스트`,
          ],
          links: [
            { href: REPO, label: "GitHub" },
            { href: `${REPO}/blob/main/CHANGELOG.md`, label: "변경 기록" },
          ],
        }}
      >
        {children}
      </SiteFrame>
    </NextNavLocation>
  )
}
