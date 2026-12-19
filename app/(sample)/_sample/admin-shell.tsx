"use client"

// 어드민 셸 — 패키지 템플릿 AdminFrame(81 + 상단 바(접기 버튼 · 76 bar · 11) + 본문 · D10 ④). 앱이 넣는 것은 로고 · 메뉴 · 사람(사용자 메뉴 항목) · 지금 위치 · 접힘 기억뿐
// 지금 위치는 NextNavLocation이 Next 이동을 따라 전달한다. 사용자 메뉴는 데이터(user.items — 결정 161 G2) — 데모에는 세션이 없어 로그아웃은 로그인 화면으로 옮기기만 한다
// 접힘 기억은 앱이 맡는 쿠키 — 레이아웃(서버)이 읽어 rail로 전달하고, 바뀌면 여기서 적는다(한 해 · SameSite=Lax · 데모 주소 — 데모가 고른 값)
import type { ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  BarChart3,
  ClipboardList,
  Home,
  Package,
  Settings,
  ShoppingCart,
} from "lucide-react"
import { AdminFrame, Scope, type Crumb, type SideNavGroup } from "kriedombu-ui"
import { NextNavLocation, ScrollTop } from "kriedombu-ui/next"
import { BackForwardRefresh } from "kriedombu-ui/app/next"

import { copy } from "@/lib/screens/copy"
import type { Me } from "@/lib/screens/types"

import { ADMIN_RAIL_COOKIE } from "./admin-rail"
import { LogoRing } from "./logo-ring"
import { ReviewStack } from "./review-top"

const N = copy.shell.adminNav
const A = "/screens/admin"
/** 사이드바 접힘을 쿠키에 적는다(앱이 맡음 — 데모 어드민 주소에만) */
const rememberRail = (rail: boolean) => {
  document.cookie = `${ADMIN_RAIL_COOKIE}=${rail ? "rail" : "open"}; path=${A}; max-age=31536000; samesite=lax`
}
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

/** 상단 바의 현재 위치 — 마지막 항목은 화면이 SetCrumb으로 바꾼다(주문번호 등) */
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

export function AdminShell({
  me,
  rail = false,
  review,
  children,
}: {
  me: Me | null
  /** 첫 접힘 — 레이아웃이 쿠키에서 읽음 */
  rail?: boolean
  review?: ReactNode
  children: ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  return (
    <NextNavLocation>
      <ReviewStack review={review}>
        <Scope theme="admin" radius="base">
          <AdminFrame
            data-testid="admin-shell"
            data-demo="admin"
            // 로고 — 고리 24 + 14/20 · 600(어드민 그대로 · W2 판정 7). 접히면 고리만(이름은 숨은 글 — W2 판정 11)
            brand={{
              name: copy.site.admin,
              logo: <LogoRing />,
              "data-slot": "demo-brand",
            }}
            nav={GROUPS}
            user={
              me
                ? {
                    name: me.name,
                    description: copy.users[me.role],
                    items: [
                      [{ label: copy.shell.myAccount, href: `${A}/settings` }],
                      [
                        {
                          label: copy.shell.logout,
                          onPress: () => router.push("/screens/login"),
                        },
                      ],
                    ],
                  }
                : undefined
            }
            defaultIsRail={rail}
            onRailChange={rememberRail}
            crumbs={crumbsOf(pathname)}
          >
            <ScrollTop />
            <BackForwardRefresh />
            {children}
          </AdminFrame>
        </Scope>
      </ReviewStack>
    </NextNavLocation>
  )
}
