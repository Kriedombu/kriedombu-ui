"use client"

// 틀 · 어드민 셸(옆 이동 막대 + 상단바) — 영역 nav(brand · 메뉴 · user) → bar(메뉴 단추 · 접기 단추 · crumbs · 모드 메뉴) → main(D10 ④)
// 81 SideNav · 76 Breadcrumb(bar) · 11 ThemeMenu를 한 뼈대로. 상단바 높이는 머리글과 같은 식(--c-h + --gut + --k — 05 60·70-4) · 층 40(05 70-8)
// 옆 막대는 Shell 칸이 768 아래면 메뉴 단추 + 서랍(05 60·70-2 · 3). 상단바는 인쇄에서 빠진다(data-slot="top-bar" — 05 단추 8)
// 앱은 테마 · 모서리(Scope)와 지금 위치 공급자(kriedombu-ui/next NextNavLocation)로 감싸고, 마지막 빵 조각은 화면이 SetCrumb으로 바꾼다
// 근거: Atlassian navigation-system(SideNav → TopNav → Main — 순서가 Tab · 화면 읽기 순서) · Primer PageLayout Pane · 70 틀 공통 · W2 판정 3-2 · 7
import { useRef, type ReactNode } from "react"

import { ThemeMenu } from "../button/ThemeMenu.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { usePageVar } from "../layout/page-vars.ts"
import { Breadcrumb, type Crumb } from "../nav/Breadcrumb.tsx"
import {
  SideNav,
  SideNavRailToggle,
  SideNavRoot,
  SideNavTrigger,
  type SideNavGroup,
} from "../nav/SideNav.tsx"
import { Shell } from "../nav/TopNav.tsx"
import { Person } from "../text/Avatar.tsx"

export type AdminFrameProps = DomProps & {
  /** 로고 줄 — 이름(접히면 숨은 글) · 그림(장식) */
  brand: DomProps & { name: string; logo?: ReactNode }
  /** 옆 메뉴 묶음 */
  nav: readonly SideNavGroup[]
  /** 아래 자리의 사람 — 이름 · 역할 */
  user?: { name: string; description?: string }
  /** 상단바의 지금 위치 — 마지막은 href 없이 */
  crumbs: readonly Crumb[]
  /** 본문(틀 — ListPage · DetailPage …) */
  children: ReactNode
}

function TopBar({ crumbs }: { crumbs: readonly Crumb[] }) {
  const ref = useRef<HTMLElement>(null)
  usePageVar("--kui-header-h", ref)
  return (
    <header ref={ref} data-slot="top-bar" className="kui-admin-bar">
      <SideNavTrigger />
      <SideNavRailToggle />
      <div className="kui-admin-crumbs">
        <Breadcrumb placement="bar" items={crumbs} />
      </div>
      <ThemeMenu />
    </header>
  )
}

/** 어드민 셸 틀 */
export function AdminFrame({
  brand,
  nav,
  user,
  crumbs,
  children,
  ...rest
}: AdminFrameProps) {
  const { name, logo, ...brandRest } = brand
  return (
    <Shell {...domProps(rest)}>
      <SideNavRoot
        items={nav}
        logo={logo}
        brand={
          <span
            {...domProps(brandRest, "admin-brand")}
            className="kui-admin-brand"
          >
            {name}
          </span>
        }
        footer={
          user ? (
            <Person name={user.name} description={user.description} />
          ) : undefined
        }
      >
        <div className="kui-admin-frame">
          <div className="kui-admin-side">
            <SideNav />
          </div>
          <div className="kui-admin-body">
            <TopBar crumbs={crumbs} />
            <main id="main" tabIndex={-1} className="kui-admin-main">
              {children}
            </main>
          </div>
        </div>
      </SideNavRoot>
    </Shell>
  )
}
