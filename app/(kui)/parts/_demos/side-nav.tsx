// 81 사이드 내비게이션 — 서버 컴포넌트 데모(D6 설치 테스트): 하위 컴포넌트를 이름(SideNavRoot · SideNavTrigger · SideNavRailToggle)으로 import한다.
// 점 붙은 SideNav.Root는 "use client" 파일 안에서만 — 서버에서는 클라이언트 참조라 undefined(check:exports). 클라이언트 쪽은 _side-nav.tsx
import { Home, Settings, ShoppingCart } from "lucide-react"
import {
  Shell,
  SideNav,
  SideNavRailToggle,
  SideNavRoot,
  SideNavTrigger,
  type SideNavGroup,
} from "kriedombu-ui"

import SideNavClient from "./_side-nav"
import { Section } from "./_section"

const ITEMS: SideNavGroup[] = [
  {
    items: [
      { href: "/parts/side-nav?at=home", label: "대시보드", icon: <Home /> },
      {
        href: "/parts/side-nav?at=orders",
        label: "주문",
        icon: <ShoppingCart />,
      },
    ],
  },
]

const STATE: SideNavGroup[] = [
  {
    items: [
      {
        href: "/parts/side-nav?at=home",
        label: "대시보드",
        icon: <Home />,
        description: "오늘 매출 · 주문",
      },
      {
        href: "/parts/side-nav?at=settle",
        label: "정산 설정",
        icon: <Settings />,
        description: "관리자만",
        isDisabled: true,
      },
      {
        href: "/parts/side-nav?at=orders",
        label: "주문",
        icon: <ShoppingCart />,
      },
    ],
  },
]

export default function SideNavDemo() {
  return (
    <>
      <SideNavClient />
      <Section
        id="server"
        title="서버 컴포넌트에서 — 이름으로 import"
        note="SideNavRoot · SideNavTrigger · SideNavRailToggle(점 표기 SideNav.Root는 클라이언트 파일 안에서만)"
      >
        <Shell data-testid="shell-s">
          <SideNavRoot items={ITEMS} current={null} label="서버 메뉴">
            <div style={{ display: "flex", minHeight: 160 }}>
              <SideNav data-testid="side-s" />
              <div style={{ display: "flex", alignItems: "flex-start" }}>
                <SideNavTrigger data-testid="trigger-s" />
                <SideNavRailToggle data-testid="rail-s" />
              </div>
            </div>
          </SideNavRoot>
        </Shell>
      </Section>
      <Section
        id="state"
        title="보조 글 · 비활성 항목(description · isDisabled)"
        note="보조 글은 이름 아래 한 줄이고 설명으로 읽힙니다. 비활성은 흐리고 이동하지 않습니다. 포커스는 받아 보조 글(이유)을 읽힙니다(APG)"
      >
        <Shell data-testid="shell-state">
          <SideNavRoot items={STATE} current={null} label="권한 메뉴">
            <div style={{ display: "flex", minHeight: 200 }}>
              <SideNav data-testid="side-state" />
            </div>
          </SideNavRoot>
        </Shell>
        <Shell data-testid="shell-state-rail">
          <SideNavRoot
            items={STATE}
            current={null}
            label="권한 메뉴 접힘"
            isRail
          >
            <div style={{ display: "flex", minHeight: 200 }}>
              <SideNav data-testid="side-state-rail" />
            </div>
          </SideNavRoot>
        </Shell>
      </Section>
    </>
  )
}
