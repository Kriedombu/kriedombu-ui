// 틀 · 웹 셸(위 이동 막대) — 영역 [위 띠] → header(brand → nav → 검색 → tools → 모드 → 주요 행동 → 계정 → 서랍) → main → footer(D10 ④ · 결정 161 G1)
// 80 StickyHeader · NavLinks · NavDrawer · HeaderIconLink · 82 Footer를 한 뼈대로. 셸만 칸 폭(640 · 768 · 1024)으로 바뀐다(Shell 칸으로 잼 — 00-공통 8)
// 랜드마크 순서 = DOM 순서 = Tab 순서: [위 띠 note] → banner(header) → navigation → main(id="main" · tabIndex -1) → contentinfo(footer)
// 로고 글은 14/20 · 600 · 고리↔글 12(W2 판정 7 — 어드민 옆 막대 로고와 같은 값). 앱은 지금 위치 공급자(kriedombu-ui/next NextNavLocation)로 감싼다
// 닫힌 꼴(결정 161 G1-1 A) — 머리글 · 바닥글 자리는 자료(글 · 주소 · 켬/끔)만 받고 그리기 · 자리 순서 · 좁은 폭 옮김은 틀이 한다. 요소(ReactNode) 자리를 열지 않는다
//   (Polaris TopBar.UserMenu · GOV.UK footer navigation · meta · Atlassian 자리 고정 · Primer SubdomainNavBar.Search · PrimaryAction — 조사 docs/빈틈-G-조사.md G1)
// 위 띠(사이트 공지 · 체험 안내)는 붙은 머리글 밖 위 — 문서 흐름 안이라 내리면 사라진다(G1-6 가 · WCAG 2.4.11 — 붙은 높이를 늘리지 않음 · GOV.UK가 sticky 안내를 걷음)
// 셸은 짧은 쪽에서도 화면 높이(− 위 띠 · 앱의 위 막대)를 채워 바닥글이 화면 아래에 선다(AdminFrame · FocusPage와 같은 식 — 근거 없음: 패키지 안 선례만)
// 근거: Atlassian navigation-system(슬롯은 정해진 순서 · 그 순서가 Tab · 화면 읽기 순서) · Primer PageLayout Header · Footer · 70 틀 공통
import type { ReactNode } from "react"

import { Banner, type BannerAction } from "../card/Banner.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { Footer, type FooterLink } from "../nav/Footer.tsx"
import { TextLink } from "../nav/TextLink.tsx"
import { Shell, type NavItem } from "../nav/TopNav.tsx"
import { SkipLink } from "./skip-link.tsx"
import {
  SiteBar,
  type SiteFrameAccount,
  type SiteFrameAction,
  type SiteFrameSearch,
  type SiteFrameTool,
} from "./site-bar.tsx"

export type {
  SiteFrameAccount,
  SiteFrameAction,
  SiteFrameSearch,
  SiteFrameTool,
} from "./site-bar.tsx"

/** 머리글 위 띠(결정 161 G1-6) — 55 Banner strip 자료. 사이트 공지 · 체험 안내처럼 모든 쪽에 같은 한 줄 */
export type SiteFrameTop = {
  /** 띠의 이름(role="note" — 「사이트 안내」) */
  label: string
  /** 넓은 글 — 늘 한 줄, 넘치면 말줄임 + 풍선 */
  text: string
  /** 좁은 글(부모 640 이하) */
  shortText?: string
  action?: BannerAction
}

/** 바닥글 링크 한 열(결정 161 G1-5) — 열 제목 + 링크(GOV.UK footer navigation) */
export type SiteFrameFooterGroup = {
  title: string
  links: readonly FooterLink[]
}

/** 바닥글(결정 161 G1-5 다) — 위에서부터 여러 열 링크 → 로고 줄 → 글 줄, 맨 아래 하단 메뉴 */
export type SiteFrameFooter = {
  /** 상호 · 사업자 정보 줄 */
  lines: readonly string[]
  /** 하단 메뉴(이용약관 · 개인정보 처리방침) */
  links?: readonly FooterLink[]
  /** 로고 줄 — 머리글 로고(brand의 그림 + 이름)를 글 줄 위에 한 번 더 */
  logo?: boolean
  /** 여러 열 링크 — 열마다 제목 + 링크. 좁으면 틀이 열 수를 줄인다 */
  groups?: readonly SiteFrameFooterGroup[]
}

export type SiteFrameProps = DomProps & {
  /** 로고 — 이름 · 첫 화면 주소 · 그림(장식) */
  brand: DomProps & { name: string; href: string; logo?: ReactNode }
  /** 메뉴 — 넓으면 가로 링크, 좁으면 서랍 */
  nav: readonly NavItem[]
  /** 서랍 머리 */
  navTitle: string
  /** 가로 메뉴가 보이기 시작하는 칸 폭(기본 1024). 이 아래는 메뉴 · 모드 · 계정이 서랍으로 간다 */
  navWideFrom?: 768 | 1024
  /** 머리글 오른쪽 아이콘 링크 */
  tools?: readonly SiteFrameTool[]
  /** 라이트 · 다크 단추(기본 보임 — 좁으면 서랍 줄) */
  themeToggle?: boolean
  /** 머리글 검색 — 넓으면 칸, 좁으면 돋보기 → 위 서랍 */
  search?: SiteFrameSearch
  /** 주요 행동 — 채운 단추 하나(칸 640부터 머리글, 아래는 서랍 줄) */
  action?: SiteFrameAction
  /** 계정 메뉴(로그인한 때) — 머리글자 + 이름 메뉴 단추 */
  account?: SiteFrameAccount
  /** 머리글 위 띠 — 붙은 머리글 밖, 내리면 사라짐 */
  top?: SiteFrameTop
  /** 바닥글 — 여러 열 링크 · 로고 줄 · 상호 · 사업자 정보 줄 · 하단 메뉴 */
  footer: SiteFrameFooter
  /** 본문(틀 — ListPage · DetailPage …) */
  children: ReactNode
}

/** 웹 셸 틀 */
export function SiteFrame({
  brand,
  nav,
  navTitle,
  navWideFrom = 1024,
  tools = [],
  themeToggle = true,
  search,
  action,
  account,
  top,
  footer,
  children,
  ...rest
}: SiteFrameProps) {
  const groups = footer.groups ?? []
  return (
    <Shell {...domProps(rest)}>
      <SkipLink />
      {top && (
        <Banner
          variant="strip"
          aria-label={top.label}
          text={top.text}
          shortText={top.shortText}
          action={top.action}
          data-slot="site-top"
        />
      )}
      <div className="kui-site-frame">
        <SiteBar
          brand={brand}
          nav={nav}
          navTitle={navTitle}
          navWideFrom={navWideFrom}
          tools={tools}
          themeToggle={themeToggle}
          search={search}
          action={action}
          account={account}
        />
        <main id="main" tabIndex={-1} className="kui-frame-main">
          {children}
        </main>
        <Container>
          <Footer links={footer.links}>
            <div className="kui-site-frame-foot">
              {groups.length > 0 && (
                <div
                  className="kui-site-frame-groups"
                  data-slot="site-footer-groups"
                >
                  {groups.map((g) => (
                    <div key={g.title} className="kui-site-frame-group">
                      <h2 className="kui-site-frame-group-title">{g.title}</h2>
                      <ul className="kui-site-frame-group-links">
                        {g.links.map((l) => (
                          <li key={l.href + l.label}>
                            <TextLink href={l.href} tone="inherit" isStandalone>
                              {l.label}
                            </TextLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              {footer.logo && (
                <span className="kui-site-brand" data-slot="site-footer-brand">
                  {brand.logo}
                  {brand.name}
                </span>
              )}
              {footer.lines.map((l) => (
                <p key={l} className="kui-site-frame-line">
                  {l}
                </p>
              ))}
            </div>
          </Footer>
        </Container>
      </div>
    </Shell>
  )
}
