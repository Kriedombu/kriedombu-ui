"use client"

// 웹 셸(틀 공통 — 80 + 본문 + 82). 셸은 앱의 것이고 패키지는 뼈대만 준다(화면 정리 가정 A2)
// 지금 위치는 NextNavLocation이 Next 이동을 따라 넘긴다. 셸만 화면 폭(768 · 1024)으로 바뀐다(Shell 칸으로 잼)
import type { ReactNode } from "react"
import { ShoppingCart } from "lucide-react"
import {
  AppLink,
  Container,
  Footer,
  HeaderIconLink,
  NavDrawer,
  NavLinks,
  Shell,
  StickyHeader,
  ThemeToggle,
} from "kriedombu-ui"
import {
  BackForwardRefresh,
  NextNavLocation,
  ScrollTop,
} from "kriedombu-ui/next"

import { copy } from "@/lib/screens/copy"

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
      <Shell data-testid="web-shell" data-demo="web">
        <StickyHeader>
          <AppLink
            href="/screens/products"
            className="me-(--kui-gut) inline-flex min-h-(--kui-c-h) items-center font-bold text-inherit no-underline"
          >
            {copy.site.web}
          </AppLink>
          <NavLinks items={NAV} />
          <span className="flex-1" />
          <HeaderIconLink
            href="/screens/checkout"
            label={copy.shell.cart}
            icon={<ShoppingCart />}
          />
          <ThemeToggle variant="icon" />
          <NavDrawer items={NAV} title={copy.shell.webDrawerTitle} />
        </StickyHeader>
        <main id="main" tabIndex={-1} className="min-w-0">
          <ScrollTop />
          <BackForwardRefresh />
          {children}
        </main>
        <Container>
          <Footer links={copy.shell.footerLinks}>
            <p className="m-0">{copy.shell.footerName}</p>
            <p className="m-0">{copy.shell.footerInfo}</p>
          </Footer>
        </Container>
      </Shell>
    </NextNavLocation>
  )
}
