"use client"

// 예제 페이지 · 어드민 셸 템플릿 AdminFrame(D10 ⑤ · 결정 161 G2) — 앱 레이아웃 한 장(app/admin/layout.tsx 자리). 앱이 넣는 것은 자료뿐:
// 로고 · 메뉴 묶음 · 사람(사용자 메뉴 항목 — 링크 · 누름 묶음) · 지금 위치
// 사이드 내비게이션 · 상단 바 · 좁은 너비 드로어 · 사용자 메뉴(접힌 막대에서는 얼굴 + 이름 툴팁) · main은 템플릿이 그린다(손으로 SideNav.Root · Shell을 짜면 린트 kui/no-page-skeleton)
// 지금 위치(crumbs)는 주소에서 만들고 로그아웃은 누름(함수)이라 이 파일만 "use client"(usePathname · useRouter)
// 접힘 기억은 앱 몫 — 서버 레이아웃이 쿠키를 읽어 defaultIsRail로 넘기고 onRailChange에서 적는다(사용법 admin-frame 코드 예). 이 한 장은 늘 펼침으로 시작
import type { ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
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

/** 상단 바의 지금 위치 — 마지막 칸은 href 없이 */
function crumbsOf(pathname: string): Crumb[] {
  const name = NAMES[pathname]
  if (!name || pathname === HOME) return [{ label: "대시보드" }]
  return [{ label: "대시보드", href: HOME }, { label: name }]
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  // 로그아웃 — 앱의 세션 끝내기 뒤 로그인 화면으로(실패 알림도 앱 몫 — 메뉴는 닫힌 뒤 부름)
  const logout = () => router.push("/golden/focus-page")
  return (
    <NextNavLocation>
      <AdminFrame
        brand={{ name: "자재몰 관리" }}
        nav={NAV}
        user={{
          name: "김담당",
          description: "관리자",
          items: [
            [{ label: "내 계정", href: "/golden/overview-page" }],
            [{ label: "로그아웃", onPress: logout }],
          ],
        }}
        crumbs={crumbsOf(pathname)}
      >
        {children}
      </AdminFrame>
    </NextNavLocation>
  )
}
