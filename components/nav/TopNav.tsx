"use client"

// 80 상단 내비게이션 바 — 뼈대(명세 60의 80 · 05 60·70-2 · 3 · 10). 셸은 프로젝트에 남는다: 붙는 헤더의 동작, 가로 메뉴 · 드로어 메뉴 · 수가 붙은
// 아이콘 링크까지만 주고 로고 · 메뉴 목록 · 계정 메뉴의 항목은 앱이 넣는다
// - StickyHeader: 64 넘게 내리면 얇아지고 8 안으로 올라와야 되돌아온다(같은 값이면 떨림). 높이 · 옆 여백 200ms, 동작 줄이기면 바로.
//   아래 1px separator 선은 내리기 전에도 늘
//   측정한 높이를 --kui-header-h(114)에 적고, 안에 포커스가 있는 동안 <html data-focus-in-header>(108).
//   얇아진 만큼(--kui-gut) 아래 바깥 여백을 같은 모션으로 더해 문서 흐름 안의 높이는 그대로 — 아래 내용이 밀리지 않아 브라우저 스크롤 고정이
//   scrollY를 고치지 않는다(nav.css 80)
// - NavLinks · NavDrawer: wideFrom(768 · 1024)부터 가로 메뉴, 그 아래는 메뉴 버튼 + 왼쪽 드로어(58). 너비는 셸을 감싼 컨테이너(Shell)로 측정한다
//   지금 위치는 굵은 글 + 아래 2px(가로) · 바탕 nav-active + 글 accent-soft-foreground + 시작 쪽 2px accent 밴드 + 굵은 글(드로어 — 81 사이드바와 같은 형태). 굵어져도 너비는 그대로(굵은 글을 같은 셀에 숨겨 너비를 잡음)
// - HeaderIconLink: 아이콘 + 겹친 수(70 CountBadge.Anchor) — 이름은 「장바구니 4개」. isWideOnly면 1024 아래에서 접힌다
// 원본: 웹 components/site/sticky-header.tsx:17-72 · site/site-nav.tsx:29-54 · 88-142 · 146-246 · presets/d-b3/shell.tsx:84-110 · 112-210 ·
//       app/globals.css:275-296 · 데모 데모.jsx:78 · 179 · 옵션.jsx:35 · 복원-B.jsx:36-72 · 245-248 · 컴포넌트.css:52 · 173 · 276-296 · 450-451
import { Menu as MenuIcon } from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { IconButton } from "../button/IconButton.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { useFocusInHeader, usePageVar } from "../layout/page-vars.ts"
import { Drawer } from "../overlay/Drawer.tsx"
import { CountBadgeAnchor } from "../status/CountBadge.tsx"
import { useCurrent } from "./current.ts"

/** 셸을 감싸는 컨테이너 — 셸 바(80 · 81)가 이 너비로 가로 메뉴 · 드로어를 고른다(05 60·70-2 · 3) */
export function Shell({
  children,
  ...rest
}: DomProps & { children: ReactNode }) {
  return (
    <div {...domProps(rest, "shell")} className="kui-shell">
      {children}
    </div>
  )
}

export type StickyHeaderProps = DomProps & {
  /** 이만큼 넘게 내리면 얇아진다 */
  shrinkAt?: number
  /** 이 안으로 올라와야 되돌아온다 */
  growAt?: number
  /** 헤더 한 줄(로고 · 메뉴 · 아이콘 링크 — 앱) */
  children: ReactNode
}

export function StickyHeader({
  shrinkAt = 64,
  growAt = 8,
  children,
  ...rest
}: StickyHeaderProps) {
  const ref = useRef<HTMLElement>(null)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    let on = false
    const update = () => {
      const next = on ? window.scrollY > growAt : window.scrollY > shrinkAt
      if (next === on) return
      on = next
      setScrolled(next)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [shrinkAt, growAt])
  usePageVar("--kui-header-h", ref)
  useFocusInHeader(ref)
  return (
    <header
      {...domProps(rest, "site-header")}
      ref={ref}
      data-scrolled={scrolled ? "" : undefined}
      className="kui-site-header"
    >
      <div className="kui-site-header-in">{children}</div>
    </header>
  )
}

export type NavItem = {
  href: string
  label: string
  /** 앱이 모양을 고르는 표시(data-emphasis) */
  isEmphasis?: boolean
  icon?: ReactNode
}

type NavListProps = DomProps & {
  /** 메뉴 항목 — 지금 주소에 맞는 항목이 현재 페이지(aria-current="page") */
  items: readonly NavItem[]
  /** 지금 주소 — 안 주면 지금 주소로 고른다(currentHref) */
  current?: string | null
  /** 이 너비부터 가로 메뉴(NavLinks와 NavDrawer가 같은 값) */
  wideFrom?: 768 | 1024
  /** nav 이름 — 기본 nav.main */
  label?: string
}

/** 굵어져도 너비가 그대로 — 굵은 글을 같은 셀에 숨겨 너비를 잡는다(content: attr(data-t) — 두 번 읽히지 않음) */
export const NavLabel = ({ text }: { text: string }) => (
  <span className="kui-nav-label" data-t={text}>
    {text}
  </span>
)

export type NavLinksProps = NavListProps

export function NavLinks({
  items,
  current,
  wideFrom = 1024,
  label,
  ...rest
}: NavLinksProps) {
  const copy = useCopy()
  const now = useCurrent(
    items.map((i) => i.href),
    current
  )
  return (
    <nav
      {...domProps(rest, "nav-links")}
      data-wide-from={wideFrom}
      aria-label={label ?? copy.nav.main}
      className="kui-nav-links"
    >
      <ul className="kui-nav-links-list">
        {items.map((it) => (
          <li key={it.href}>
            <AppLink
              href={it.href}
              aria-current={it.href === now ? "page" : undefined}
              data-emphasis={it.isEmphasis ? "" : undefined}
              className="kui-nav-link"
            >
              {it.icon && (
                <span className="kui-nav-icon" aria-hidden="true">
                  {it.icon}
                </span>
              )}
              <NavLabel text={it.label} />
            </AppLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export type NavDrawerProps = NavListProps & {
  /** 드로어 헤더 */
  title: string
  /** 메뉴 아래 그룹 — 항목 형태는 NavDrawer.Row(모드 한 줄은 ThemeToggle variant="row") */
  children?: ReactNode
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
}

function NavDrawerRoot({
  items,
  current,
  wideFrom = 1024,
  label,
  title,
  children,
  isOpen,
  defaultOpen,
  onOpenChange,
  ...rest
}: NavDrawerProps) {
  const copy = useCopy()
  const now = useCurrent(
    items.map((i) => i.href),
    current
  )
  return (
    <span
      {...domProps(rest, "nav-drawer")}
      data-wide-from={wideFrom}
      className="kui-nav-drawer"
    >
      <Drawer
        placement="left"
        size="menu"
        title={title}
        closeLabel={copy.nav.close}
        isOpen={isOpen}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        trigger={
          <IconButton
            variant="ghost"
            tooltip={false}
            label={copy.nav.open}
            icon={<MenuIcon size={20} />}
            data-nav-trigger=""
          />
        }
      >
        <nav aria-label={label ?? copy.nav.main}>
          <ul className="kui-nav-rows">
            {items.map((it) => (
              <li key={it.href}>
                <AppLink
                  href={it.href}
                  aria-current={it.href === now ? "page" : undefined}
                  data-emphasis={it.isEmphasis ? "" : undefined}
                  className="kui-nav-row"
                >
                  {it.icon && (
                    <span className="kui-nav-icon" aria-hidden="true">
                      {it.icon}
                    </span>
                  )}
                  <NavLabel text={it.label} />
                </AppLink>
              </li>
            ))}
          </ul>
        </nav>
        {children && <div className="kui-nav-rows">{children}</div>}
      </Drawer>
    </span>
  )
}

export type NavDrawerRowProps = DomProps & {
  /** 갈 주소 — 앱 링크(AppLink) */
  href: string
  /** 글 앞 그림(장식 — 읽지 않음) */
  icon?: ReactNode
  children: string
}

/** 드로어 아래 그룹의 한 항목 — 메뉴 항목과 같은 형태(높이 --row-h + 4 · 아래 구분선 · 사이 0). NavDrawer.Row와 같다(서버 컴포넌트에서는 이 이름으로) */
export function NavDrawerRow({
  href,
  icon,
  children,
  ...rest
}: NavDrawerRowProps) {
  return (
    <AppLink {...domProps(rest)} href={href} className="kui-nav-row">
      {icon && (
        <span className="kui-nav-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <NavLabel text={children} />
    </AppLink>
  )
}

// 점 붙은 이름(NavDrawer.Row)은 클라이언트 컴포넌트 안에서만 — 서버 컴포넌트는 NavDrawerRow(check:exports)
export const NavDrawer = Object.assign(NavDrawerRoot, { Row: NavDrawerRow })

export type HeaderIconLinkProps = DomProps & {
  /** 갈 주소 — 그림 링크(AppLink) */
  href: string
  /** 이름(「장바구니」) — 수는 뒤에 읽는다(「장바구니 4개」) */
  label: string
  /** 그림 20 */
  icon: ReactElement
  count?: number
  /** 좁은 너비(1024 아래)에서 접힌다 — 찜. 견적함 · 장바구니는 남는다 */
  isWideOnly?: boolean
}

export function HeaderIconLink({
  href,
  label,
  icon,
  count = 0,
  isWideOnly = false,
  ...rest
}: HeaderIconLinkProps) {
  return (
    <span
      {...domProps(rest, "header-icon-link")}
      data-wide-only={isWideOnly ? "" : undefined}
      className="kui-header-icon-wrap"
    >
      <CountBadgeAnchor count={count}>
        <AppLink href={href} aria-label={label} className="kui-header-icon">
          <span className="kui-nav-icon" aria-hidden="true">
            {icon}
          </span>
        </AppLink>
      </CountBadgeAnchor>
    </span>
  )
}
