"use client"

// 웹 셸 템플릿(SiteFrame)의 영역 문서 메뉴(sectionNav) — 좁은 너비의 메뉴 드로어 안, 주 메뉴 아래에 지금 영역의 문서 목록을 둔다.
// 넓은 너비에서는 화면(문서 사이드바)이 맡으므로 그리지 않는다 — 드로어가 좁은 너비에만 있다.
// 근거: Primer 문서 사이트(좁으면 드로어 안 영역 목록) · Carbon UI Shell 왼쪽 패널 · Atlassian 문서(좁으면 영역 내비게이션이 메뉴 안으로).
// 묶음은 네이티브 details/summary(WAI-ARIA APG 디스클로저 — 브라우저가 열림 상태를 알림) · 지금 위치를 품은 묶음만 펼친 채 시작한다
import { ChevronDown } from "lucide-react"
import { Fragment } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useCurrent } from "../nav/current.ts"
import { NavLabel, type NavItem } from "../nav/TopNav.tsx"

export type SiteFrameSectionNavGroup = {
  /** 묶음 이름 — 있으면 접는 묶음(지금 위치를 품으면 펼침), 없으면 줄만 */
  label?: string
  items: readonly NavItem[]
}

export type SiteFrameSectionNav = {
  /** 메뉴(nav)의 이름이자 머리 글 — 지금 영역(「컴포넌트」) */
  label: string
  groups: readonly SiteFrameSectionNavGroup[]
}

function Rows({
  items,
  now,
}: {
  items: readonly NavItem[]
  now: string | null
}) {
  return (
    <ul className="kui-nav-rows">
      {items.map((it) => (
        <li key={it.href}>
          <AppLink
            href={it.href}
            aria-current={it.href === now ? "page" : undefined}
            className="kui-nav-row kui-site-sec-row"
          >
            <NavLabel text={it.label} />
          </AppLink>
        </li>
      ))}
    </ul>
  )
}

/** 드로어 안 영역 문서 메뉴 */
export function SiteSectionNav({ nav }: { nav: SiteFrameSectionNav }) {
  const now = useCurrent(
    nav.groups.flatMap((g) => g.items.map((i) => i.href)),
    undefined
  )
  return (
    <nav
      aria-label={nav.label}
      className="kui-site-sec"
      data-slot="site-section-nav"
    >
      <span className="kui-site-sec-label">{nav.label}</span>
      {nav.groups.map((g, i) =>
        g.label ? (
          <details
            key={g.label}
            className="kui-site-sec-group"
            open={g.items.some((it) => it.href === now) || undefined}
            data-slot="site-section-group"
          >
            <summary className="kui-nav-row kui-site-sec-summary">
              {g.label}
              <ChevronDown className="kui-fold-chevron" aria-hidden="true" />
            </summary>
            <Rows items={g.items} now={now} />
          </details>
        ) : (
          <Fragment key={i}>
            <Rows items={g.items} now={now} />
          </Fragment>
        )
      )}
    </nav>
  )
}
