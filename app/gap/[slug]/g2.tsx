"use client"

// G2 AdminFrame 후보 B(docs/빈틈-G-조사.md G2 — 권고)의 모양 — 사용자 메뉴를 자료(user.items)로 받으면 틀이 그릴 꼴을 지금 부품으로.
// AdminFrame은 옆 막대 아래 자리가 닫혀 있어(user → Person만) 틀 자리를 같은 값으로 옮겨 그린다(gap.css .demo-gap-admin-* = templates.css .kui-admin-*)
// 질의: logout=danger|plain · tip=1|0(접힌 막대 풍선) · group=1|0(내 계정 / 로그아웃 구분선) · rail=1(접힘) · open=menu|drawer
import { useRef } from "react"
import { BarChart3, Home, Package, ShoppingCart } from "lucide-react"
import {
  Breadcrumb,
  Button,
  Menu,
  OverviewPage,
  Panel,
  Person,
  Scope,
  Shell,
  SideNav,
  SideNavRailToggle,
  SideNavRoot,
  SideNavTrigger,
  ThemeMenu,
  Tooltip,
  usePageVar,
  type MenuSection,
  type SideNavGroup,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g2${q}`
const NAV: SideNavGroup[] = [
  { items: [{ href: HERE(), label: "대시보드", icon: <Home /> }] },
  {
    title: "주문과 거래",
    items: [
      { href: HERE("?at=orders"), label: "주문", icon: <ShoppingCart /> },
      { href: HERE("?at=products"), label: "상품", icon: <Package /> },
    ],
  },
  {
    title: "운영",
    items: [
      { href: HERE("?at=reports"), label: "보고서", icon: <BarChart3 /> },
    ],
  },
]
const USER = { name: "김담당", description: "admin@example.com" }

function Bar() {
  const ref = useRef<HTMLElement>(null)
  usePageVar("--kui-header-h", ref)
  return (
    <header ref={ref} className="demo-gap-admin-bar">
      <SideNavTrigger />
      <SideNavRailToggle />
      <div className="demo-gap-admin-crumbs">
        <Breadcrumb
          placement="bar"
          items={[{ label: "홈", href: HERE() }, { label: "대시보드" }]}
        />
      </div>
      <ThemeMenu />
    </header>
  )
}

function UserMenu({ q }: { q: GapQuery }) {
  const danger = q.logout !== "plain"
  const me = { id: "me", label: "내 계정", href: HERE("?at=me") }
  const out = {
    id: "logout",
    label: "로그아웃",
    tone: danger ? ("danger" as const) : undefined,
  }
  const sections: MenuSection[] =
    q.group === "1"
      ? [
          { id: "me", items: [me] },
          { id: "out", items: [out] },
        ]
      : [{ id: "user", items: [me, out] }]
  const trigger = (
    <Button
      variant="ghost"
      fullWidth
      aria-label={`사용자 메뉴: ${USER.name} ${USER.description}`}
      data-slot="demo-user-menu"
    >
      <Person size="sm" name={USER.name} description={USER.description} />
    </Button>
  )
  return (
    <Menu
      label="사용자 메뉴"
      placement="top start"
      defaultOpen={q.open === "menu"}
      trigger={
        q.rail === "1" && q.tip === "1" ? (
          <Tooltip content={USER.name} placement="end" delay={0}>
            {trigger}
          </Tooltip>
        ) : (
          trigger
        )
      }
      sections={sections}
    />
  )
}

export function G2({ q }: { q: GapQuery }) {
  return (
    <NextNavLocation>
      <Scope theme="admin" radius="base">
        <Shell data-testid="frame">
          <SideNavRoot
            items={NAV}
            defaultIsRail={q.rail === "1"}
            brand={<strong>견본 관리</strong>}
            footer={<UserMenu q={q} />}
          >
            <div className="demo-gap-admin">
              <div className="demo-gap-admin-side">
                <SideNav />
              </div>
              <div className="demo-gap-admin-body">
                <Bar />
                <main id="main" tabIndex={-1} className="demo-gap-admin-main">
                  <OverviewPage
                    width="full"
                    header={{
                      title: "대시보드",
                      description:
                        "옆 막대 아래 사용자 메뉴 후보를 보는 페이지입니다",
                    }}
                  >
                    <Panel title="첫 판" headingLevel={2}>
                      <p>틀은 영역과 그 순서만 정합니다.</p>
                    </Panel>
                  </OverviewPage>
                </main>
              </div>
            </div>
          </SideNavRoot>
        </Shell>
      </Scope>
    </NextNavLocation>
  )
}
