"use client"

// 80 위 이동 막대 — 뼈대(명세 60의 80 · 05 60·70-2 · 3 · 10). 셸은 프로젝트에 남는다: 붙는 머리글의 동작, 가로 메뉴 · 서랍 메뉴 · 수가 붙은
// 아이콘 링크까지만 주고 로고 · 메뉴 목록 · 계정 메뉴의 항목은 앱이 넣는다
// - StickyHeader: 64 넘게 내리면 얇아지고 8 안으로 올라와야 되돌아온다(같은 값이면 떨림). 높이 · 옆 여백 200ms, 움직임 줄이기면 바로.
//   아래 1px separator 선은 내리기 전에도 늘(W2 판정 3-3)
//   잰 높이를 --kui-header-h(114)에 적고, 안에 초점이 있는 동안 <html data-focus-in-header>(108).
//   바로 위 부모에 overflow-anchor: none — 얇아져도 브라우저 스크롤 고정이 scrollY를 고치지 않는다(D8 후속)
// - NavLinks · NavDrawer: wideFrom(768 · 1024)부터 가로 메뉴, 그 아래는 메뉴 단추 + 왼쪽 서랍(58). 폭은 셸을 감싼 칸(Shell)으로 잰다
//   지금 위치는 굵은 글 + 아래 2px(가로) · 옅은 칸 + 안쪽 선 + 굵은 글(서랍). 굵어져도 폭은 그대로(굵은 글을 같은 칸에 숨겨 폭을 잡음)
// - HeaderIconLink: 아이콘 + 겹친 수(70 CountBadge.Anchor) — 이름은 「장바구니 4개」. isWideOnly면 1024 아래에서 접힌다
// 원본: 웹 components/site/sticky-header.tsx:17-72 · site/site-nav.tsx:29-54 · 88-142 · 146-246 · presets/d-b3/shell.tsx:84-110 · 112-210 ·
//       app/globals.css:275-296 · 견본 견본.jsx:78 · 179 · 옵션.jsx:35 · 되살림-B.jsx:36-72 · 245-248 · 부품.css:52 · 173 · 276-296 · 450-451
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

/** 셸을 감싸는 칸 — 셸 막대(80 · 81)가 이 폭으로 가로 메뉴 · 서랍을 고른다(05 60·70-2 · 3) */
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
  /** 머리글 한 줄(로고 · 메뉴 · 아이콘 링크 — 앱) */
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
  // 얇아지면 문서 흐름 안에서 높이가 줄어 브라우저의 스크롤 고정(CSS Scroll Anchoring)이 아래 내용을 붙잡고 scrollY를 고친다(잎 실측 240 → 224 · D8 후속).
  // 고정 후보에서 머리글의 부모 아래를 뺀다 — Chrome 안내 「state-aware sticky headers」: 붙은 요소의 바로 위 부모에 overflow-anchor: none
  // (:root · body 전체가 아니라). W3C css-scroll-anchoring §2.2 — overflow-anchor: none인 요소와 그 자손은 고정 후보가 아니다
  useEffect(() => {
    const parent = ref.current?.parentElement
    if (!parent) return
    const before = parent.style.overflowAnchor
    parent.style.overflowAnchor = "none"
    return () => {
      parent.style.overflowAnchor = before
    }
  }, [])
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
  items: readonly NavItem[]
  /** 지금 주소 — 안 주면 지금 주소로 고른다(currentHref) */
  current?: string | null
  /** 이 폭부터 가로 메뉴(NavLinks와 NavDrawer가 같은 값) */
  wideFrom?: 768 | 1024
  /** nav 이름 — 기본 nav.main */
  label?: string
}

/** 굵어져도 폭이 그대로 — 굵은 글을 같은 칸에 숨겨 폭을 잡는다(content: attr(data-t) — 두 번 읽히지 않음) */
const Bold = ({ text }: { text: string }) => (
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
              <Bold text={it.label} />
            </AppLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export type NavDrawerProps = NavListProps & {
  /** 서랍 머리 */
  title: string
  /** 메뉴 아래 묶음 — 줄 꼴은 NavDrawer.Row(모드 한 줄은 ThemeToggle variant="row") */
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
                  <Bold text={it.label} />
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
  href: string
  icon?: ReactNode
  children: string
}

/** 서랍 아래 묶음의 한 줄 — 메뉴 줄과 같은 꼴(높이 --row-h + 4 · 아래 구분선 · 사이 0). NavDrawer.Row와 같다(서버 컴포넌트에서는 이 이름으로 — D6) */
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
      <Bold text={children} />
    </AppLink>
  )
}

// 점 붙은 이름(NavDrawer.Row)은 클라이언트 컴포넌트 안에서만 — 서버 컴포넌트는 NavDrawerRow(D6 · check:exports)
export const NavDrawer = Object.assign(NavDrawerRoot, { Row: NavDrawerRow })

export type HeaderIconLinkProps = DomProps & {
  href: string
  /** 이름(「장바구니」) — 수는 뒤에 읽는다(「장바구니 4개」) */
  label: string
  /** 그림 20 */
  icon: ReactElement
  count?: number
  /** 좁은 폭(1024 아래)에서 접힌다 — 찜. 견적함 · 장바구니는 남는다 */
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
