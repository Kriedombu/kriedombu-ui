"use client"

// 가짜 결과 ② 의 셸 틀 — 황금 페이지 admin-frame 꼴(AdminFrame · 지금 위치는 주소에서)
// Suspense — NextNavLocation의 useSearchParams가 정적 프리렌더에서 경계를 요구한다(next build 「missing-suspense-with-csr-bailout」)
import { Suspense, type ReactNode } from "react"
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

function Frame({ children }: { children: ReactNode }) {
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

export default function OrdersLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
