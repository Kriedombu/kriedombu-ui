// 틀 · 웹 셸(위 이동 막대) — 영역 header(brand → nav → tools → 서랍) → main → footer(D10 ④)
// 80 StickyHeader · NavLinks · NavDrawer · HeaderIconLink · 82 Footer를 한 뼈대로. 셸만 화면 폭(768 · 1024)으로 바뀐다(Shell 칸으로 잼 — 00-공통 8)
// 랜드마크 순서 = DOM 순서 = Tab 순서: banner(header) → navigation → main(id="main" · tabIndex -1) → contentinfo(footer)
// 로고 글은 14/20 · 600 · 고리↔글 12(W2 판정 7 — 어드민 옆 막대 로고와 같은 값). 앱은 지금 위치 공급자(kriedombu-ui/next NextNavLocation)로 감싼다
// 근거: Atlassian navigation-system(슬롯은 정해진 순서 · 그 순서가 Tab · 화면 읽기 순서) · Primer PageLayout Header · Footer · 70 틀 공통
import type { ReactElement, ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { ThemeToggle } from "../button/ThemeToggle.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { Footer, type FooterLink } from "../nav/Footer.tsx"
import {
  HeaderIconLink,
  NavDrawer,
  NavLinks,
  Shell,
  StickyHeader,
  type NavItem,
} from "../nav/TopNav.tsx"

/** 머리글 오른쪽 아이콘 링크(장바구니 · 견적함 — 수가 붙음) */
export type SiteFrameTool = {
  href: string
  label: string
  /** 그림 20 */
  icon: ReactElement
  count?: number
}

export type SiteFrameProps = DomProps & {
  /** 로고 — 이름 · 첫 화면 주소 · 그림(장식) */
  brand: DomProps & { name: string; href: string; logo?: ReactNode }
  /** 메뉴 — 넓으면 가로 링크, 좁으면 서랍 */
  nav: readonly NavItem[]
  /** 서랍 머리 */
  navTitle: string
  /** 머리글 오른쪽 아이콘 링크 */
  tools?: readonly SiteFrameTool[]
  /** 라이트 · 다크 단추(기본 보임) */
  themeToggle?: boolean
  /** 바닥글 — 상호 · 사업자 정보 줄 · 아래 메뉴 */
  footer: { lines: readonly string[]; links?: readonly FooterLink[] }
  /** 본문(틀 — ListPage · DetailPage …) */
  children: ReactNode
}

/** 웹 셸 틀 */
export function SiteFrame({
  brand,
  nav,
  navTitle,
  tools = [],
  themeToggle = true,
  footer,
  children,
  ...rest
}: SiteFrameProps) {
  const { name, href, logo, ...brandRest } = brand
  return (
    <Shell {...domProps(rest)}>
      <StickyHeader>
        <AppLink
          {...domProps(brandRest, "site-brand")}
          href={href}
          className="kui-site-brand"
        >
          {logo}
          {name}
        </AppLink>
        <NavLinks items={nav} />
        <span className="kui-site-frame-gap" />
        {tools.map((t) => (
          <HeaderIconLink
            key={t.href}
            href={t.href}
            label={t.label}
            icon={t.icon}
            count={t.count}
          />
        ))}
        {themeToggle && <ThemeToggle variant="icon" />}
        <NavDrawer items={nav} title={navTitle} />
      </StickyHeader>
      <main id="main" tabIndex={-1} className="kui-frame-main">
        {children}
      </main>
      <Container>
        <Footer links={footer.links}>
          {footer.lines.map((l) => (
            <p key={l} className="kui-site-frame-line">
              {l}
            </p>
          ))}
        </Footer>
      </Container>
    </Shell>
  )
}
