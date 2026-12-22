// 템플릿 · 웹 셸(상단 내비게이션 바) — 영역 [위 밴드] → header(brand → nav → 검색 → tools → 보기 설정 → 모드 → 주요 액션 → 계정 → 드로어) → main → footer → [아래 내비게이션 바]
// 80 StickyHeader · NavLinks · NavDrawer · HeaderIconLink · 82 Footer를 한 페이지 레이아웃으로. 셸만 컨테이너 너비(640 · 768 · 1024)로 바뀐다(Shell 컨테이너로 잼 — 00-공통 8)
// 랜드마크 순서 = DOM 순서 = Tab 순서: [위 밴드 region] → banner(header) → navigation → main(id="main" · tabIndex -1) → contentinfo(footer) → [navigation(아래 내비게이션 바 — 좁은 너비만)]
// 로고 글은 14/20 · 600 · 고리↔글 12(어드민 사이드바 로고와 같은 값). 앱은 지금 위치 공급자(kriedombu-ui/next NextNavLocation)로 감싼다
// 닫힌 패턴 — 헤더 · 푸터 슬롯은 데이터(글 · 주소 · 켬/끔)만 받고 그리기 · 슬롯 순서 · 좁은 너비 옮김은 템플릿이 한다. 요소(ReactNode) 슬롯을 열지 않는다
//   (Polaris TopBar.UserMenu · GOV.UK footer navigation · meta · Atlassian 슬롯 고정 · Primer SubdomainNavBar.Search · PrimaryAction)
// 위 밴드(사이트 공지 · 체험 안내)는 붙은 헤더 밖 위 — 문서 흐름 안이라 내리면 사라진다(WCAG 2.4.11 — 붙은 높이를 늘리지 않음 · GOV.UK가 sticky 안내를 제거)
// 셸은 짧은 페이지에서도 화면 높이(− 위 밴드 · 앱의 상단 바)를 채워 푸터가 화면 아래에 선다(AdminFrame · FocusPage와 같은 식 — 근거 없음: 패키지 안 선례만)
// 근거: Atlassian navigation-system(슬롯은 정해진 순서 · 그 순서가 Tab · 화면 읽기 순서) · Primer PageLayout Header · Footer · 70 템플릿 공통
import type { ReactNode } from "react"

import { Banner, type BannerAction } from "../card/Banner.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { BottomNav, type BottomNavProps } from "../nav/BottomNav.tsx"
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
import type { SiteFrameSectionNav } from "./site-section-nav.tsx"
import type { SiteFrameSettings } from "./site-settings.tsx"

export type {
  SiteFrameSectionNav,
  SiteFrameSectionNavGroup,
} from "./site-section-nav.tsx"
export type {
  SiteFrameSettingGroup,
  SiteFrameSettingOption,
  SiteFrameSettings,
} from "./site-settings.tsx"
export type {
  SiteFrameAccount,
  SiteFrameAction,
  SiteFrameSearch,
  SiteFrameTool,
} from "./site-bar.tsx"

/** 헤더 위 밴드 — 55 Banner strip 데이터. 사이트 공지 · 체험 안내처럼 모든 페이지에 같은 한 줄 */
export type SiteFrameTop = {
  /** 밴드의 이름(role="region" — 「사이트 안내」 · 랜드마크 밖에 글이 남지 않게) */
  label: string
  /** 넓은 글 — 늘 한 줄, 넘치면 말줄임 + 툴팁 */
  text: string
  /** 좁은 글(부모 640 이하) */
  shortText?: string
  action?: BannerAction
}

/** 푸터 링크 한 열 — 열 제목 + 링크(GOV.UK footer navigation) */
export type SiteFrameFooterGroup = {
  title: string
  links: readonly FooterLink[]
}

/** 푸터 — 위에서부터 여러 열 링크 → 로고 행 → 글 행, 맨 아래 하단 메뉴 */
export type SiteFrameFooter = {
  /** 상호 · 사업자 정보 줄 */
  lines: readonly string[]
  /** 하단 메뉴(이용약관 · 개인정보 처리방침) */
  links?: readonly FooterLink[]
  /** 로고 행 — 헤더 로고(brand의 그림 + 이름)를 글 행 위에 한 번 더 */
  logo?: boolean
  /** 여러 열 링크 — 열마다 제목 + 링크. 좁으면 템플릿이 열 수를 줄인다 */
  groups?: readonly SiteFrameFooterGroup[]
}

export type SiteFrameProps = DomProps & {
  /** 로고 — 이름 · 첫 화면 주소 · 그림(장식) */
  brand: DomProps & { name: string; href: string; logo?: ReactNode }
  /** 메뉴 — 넓으면 가로 링크, 좁으면 드로어 */
  nav: readonly NavItem[]
  /** 드로어 헤더 */
  navTitle: string
  /** 가로 메뉴가 보이기 시작하는 컨테이너 너비(기본 1024). 이 아래는 메뉴 · 모드 · 계정이 드로어로 간다 */
  navWideFrom?: 768 | 1024
  /** 헤더 오른쪽 아이콘 링크 */
  tools?: readonly SiteFrameTool[]
  /** 라이트 · 다크 버튼(기본 보임 — 좁으면 드로어 항목) */
  themeToggle?: boolean
  /** 헤더 검색 — 넓으면 필드, 좁으면 돋보기 → 위 드로어 */
  search?: SiteFrameSearch
  /** 보기 설정 — 헤더 아이콘 버튼 → 팝오버(좁으면 드로어 안 같은 묶음). 선택지는 주소를 바꾸는 링크(기록을 더하지 않음 · 스크롤 그대로) — 데이터만 받는다 */
  settings?: SiteFrameSettings
  /** 영역 문서 메뉴 — 좁은 너비의 메뉴 드로어 안 주 메뉴 아래(지금 영역의 문서 목록 · 묶음은 접힘, 지금 위치를 품은 묶음만 펼침). 넓은 너비의 문서 사이드바는 화면이 그린다 — 데이터만 받는다 */
  sectionNav?: SiteFrameSectionNav
  /** 주요 액션 — solid 버튼 하나(컨테이너 640부터 헤더, 아래는 드로어 항목) */
  action?: SiteFrameAction
  /** 계정 메뉴(로그인한 때) — 이니셜 + 이름 메뉴 버튼 */
  account?: SiteFrameAccount
  /** 헤더 위 밴드 — 붙은 헤더 밖, 내리면 사라짐 */
  top?: SiteFrameTop
  /** 푸터 — 여러 열 링크 · 로고 행 · 상호 · 사업자 정보 줄 · 하단 메뉴 */
  footer: SiteFrameFooter
  /** 아래 내비게이션 바(123 BottomNav) — 좁은 너비(navWideFrom 아래)에서 화면 아래에 붙는 내비게이션 바(항목 셋에서 다섯). 넓으면 숨고 위 가로 메뉴가 대신한다.
   *  막대 높이만큼 문서 끝 여백이 늘어 마지막 내용이 가리지 않는다 */
  bottomNav?: BottomNavProps
  /** 본문(템플릿 — ListPage · DetailPage …) */
  children: ReactNode
}

/** 웹 셸 템플릿 */
export function SiteFrame({
  brand,
  nav,
  navTitle,
  navWideFrom = 1024,
  tools = [],
  themeToggle = true,
  search,
  settings,
  sectionNav,
  action,
  account,
  top,
  footer,
  bottomNav,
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
          settings={settings}
          sectionNav={sectionNav}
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
      {bottomNav && <BottomNav data-wide-from={navWideFrom} {...bottomNav} />}
    </Shell>
  )
}
