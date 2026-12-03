"use client"

// 웹 셸 — 패키지 틀 SiteFrame(80 + 본문 + 82 · D10 ④). 앱이 넣는 것은 로고 · 메뉴 · 아이콘 링크 · 바닥글 글뿐
// 지금 위치는 NextNavLocation이 Next 이동을 따라 넘긴다. 셸만 화면 폭(768 · 1024)으로 바뀐다(Shell 칸으로 잼)
import type { ReactNode } from "react"
import { ShoppingCart } from "lucide-react"
import { SiteFrame } from "kriedombu-ui"
import { NextNavLocation, ScrollTop } from "kriedombu-ui/next"
import { BackForwardRefresh } from "kriedombu-ui/app/next"

import { copy } from "@/lib/screens/copy"

import { LogoRing } from "./logo-ring"

const NAV = copy.shell.webNav.map((n) => ({ ...n }))

export function WebShell({
  review,
  children,
}: {
  review?: ReactNode
  children: ReactNode
}) {
  return (
    <NextNavLocation>
      {review}
      <SiteFrame
        data-testid="web-shell"
        data-demo="web"
        // 로고 — 어드민 옆 막대 로고와 같은 값: 고리 24 + 14/20 · 600 · 고리↔글 12(W2 판정 7 — 틀이 정함)
        brand={{
          name: copy.site.web,
          href: "/screens/products",
          logo: <LogoRing />,
          "data-slot": "demo-brand",
        }}
        nav={NAV}
        navTitle={copy.shell.webDrawerTitle}
        tools={[
          {
            href: "/screens/checkout",
            label: copy.shell.cart,
            icon: <ShoppingCart />,
          },
        ]}
        footer={{
          lines: [copy.shell.footerName, copy.shell.footerInfo],
          links: copy.shell.footerLinks,
        }}
      >
        <ScrollTop />
        <BackForwardRefresh />
        {children}
      </SiteFrame>
    </NextNavLocation>
  )
}
