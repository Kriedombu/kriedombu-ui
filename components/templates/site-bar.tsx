"use client"

// 웹 셸 헤더 한 줄(SiteFrame 안쪽). 슬롯 순서는 템플릿이 고정한다: 로고 → 메뉴 → 빈칸 → 검색 → 아이콘 링크 → 보기 설정 → 모드 → 주요 액션 → 계정 → 드로어 버튼
// 좁은 너비 옮김도 템플릿이 한다(Shell 컨테이너 너비 하나로 — Atlassian navigation-system 「container widths」 · Carbon 햄버거 · Material overflow):
//  - 메뉴 · 모드 · 계정은 navWideFrom(768 · 1024) 아래 드로어로(모드는 드로어 항목 · 계정은 드로어 안 같은 메뉴 버튼 — 어드민 사이드바 드로어의 사용자 메뉴와 같은 패턴)
//  - 검색은 컨테이너 1024 아래 돋보기 버튼 → 위 드로어(사용하는 앱 기본 프리셋 · Primer SubdomainNavBar.Search · Atlassian Search 아이콘)
//  - 주요 액션은 컨테이너 640부터 헤더에, 그 아래는 드로어 항목 — 드로어 항목은 헤더에서 숨긴 것만(같은 액션이 두 번 보이지 않게)
// 계정은 이니셜 + 이름 메뉴 버튼(Polaris TopBar.UserMenu · APG Menu Button — 링크 항목 + 동작 항목)
import { Search as SearchIcon } from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react"
import { useRouter } from "react-aria/private/utils/openLink"

import { AppLink } from "../behavior/aria-router.tsx"
import { hrefWith } from "../behavior/list-query.ts"
import { Button } from "../button/Button.tsx"
import { IconButton } from "../button/IconButton.tsx"
import { ButtonLink } from "../button/ButtonLink.tsx"
import { ThemeToggle } from "../button/ThemeToggle.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { observeSize } from "../core/observe-size.ts"
import { SearchField } from "../input/SearchField.tsx"
import {
  HeaderIconLink,
  NavDrawer,
  NavDrawerRow,
  NavLinks,
  StickyHeader,
  type NavItem,
} from "../nav/TopNav.tsx"
import { Drawer } from "../overlay/Drawer.tsx"
import { Avatar, Person } from "../text/Avatar.tsx"
import {
  SiteSettingsBody,
  SiteSettingsButton,
  type SiteFrameSettings,
} from "./site-settings.tsx"
import {
  SiteSectionNav,
  type SiteFrameSectionNav,
} from "./site-section-nav.tsx"
import type { UserMenuGroup } from "./types.ts"
import { UserMenu } from "./user-menu.tsx"

/** 헤더 오른쪽 아이콘 링크(장바구니 · 견적함 — 수가 붙음) */
export type SiteFrameTool = {
  href: string
  label: string
  /** 그림 20 */
  icon: ReactElement
  count?: number
}

/** 헤더 검색 — 결과 화면 주소로 보내는 GET 폼. 컨테이너 1024부터 헤더 안 넓은 필드, 그 아래는 돋보기 버튼 → 위 드로어 */
export type SiteFrameSearch = {
  /** 결과 화면 주소 — 검색어는 name(기본 q)으로 붙는다 */
  action: string
  /** 검색 영역 · 필드 · 돋보기 버튼 · 위 드로어 제목의 이름(「상품 검색」) */
  label: string
  placeholder?: string
  /** 검색어 이름 — 기본 q */
  name?: string
}

/** 주요 액션 — 다른 화면으로 가는 solid 버튼 하나(「견적 요청」). 컨테이너 640부터 헤더, 그 아래는 드로어 항목 */
export type SiteFrameAction = { label: string; href: string }

/** 계정 슬롯(로그인한 때) — 이니셜(그림이 있으면 얼굴) + 이름 메뉴 버튼. 항목은 그룹 배열(그룹 사이 구분선).
 *  로그인 전에는 전달하지 않는다(로그인은 메뉴 nav 항목이나 action으로) */
export type SiteFrameAccount = {
  name: string
  /** 이름 아래 보조 글(드로어 항목 · 접근 가능한 이름) — 역할 · 회사 */
  description?: string
  /** 얼굴 그림 주소 — 없으면 이니셜 */
  avatar?: string
  /** 메뉴 항목 그룹 — 링크(href)와 press(onPress — 로그아웃)을 섞을 수 있다 */
  items: readonly UserMenuGroup[]
}

export type SiteBarProps = {
  brand: DomProps & { name: string; href: string; logo?: ReactNode }
  nav: readonly NavItem[]
  navTitle: string
  navWideFrom: 768 | 1024
  tools: readonly SiteFrameTool[]
  themeToggle: boolean
  search?: SiteFrameSearch
  settings?: SiteFrameSettings
  sectionNav?: SiteFrameSectionNav
  action?: SiteFrameAction
  account?: SiteFrameAccount
}

/** 주요 액션이 헤더에 보이기 시작하는 컨테이너 너비(CSS의 @container kui-shell 640과 같은 값) */
const ACTION_FROM = 640

const NO_KEYS = {
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
}

/** 헤더 검색 폼 — 자바스크립트 전에는 GET 폼, 하이드레이션 후에는 앱 안 이동(헤더 · 드로어 상태가 남음 — 사용하는 앱 search-form 패턴) */
function SiteSearch({
  search,
  autoFocus,
}: {
  search: SiteFrameSearch
  autoFocus?: boolean
}) {
  const router = useRouter()
  const name = search.name ?? "q"
  return (
    <SearchField
      layout="inside"
      label={search.label}
      placeholder={search.placeholder}
      name={name}
      action={search.action}
      autoFocus={autoFocus}
      isInstant={false}
      showResult={false}
      onSearch={(q) => {
        const href = hrefWith(search.action, {}, { [name]: q || null })
        if (router.isNative) return location.assign(href)
        const a = document.createElement("a")
        a.href = href
        router.open(a, NO_KEYS, href, undefined)
      }}
    />
  )
}

/** 계정 메뉴 버튼 — bar는 헤더(얼굴 + 이름) · row는 드로어 항목(얼굴 + 이름 + 보조 · 꽉 참) */
function AccountMenu({
  account,
  variant,
}: {
  account: SiteFrameAccount
  variant: "bar" | "row"
}) {
  const copy = useCopy()
  const named = [account.name, variant === "row" ? account.description : ""]
    .filter(Boolean)
    .join(" ")
  return (
    <UserMenu
      items={account.items}
      placement={variant === "bar" ? "bottom end" : "bottom start"}
      trigger={
        <Button
          variant="ghost"
          fullWidth={variant === "row"}
          data-slot="site-account"
          data-row={variant === "row" ? "" : undefined}
        >
          {/* 이름은 숨긴 글(보이는 얼굴 · 이름 줄은 aria-hidden) — aria-label이면 axe label-content-name-mismatch가
              보이는 글을 인라인 칸 사이 공백 없이 세어 이름에 담기지 않는다고 본다(AdminFrame 사람 버튼과 같음) */}
          <span className="kui-sr-only">{copy.userMenuFor(named)}</span>
          {variant === "bar" ? (
            <span className="kui-site-account" aria-hidden="true">
              <Avatar name={account.name} src={account.avatar} size="md" />
              <span className="kui-site-account-name">{account.name}</span>
            </span>
          ) : (
            <Person
              name={account.name}
              src={account.avatar}
              description={account.description}
              aria-hidden="true"
            />
          )}
        </Button>
      }
    />
  )
}

/** 웹 셸 헤더 — 슬롯 · 순서 · 좁은 너비 옮김은 템플릿이 정하고 앱은 데이터만 전달한다 */
export function SiteBar({
  brand,
  nav,
  navTitle,
  navWideFrom,
  tools,
  themeToggle,
  search,
  settings,
  sectionNav,
  action,
  account,
}: SiteBarProps) {
  const { name, href, logo, ...brandRest } = brand
  // 주요 액션이 헤더에서 숨는 컨테이너 너비인가 — 드로어(문서 밖 패널)는 컨테이너 쿼리를 못 받아 Shell 컨테이너 너비를 측정해 줄을 고른다
  const probe = useRef<HTMLSpanElement>(null)
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const shell = probe.current?.closest<HTMLElement>(".kui-shell")
    if (!shell || !action) return
    const read = () => setNarrow(shell.clientWidth < ACTION_FROM)
    read()
    return observeSize(shell, read)
  }, [action])
  return (
    <StickyHeader>
      <AppLink
        {...domProps(brandRest, "site-brand")}
        href={href}
        className="kui-site-brand"
      >
        {logo}
        {name}
      </AppLink>
      <NavLinks items={nav} wideFrom={navWideFrom} />
      <span ref={probe} className="kui-site-frame-gap" />
      {search && (
        <>
          <span className="kui-site-search" data-slot="site-search">
            <SiteSearch search={search} />
          </span>
          <span className="kui-site-search-open">
            <Drawer
              placement="top"
              title={search.label}
              trigger={
                <IconButton
                  variant="ghost"
                  tooltip={false}
                  label={search.label}
                  icon={<SearchIcon size={20} />}
                  data-slot="site-search-open"
                />
              }
            >
              <SiteSearch search={search} autoFocus />
            </Drawer>
          </span>
        </>
      )}
      {tools.map((t) => (
        <HeaderIconLink
          key={t.href}
          href={t.href}
          label={t.label}
          icon={t.icon}
          count={t.count}
        />
      ))}
      {settings && (
        <span
          className="kui-site-wide"
          data-wide-from={navWideFrom}
          data-slot="site-settings-bar"
        >
          <SiteSettingsButton settings={settings} />
        </span>
      )}
      {themeToggle && (
        <span
          className="kui-site-wide"
          data-wide-from={navWideFrom}
          data-slot="site-theme"
        >
          <ThemeToggle variant="icon" />
        </span>
      )}
      {action && (
        <span className="kui-site-action" data-slot="site-action">
          <ButtonLink href={action.href}>{action.label}</ButtonLink>
        </span>
      )}
      {account && (
        <span className="kui-site-wide" data-wide-from={navWideFrom}>
          <AccountMenu account={account} variant="bar" />
        </span>
      )}
      <NavDrawer items={nav} title={navTitle} wideFrom={navWideFrom}>
        {(narrow && action) ||
        account ||
        themeToggle ||
        settings ||
        sectionNav ? (
          <>
            {sectionNav && <SiteSectionNav nav={sectionNav} />}
            {narrow && action && (
              <NavDrawerRow href={action.href} data-slot="site-action-row">
                {action.label}
              </NavDrawerRow>
            )}
            {account && <AccountMenu account={account} variant="row" />}
            {themeToggle && <ThemeToggle variant="row" />}
            {settings && (
              <section
                aria-label={settings.label}
                className="kui-site-set-drawer"
                data-slot="site-settings-row"
              >
                <span className="kui-site-set-label">{settings.label}</span>
                <SiteSettingsBody settings={settings} />
              </section>
            )}
          </>
        ) : null}
      </NavDrawer>
    </StickyHeader>
  )
}
