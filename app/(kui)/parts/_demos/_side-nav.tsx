"use client"

// 81 SideNav 데모의 클라이언트 쪽 — 점 붙은 이름(SideNav.Root · Trigger · RailToggle)으로. 서버 쪽은 side-nav.tsx(이름으로 — D6)
import { useState } from "react"
import {
  BarChart3,
  Home,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react"
import { useSearchParams } from "next/navigation"
import {
  Breadcrumb,
  Person,
  Shell,
  SideNav,
  ThemeMenu,
  type SideNavGroup,
} from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const ITEMS: SideNavGroup[] = [
  {
    items: [
      { href: "/parts/side-nav?at=home", label: "대시보드", icon: <Home /> },
    ],
  },
  {
    title: "주문과 거래",
    items: [
      {
        href: "/parts/side-nav?at=orders",
        label: "주문",
        icon: <ShoppingCart />,
        children: [
          { href: "/parts/side-nav?at=orders", label: "주문 목록" },
          { href: "/parts/side-nav", label: "주문 등록" },
        ],
      },
      {
        href: "/parts/side-nav?at=products",
        label: "상품",
        icon: <Package />,
        children: [
          { href: "/parts/side-nav?at=products", label: "상품 목록" },
          { href: "/parts/side-nav?at=stock", label: "재고" },
        ],
      },
      { href: "/parts/side-nav?at=accounts", label: "거래처", icon: <Users /> },
    ],
  },
  {
    title: "운영",
    items: [
      { href: "/parts/side-nav?at=stats", label: "통계", icon: <BarChart3 /> },
      { href: "/parts/side-nav?at=config", label: KO60, icon: <Settings /> },
    ],
  },
]

const SIXTY: SideNavGroup[] = [
  {
    title: "많은 메뉴",
    items: Array.from({ length: 60 }, (_, i) => ({
      href: `/parts/side-nav?many=${i}`,
      label: `메뉴 ${i + 1}`,
      icon: <Package />,
    })),
  },
]

export default function SideNavClient() {
  const isRail = useSearchParams().get("rail") === "1"
  const [asked, setAsked] = useState<boolean[]>([])
  return (
    <>
      <Shell data-testid="shell">
        <SideNav.Root
          items={ITEMS}
          defaultIsRail={isRail}
          current="/parts/side-nav"
          logo={
            <span
              data-slot="demo-logo"
              aria-hidden="true"
              style={{
                display: "inline-block",
                boxSizing: "border-box",
                width: 24,
                height: 24,
                borderRadius: 9999,
                border: "5px solid var(--accent)",
              }}
            />
          }
          brand={
            <strong
              data-slot="demo-brand"
              style={{ fontWeight: "var(--kui-weight-strong)" }}
            >
              크리돔부 관리
            </strong>
          }
          footer={<Person name="김민지" description="관리자" />}
        >
          <div
            data-testid="frame"
            style={{
              display: "flex",
              minHeight: 560,
              border: "1px solid var(--border)",
            }}
          >
            <SideNav data-testid="side" />
            <div style={{ flex: 1, minWidth: 0 }}>
              {/* 상단 바 — 어드민 셸과 같은 식 --c-h + --gut + --k(촘촘 60 · 아래 선 포함) — 로고 줄과 높이 · 아래 선이 한 줄(W2 판정 3-2 · W2 D2 81 — 앞은 56 고정이라 4 · 12 · 24 어긋남) */}
              <div
                data-testid="topbar"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--kui-k)",
                  boxSizing: "border-box",
                  height:
                    "calc(var(--kui-c-h) + var(--kui-gut) + var(--kui-k))",
                  paddingInline: "var(--kui-gut)",
                  borderBottom: "1px solid var(--chrome-line)",
                }}
              >
                <SideNav.Trigger data-testid="trigger" />
                <SideNav.RailToggle data-testid="rail" />
                <Breadcrumb
                  placement="bar"
                  items={[
                    { label: "홈", href: "/parts/side-nav?at=home" },
                    { label: "주문", href: "/parts/side-nav?at=orders" },
                    { label: "주문 등록" },
                  ]}
                />
                <ThemeMenu />
              </div>
              <div style={{ padding: 16 }}>
                <p>본문입니다.</p>
              </div>
            </div>
          </div>
        </SideNav.Root>
      </Shell>
      <Section id="controlled" title="제어됨 — 앱이 값을 바꾸지 않음">
        <Shell>
          <SideNav.Root
            items={ITEMS}
            isRail={false}
            onRailChange={(v) => setAsked((a) => [...a, v])}
            current="/parts/side-nav?at=stats"
            label="조절 메뉴"
          >
            <div style={{ display: "flex", minHeight: 200 }}>
              <SideNav data-testid="side-c" />
              <SideNav.RailToggle data-testid="rail-c" />
            </div>
          </SideNav.Root>
        </Shell>
        <TestOut data-testid="asked">{asked.join(",")}</TestOut>
      </Section>
      <Section id="many" title="메뉴 60개(패널 안 스크롤)">
        <Shell>
          <div style={{ display: "flex", height: 360 }}>
            <SideNav
              data-testid="side-many"
              label="많은 메뉴"
              items={SIXTY}
              current={null}
              footer={<span>아래 자리</span>}
            />
          </div>
        </Shell>
      </Section>
    </>
  )
}
