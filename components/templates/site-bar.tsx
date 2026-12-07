"use client"

// 웹 셸 머리글 한 줄(SiteFrame 안쪽 — 결정 161 G1). 자리 순서는 틀이 고정한다: 로고 → 메뉴 → 빈칸 → 검색 → 아이콘 링크 → 모드 → 주요 행동 → 계정 → 서랍 단추
// 좁은 폭 옮김도 틀이 한다(Shell 칸 폭 하나로 — Atlassian navigation-system 「container widths」 · Carbon 햄버거 · Material overflow):
//  - 메뉴 · 모드 · 계정은 navWideFrom(768 · 1024) 아래 서랍으로(모드는 서랍 줄 · 계정은 서랍 안 같은 메뉴 단추 — 어드민 옆 막대 서랍의 사용자 메뉴와 같은 꼴)
//  - 검색은 칸 1024 아래 돋보기 단추 → 위 서랍(G1-2 가 · 잎 기본 프리셋 · Primer SubdomainNavBar.Search · Atlassian Search 아이콘)
//  - 주요 행동은 칸 640부터 머리글에(G1-3 나), 그 아래는 서랍 줄 — 서랍 줄은 머리글에서 숨긴 것만(같은 행동이 두 번 보이지 않게)
// 계정은 머리글자 + 이름 메뉴 단추(G1-4 다 · Polaris TopBar.UserMenu · APG Menu Button — 링크 항목 + 동작 항목)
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
import { Menu } from "../overlay/Menu.tsx"
import { Avatar, Person } from "../text/Avatar.tsx"
import type { UserMenuGroup } from "./types.ts"

/** 머리글 오른쪽 아이콘 링크(장바구니 · 견적함 — 수가 붙음) */
export type SiteFrameTool = {
  href: string
  label: string
  /** 그림 20 */
  icon: ReactElement
  count?: number
}

/** 머리글 검색(결정 161 G1-2) — 결과 화면 주소로 보내는 GET 폼. 칸 1024부터 머리글 안 넓은 칸, 그 아래는 돋보기 단추 → 위 서랍 */
export type SiteFrameSearch = {
  /** 결과 화면 주소 — 검색어는 name(기본 q)으로 붙는다 */
  action: string
  /** 검색 구역 · 칸 · 돋보기 단추 · 위 서랍 제목의 이름(「상품 검색」) */
  label: string
  placeholder?: string
  /** 검색어 이름 — 기본 q */
  name?: string
}

/** 주요 행동(결정 161 G1-3) — 다른 화면으로 가는 채운 단추 하나(「견적 요청」). 칸 640부터 머리글, 그 아래는 서랍 줄 */
export type SiteFrameAction = { label: string; href: string }

/** 계정 자리(로그인한 때 — 결정 161 G1-4) — 머리글자(그림이 있으면 얼굴) + 이름 메뉴 단추. 항목은 묶음 배열(묶음 사이 구분선).
 *  로그인 전에는 넘기지 않는다(로그인은 메뉴 nav 항목이나 action으로) */
export type SiteFrameAccount = {
  name: string
  /** 이름 아래 보조 글(서랍 줄 · 접근 이름) — 역할 · 회사 */
  description?: string
  /** 얼굴 그림 주소 — 없으면 머리글자 */
  avatar?: string
  /** 메뉴 항목 묶음 — 링크(href)와 누름(onPress — 로그아웃)을 섞을 수 있다 */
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
  action?: SiteFrameAction
  account?: SiteFrameAccount
}

/** 주요 행동이 머리글에 보이기 시작하는 칸 폭(G1-3 나 — CSS의 @container kui-shell 640과 같은 값) */
const ACTION_FROM = 640

const NO_KEYS = {
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
}

/** 머리글 검색 폼 — 자바스크립트 전에는 GET 폼, 붙은 뒤에는 앱 안 이동(머리글 · 서랍 상태가 남음 — 잎 search-form 꼴) */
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

/** 계정 메뉴 단추 — bar는 머리글(얼굴 + 이름) · row는 서랍 줄(얼굴 + 이름 + 보조 · 꽉 참) */
function AccountMenu({
  account,
  variant,
}: {
  account: SiteFrameAccount
  variant: "bar" | "row"
}) {
  const copy = useCopy()
  const flat = account.items.flatMap((g, i) =>
    g.map((it, j) => ({ id: `${i}-${j}`, it }))
  )
  const named = [account.name, variant === "row" ? account.description : ""]
    .filter(Boolean)
    .join(" ")
  return (
    <Menu
      label={copy.userMenu}
      placement={variant === "bar" ? "bottom end" : "bottom start"}
      sections={account.items.map((g, i) => ({
        id: `g${i}`,
        items: g.map((it, j) => ({
          id: `${i}-${j}`,
          label: it.label,
          href: it.href,
        })),
      }))}
      onAction={(id, opener) => {
        const hit = flat.find((f) => f.id === id)?.it
        if (hit?.onPress) hit.onPress(opener)
      }}
      trigger={
        <Button
          variant="ghost"
          fullWidth={variant === "row"}
          aria-label={copy.userMenuFor(named)}
          data-slot="site-account"
          data-row={variant === "row" ? "" : undefined}
        >
          {variant === "bar" ? (
            <span className="kui-site-account">
              <Avatar name={account.name} src={account.avatar} size="md" />
              <span className="kui-site-account-name">{account.name}</span>
            </span>
          ) : (
            <Person
              name={account.name}
              src={account.avatar}
              description={account.description}
            />
          )}
        </Button>
      }
    />
  )
}

/** 웹 셸 머리글 — 자리 · 순서 · 좁은 폭 옮김은 틀이 정하고 앱은 자료만 넘긴다 */
export function SiteBar({
  brand,
  nav,
  navTitle,
  navWideFrom,
  tools,
  themeToggle,
  search,
  action,
  account,
}: SiteBarProps) {
  const { name, href, logo, ...brandRest } = brand
  // 주요 행동이 머리글에서 숨는 칸 폭인가 — 서랍(문서 밖 판)은 칸 질의를 못 받아 Shell 칸 폭을 재서 줄을 고른다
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
        {(narrow && action) || account || themeToggle ? (
          <>
            {narrow && action && (
              <NavDrawerRow href={action.href} data-slot="site-action-row">
                {action.label}
              </NavDrawerRow>
            )}
            {account && <AccountMenu account={account} variant="row" />}
            {themeToggle && <ThemeToggle variant="row" />}
          </>
        ) : null}
      </NavDrawer>
    </StickyHeader>
  )
}
