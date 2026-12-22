"use client"

// 123 아래 내비게이션 바의 클라이언트 쪽(안쪽 도우미 — 내보내지 않음). 지금 위치(80 currentHref) · 막대 높이를 페이지 변수에(114 --kui-bottom-h)
// 화면 아래에 고정한 바라 높이를 --kui-bottom-h에 적는다 — 패키지가 문서 끝 여백(html padding-bottom — 마지막 내용이 가리지 않음) ·
// 포커스 여백(scroll-padding-bottom — WCAG 2.4.11) · 화면 높이(--kui-screen-h) · 60 하단 바의 쌓임(막대 위)을 맞춘다. 숨으면(넓은 너비) 0
import { useRef, type ReactElement } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { usePageVar } from "../layout/page-vars.ts"
import { CountBadge } from "../status/CountBadge.tsx"
import { useCurrent } from "./current.ts"
import { NavLabel } from "./TopNav.tsx"

export type BottomNavBarItem = {
  href: string
  label: string
  /** 그린 아이콘(24 · aria-hidden) */
  icon: ReactElement
  count?: number
}

export function BottomNavBar({
  label,
  items,
  current,
  ...rest
}: DomProps & {
  label: string
  items: readonly BottomNavBarItem[]
  current?: string | null
}) {
  const copy = useCopy()
  const ref = useRef<HTMLElement>(null)
  usePageVar("--kui-bottom-h", ref)
  const now = useCurrent(
    items.map((i) => i.href),
    current
  )
  return (
    <nav
      {...domProps(rest)}
      ref={ref}
      aria-label={label}
      data-print-hide=""
      className="kui-bottom-nav"
    >
      <ul className="kui-bottom-nav-list">
        {items.map((it) => {
          const n = Math.max(0, Math.floor(it.count ?? 0) || 0)
          return (
            <li key={it.href} className="kui-bottom-nav-item">
              <AppLink
                href={it.href}
                aria-current={it.href === now ? "page" : undefined}
                className="kui-bottom-nav-link"
              >
                <span className="kui-bottom-nav-icon" aria-hidden="true">
                  {it.icon}
                  <CountBadge count={n} placement="overlap" />
                </span>
                <NavLabel text={it.label} />
                {n > 0 && (
                  <span className="kui-sr-only">
                    {copy.countBadge.label(n)}
                  </span>
                )}
              </AppLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
