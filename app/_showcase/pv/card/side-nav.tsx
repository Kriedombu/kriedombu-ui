"use client"
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  LayoutTemplate,
  Settings,
  Users,
} from "lucide-react"
import {
  AdminFrame,
  BulletList,
  OverviewPage,
  Panel,
  type SideNavGroup,
} from "kriedombu-ui"

export const frame = "scene"
// 사이드바는 1024 이상에서 펼친다 — 넓은 창에서 왼쪽 위만 찍는다(실제 크기의 2/3)
export const viewport = [1024, 680]
export const clip = [0, 0, 510, 340]

const NAV: SideNavGroup[] = [
  { items: [{ href: "/", label: "대시보드", icon: <LayoutDashboard /> }] },
  {
    title: "문서",
    items: [
      {
        href: "/docs",
        label: "문서",
        icon: <FileText />,
        children: [
          { href: "/docs", label: "전체 문서" },
          { href: "/docs/review", label: "검토 대기" },
        ],
      },
      { href: "/templates", label: "템플릿", icon: <LayoutTemplate /> },
    ],
  },
  {
    title: "운영",
    items: [
      { href: "/members", label: "멤버", icon: <Users /> },
      { href: "/stats", label: "통계", icon: <BarChart3 /> },
      { href: "/settings", label: "설정", icon: <Settings /> },
    ],
  },
]

export default function Preview() {
  return (
    <AdminFrame
      brand={{ name: "문서 관리" }}
      nav={NAV}
      current="/docs/review"
      crumbs={[
        { label: "홈", href: "/" },
        { label: "문서", href: "/docs" },
        { label: "검토 대기" },
      ]}
      user={{
        name: "김하린",
        description: "관리자",
        items: [
          [{ label: "내 계정", href: "/me" }],
          [{ label: "로그아웃", onPress: () => {} }],
        ],
      }}
    >
      <OverviewPage header={{ title: "검토 대기" }}>
        <Panel title="검토할 문서 3건" headingLevel={2}>
          <BulletList
            items={["2027년 운영 계획", "디자인 가이드 개정안", "12월 회의록"]}
          />
        </Panel>
      </OverviewPage>
    </AdminFrame>
  )
}
