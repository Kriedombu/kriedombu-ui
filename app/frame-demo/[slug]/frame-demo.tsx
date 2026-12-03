"use client"

// 셸 틀 셋의 견본 — SiteFrame(웹) · AdminFrame(어드민) · PlainFrame(셸 없음). 본문은 페이지 틀 하나(OverviewPage · FocusPage)
import { BarChart3, Home, Package, ShoppingCart } from "lucide-react"
import {
  AdminFrame,
  FocusPage,
  OverviewPage,
  Panel,
  PlainFrame,
  Scope,
  SiteFrame,
  TextLink,
  type SideNavGroup,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import type { FrameSlug } from "./slugs"

const HERE = (s: FrameSlug, q = "") => `/frame-demo/${s}${q}`

const ADMIN_NAV: SideNavGroup[] = [
  {
    items: [{ href: HERE("admin-frame"), label: "대시보드", icon: <Home /> }],
  },
  {
    title: "주문과 거래",
    items: [
      {
        href: HERE("admin-frame", "?at=orders"),
        label: "주문",
        icon: <ShoppingCart />,
      },
      {
        href: HERE("admin-frame", "?at=products"),
        label: "상품",
        icon: <Package />,
      },
    ],
  },
  {
    title: "운영",
    items: [
      {
        href: HERE("admin-frame", "?at=reports"),
        label: "보고서",
        icon: <BarChart3 />,
      },
    ],
  },
]

function Body({ title }: { title: string }) {
  return (
    <OverviewPage
      width="full"
      header={{ title, description: "본문 자리 — 페이지 틀 하나를 둡니다" }}
    >
      <Panel title="첫 판" headingLevel={2} data-testid="body-panel">
        <p>틀은 영역(머리 · 메뉴 · 본문 · 바닥)과 그 순서만 정합니다.</p>
      </Panel>
    </OverviewPage>
  )
}

export function FrameDemo({ slug }: { slug: FrameSlug }) {
  if (slug === "site-frame")
    return (
      <NextNavLocation>
        <SiteFrame
          data-testid="frame"
          brand={{ name: "견본 상점", href: HERE("site-frame") }}
          nav={[
            { href: HERE("site-frame"), label: "상품" },
            { href: HERE("site-frame", "?at=order"), label: "주문서" },
            { href: HERE("site-frame", "?at=help"), label: "도움말" },
          ]}
          navTitle="견본 상점"
          tools={[
            {
              href: HERE("site-frame", "?at=cart"),
              label: "장바구니",
              icon: <ShoppingCart />,
              count: 3,
            },
          ]}
          footer={{
            lines: ["견본 상점", "사업자 정보 견본 줄"],
            links: [
              { href: HERE("site-frame", "?at=terms"), label: "이용약관" },
            ],
          }}
        >
          <Body title="웹 셸 틀" />
        </SiteFrame>
      </NextNavLocation>
    )
  if (slug === "admin-frame")
    return (
      <NextNavLocation>
        <Scope theme="admin" radius="base">
          <AdminFrame
            data-testid="frame"
            brand={{ name: "견본 관리" }}
            nav={ADMIN_NAV}
            user={{ name: "김담당", description: "관리자" }}
            crumbs={[
              { label: "홈", href: HERE("admin-frame") },
              { label: "대시보드" },
            ]}
          >
            <Body title="어드민 셸 틀" />
          </AdminFrame>
        </Scope>
      </NextNavLocation>
    )
  return (
    <PlainFrame data-testid="frame">
      <FocusPage>
        <h1 style={{ margin: 0 }}>셸 없는 틀</h1>
        <Panel as="div" data-testid="body-panel">
          <p>로그인 · 안내 한 장처럼 머리글 · 옆 막대 없이 한 가지 일만.</p>
          <TextLink href={HERE("site-frame")}>웹 셸 틀 보기</TextLink>
        </Panel>
      </FocusPage>
    </PlainFrame>
  )
}
