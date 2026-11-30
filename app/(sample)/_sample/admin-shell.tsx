"use client"

// 어드민 셸(틀 공통 — 81 + 상단바(접기 단추 · 76 bar · 11) + 본문). 셸은 앱의 것이고 패키지는 뼈대만 준다(화면 정리 가정 A2)
// 상단바: data-slot="top-bar"(05 단추 8의 인쇄 감춤 목록) · 높이는 머리글과 같은 식(56 · 68 · 80 — 05 60·70-4) · 층 40(05 70-8)
// 옆 막대는 Shell 칸이 768 아래면 메뉴 단추 + 서랍(05 60·70-2 · 3). 지금 위치는 NextNavLocation이 Next 이동을 따라 넘긴다
import { useRef, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  ClipboardList,
  Home,
  Package,
  Settings,
  ShoppingCart,
} from "lucide-react"
import {
  Breadcrumb,
  Person,
  Scope,
  Shell,
  SideNav,
  ThemeMenu,
  usePageVar,
  type Crumb,
  type SideNavGroup,
} from "kriedombu-ui"
import { NextNavLocation, ScrollTop } from "kriedombu-ui/next"
import { BackForwardRefresh } from "kriedombu-ui/app/next"

import { copy } from "@/lib/screens/copy"
import type { Me } from "@/lib/screens/types"

import { LogoRing } from "./logo-ring"

const N = copy.shell.adminNav
const A = "/screens/admin"
const GROUPS: SideNavGroup[] = [
  { items: [{ href: A, label: N.home, icon: <Home /> }] },
  {
    title: copy.shell.adminGroups.main,
    items: [
      {
        href: `${A}/orders`,
        label: N.orders,
        icon: <ShoppingCart />,
        children: [{ href: `${A}/orders`, label: N.orderList }],
      },
      {
        href: `${A}/products/new`,
        label: N.products,
        icon: <Package />,
        children: [{ href: `${A}/products/new`, label: N.productNew }],
      },
      {
        href: `${A}/applications`,
        label: N.applications,
        icon: <ClipboardList />,
        children: [
          { href: `${A}/applications`, label: N.applications },
          { href: `${A}/review/1`, label: N.review },
        ],
      },
    ],
  },
  {
    title: copy.shell.adminGroups.ops,
    items: [
      { href: `${A}/reports`, label: N.reports, icon: <BarChart3 /> },
      { href: `${A}/settings`, label: N.settings, icon: <Settings /> },
    ],
  },
]

/** 상단바의 현재 위치 — 마지막 칸은 화면이 SetCrumb으로 바꾼다(주문번호 등) */
function crumbsOf(pathname: string): Crumb[] {
  const home = { label: copy.shell.crumbHome, href: A }
  const rest = pathname.slice(A.length)
  if (!rest) return [{ label: N.home }]
  if (rest.startsWith("/orders/"))
    return [
      home,
      { label: N.orderList, href: `${A}/orders` },
      { label: decodeURIComponent(rest.slice(8)) },
    ]
  if (rest.startsWith("/review/"))
    return [
      home,
      { label: N.applications, href: `${A}/applications` },
      { label: N.review },
    ]
  const name: Record<string, string> = {
    "/orders": N.orderList,
    "/products/new": N.productNew,
    "/applications": N.applications,
    "/reports": N.reports,
    "/settings": N.settings,
  }
  return [home, { label: name[rest] ?? N.home }]
}

function TopBar() {
  const ref = useRef<HTMLElement>(null)
  usePageVar("--kui-header-h", ref)
  const pathname = usePathname()
  return (
    <header
      ref={ref}
      data-slot="top-bar"
      className="sticky top-0 z-(--kui-z-header) flex h-[calc(var(--kui-c-h)+var(--kui-gut)+var(--kui-k))] min-w-0 items-center gap-(--kui-k) border-b border-(--chrome-line) bg-(--background) px-(--kui-gut)"
    >
      <SideNav.Trigger />
      <SideNav.RailToggle />
      <div className="min-w-0 flex-1">
        <Breadcrumb placement="bar" items={crumbsOf(pathname)} />
      </div>
      <ThemeMenu />
    </header>
  )
}

export function AdminShell({
  me,
  review,
  children,
}: {
  me: Me | null
  review?: ReactNode
  children: ReactNode
}) {
  return (
    <NextNavLocation>
      {review}
      <Scope theme="admin" radius="base">
        <Shell data-testid="admin-shell" data-demo="admin">
          <SideNav.Root
            items={GROUPS}
            // 로고 — 고리 24 + 14/20 · 600(어드민 그대로 · W2 판정 7). 접히면 고리만(이름은 숨은 글 — W2 판정 11)
            logo={<LogoRing />}
            brand={
              <span data-slot="demo-brand" className="font-semibold">
                {copy.site.admin}
              </span>
            }
            footer={
              me ? (
                <Person name={me.name} description={copy.users[me.role]} />
              ) : undefined
            }
          >
            <div className="flex min-h-[calc(var(--kui-screen-h)-var(--kui-top-h))] min-w-0 bg-[var(--page,var(--background))]">
              <div className="sticky top-0 flex h-(--kui-screen-h) self-start">
                <SideNav />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <TopBar />
                <main
                  id="main"
                  tabIndex={-1}
                  className="flex min-w-0 flex-1 flex-col"
                >
                  <ScrollTop />
                  <BackForwardRefresh />
                  {children}
                </main>
              </div>
            </div>
          </SideNav.Root>
        </Shell>
      </Scope>
    </NextNavLocation>
  )
}
