import type { ReactNode } from "react"

import { AnchorNav, AppLink, type AnchorNavItem } from "kriedombu-ui"

import { sectionNavs, type AreaKey } from "./site"

/** 문서 레이아웃(쇼케이스 전용 — 설계 5-1 · 10-2) — 사이드바 256 · 본문 688 · 목차 200.
 * 1279 이하는 목차가 본문 위 「이 페이지」 접힘, 1023 이하는 사이드바가 SiteFrame 드로어(sectionNav)로 옮겨 간다.
 * wide = 목차 없는 넓은 본문(목록 · 검색 결과). 지금 문서(current)는 페이지가 안다 — 사이드바의 aria-current */
export function DocsPage({
  area,
  current,
  toc,
  wide,
  children,
}: {
  area: AreaKey
  current: string
  toc?: readonly AnchorNavItem[]
  wide?: boolean
  children: ReactNode
}) {
  const nav = sectionNavs()[area]
  const rows = (items: readonly { href: string; label: string }[]) => (
    <ul>
      {items.map((it) => (
        <li key={it.href}>
          <AppLink
            href={it.href}
            aria-current={it.href === current ? "page" : undefined}
          >
            {it.label}
          </AppLink>
        </li>
      ))}
    </ul>
  )
  return (
    <div className="sc-docs" data-wide={wide ? "" : undefined}>
      <nav aria-label={nav.label} className="sc-side">
        {nav.groups.map((g, i) =>
          g.label ? (
            <details
              key={g.label}
              open={g.items.some((it) => it.href === current) || undefined}
            >
              <summary>
                <span>{g.label}</span>
                <small>{g.items.length}</small>
              </summary>
              {rows(g.items)}
            </details>
          ) : (
            <div key={i}>{rows(g.items)}</div>
          )
        )}
      </nav>
      <div className="sc-main">
        {toc && toc.length > 0 && !wide && (
          <details className="sc-toc-m">
            <summary>
              이 페이지 <span>{toc.length}개 절</span>
            </summary>
            <AnchorNav
              items={toc}
              label="이 페이지 바로가기"
              orientation="vertical"
            />
          </details>
        )}
        {children}
      </div>
      {toc && toc.length > 0 && !wide && (
        <div className="sc-toc">
          <b aria-hidden="true">이 페이지</b>
          <AnchorNav items={toc} label="이 페이지" orientation="vertical" />
        </div>
      )}
    </div>
  )
}
