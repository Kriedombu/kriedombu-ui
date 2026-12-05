"use client"

// 황금 페이지 · 어드민 셸 틀 AdminFrame(D10 ⑤) — 앱 레이아웃 한 장(app/admin/layout.tsx 자리). 앱이 넣는 것은 로고 · 메뉴 묶음 · 사람 · 지금 위치뿐
// 사이드 내비게이션 · 상단바 · 좁은 폭 드로어 · main은 틀이 그린다(손으로 SideNav.Root · Shell을 짜면 린트 kui/no-page-skeleton)
// 지금 위치(crumbs)는 주소에서 만든다 — 그래서 이 파일만 "use client"(usePathname)
import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { ClipboardList, FileText, Home, ShoppingCart } from "lucide-react"
import { AdminFrame, type Crumb, type SideNavGroup } from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

const HOME = "/golden/overview-page"
const NAV: SideNavGroup[] = [
  { items: [{ href: HOME, label: "대시보드", icon: <Home /> }] },
  {
    title: "주문과 거래",
    items: [
      {
        href: "/golden/detail-page",
        label: "주문 상세",
        icon: <ShoppingCart />,
      },
      {
        href: "/golden/list-detail-page",
        label: "신청서",
        icon: <ClipboardList />,
      },
      {
        href: "/golden/document-page",
        label: "계약서 검토",
        icon: <FileText />,
      },
    ],
  },
]
const NAMES: Record<string, string> = Object.fromEntries(
  NAV.flatMap((g) => g.items.map((i) => [i.href, i.label]))
)

/** 상단바의 지금 위치 — 마지막 칸은 href 없이 */
function crumbsOf(pathname: string): Crumb[] {
  const name = NAMES[pathname]
  if (!name || pathname === HOME) return [{ label: "대시보드" }]
  return [{ label: "대시보드", href: HOME }, { label: name }]
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return (
    <NextNavLocation>
      <AdminFrame
        brand={{ name: "자재몰 관리" }}
        nav={NAV}
        user={{ name: "김담당", description: "관리자" }}
        crumbs={crumbsOf(pathname)}
      >
        {children}
      </AdminFrame>
    </NextNavLocation>
  )
}
