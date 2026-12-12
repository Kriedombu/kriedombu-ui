"use client"

// 가짜 결과 ② 의 셸 템플릿 — 예제 페이지 admin-frame 형태 그대로(AdminFrame · 지금 위치는 주소에서). Suspense 경계는 두지 않는다 —
// NextNavLocation이 질의를 제 경계 안에서 읽는다(D10 ⑥ 고침 2 · 그 전 버전 S0-S4 · 처음 S5 62b00f8 패키지에서는 next build 실패)
import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { Home } from "lucide-react"
import { AdminFrame, type Crumb, type SideNavGroup } from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

const HOME = "/orders/overview"
const NAV: SideNavGroup[] = [
  { items: [{ href: HOME, label: "주문 현황", icon: <Home /> }] },
]

function crumbsOf(pathname: string): Crumb[] {
  return pathname === HOME
    ? [{ label: "주문 현황" }]
    : [{ label: "주문 현황", href: HOME }]
}

export default function OrdersLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return (
    <NextNavLocation>
      <AdminFrame
        brand={{ name: "주문 관리" }}
        nav={NAV}
        user={{ name: "김담당", description: "관리자" }}
        crumbs={crumbsOf(pathname)}
      >
        {children}
      </AdminFrame>
    </NextNavLocation>
  )
}
