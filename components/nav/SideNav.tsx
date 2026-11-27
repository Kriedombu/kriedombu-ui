"use client"

// 81 옆 이동 막대 — 뼈대(명세 60의 81 · 05 60-4 · 60-5 · 60·70-2 · 3 · 9). 대런 어드민 그대로라 크기가 토큰이 아닌 고정 값이다
// - 펼침 256 · 접힘 72. 폭 전환 200ms는 바깥 aside만 움직이고 판은 고정 폭(글이 세로로 서지 않음). 움직임 줄이기면 전환 없음
// - 접히면 이름은 숨은 글, 풍선은 기다림 0(앞 풍선은 바로 치움 · Esc와 초점 이탈에 닫힘 · 터치에는 안 뜸 · aria-describedby로 잇지 않음)
// - 펼친 Branch는 지금 위치를 품으면 늘 열림(단추는 aria-disabled), 접힌 Branch는 첫 하위로 가는 아이콘 하나
// - 셸을 감싼 칸(Shell)이 wideFrom 아래면 막대 대신 메뉴 단추(SideNav.Trigger) + 왼쪽 서랍 288. 상단바 접기 단추는 SideNav.RailToggle
// - 막대 · 단추 · 접기 단추가 한 상태를 보게 SideNav.Root가 감싼다(Root 없이 쓰면 SideNav가 스스로 Root가 된다 — [만든 쪽])
// 원본: 어드민 shell/side-panel.tsx:71-341 · shell.tsx:32-68 · topbar.tsx:21-44 · mobile-menu.tsx:12-42 · rail.ts · user-menu.tsx:25-74,
//       견본 견본.jsx:79 · 179 · 되살림-B.jsx:134-171 · 251 · 부품.css:118-119 · 311-321
import { Disclosure } from "@heroui/react"
import {
  ChevronRight,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"
import {
  createContext,
  useContext,
  useId,
  useState,
  type ReactNode,
} from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { IconButton } from "../button/IconButton.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Drawer } from "../overlay/Drawer.tsx"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { useCurrent } from "./current.ts"

export type SideNavLink = { href: string; label: string }
export type SideNavItem = SideNavLink & {
  /** 그림 20 */
  icon: ReactNode
  /** 있으면 펼치는 묶음(Branch) */
  children?: readonly SideNavLink[]
}
export type SideNavGroup = { title?: string; items: readonly SideNavItem[] }

export type SideNavProps = DomProps & {
  items: readonly SideNavGroup[]
  /** 72로 접힘 — 앱이 쿠키에 적어 첫 그림부터 맞춘다 */
  isRail?: boolean
  defaultIsRail?: boolean
  onRailChange?: (isRail: boolean) => void
  /** 지금 주소 — 안 주면 지금 주소로 고른다(가장 구체적인 하나) */
  current?: string | null
  /** 셸을 감싼 칸이 이 폭 아래면 메뉴 단추 + 서랍 */
  wideFrom?: 768 | 1024
  /** 로고 줄 */
  brand?: ReactNode
  /** 아래 자리(사용자 메뉴) */
  footer?: ReactNode
  /** nav 이름 — 기본 nav.main */
  label?: string
}

type Ctx = {
  props: SideNavProps
  isRail: boolean
  setRail: (v: boolean) => void
  now: string | null
  panelId: string
}
const SideNavContext = createContext<Ctx | null>(null)

const hrefsOf = (groups: readonly SideNavGroup[]) =>
  groups.flatMap((g) =>
    g.items.flatMap((i) => [i.href, ...(i.children ?? []).map((c) => c.href)])
  )

function Root({ children, ...props }: SideNavProps & { children: ReactNode }) {
  const { isRail, defaultIsRail = false, onRailChange, current, items } = props
  const [own, setOwn] = useState(defaultIsRail)
  const panelId = useId()
  const now = useCurrent(hrefsOf(items), current)
  const value: Ctx = {
    props,
    isRail: isRail ?? own,
    setRail: (v) => {
      if (isRail === undefined) setOwn(v)
      onRailChange?.(v)
    },
    now,
    panelId,
  }
  return (
    <SideNavContext.Provider value={value}>{children}</SideNavContext.Provider>
  )
}

function useSideNav(what: string) {
  const ctx = useContext(SideNavContext)
  if (!ctx) throw new Error(`kriedombu-ui: ${what}는 SideNav.Root 안에 둡니다`)
  return ctx
}

/** 한 줄 — 접히면 그림만 + 숨은 이름 + 기다림 0 풍선 */
function ItemLink({
  href,
  label,
  icon,
  current,
  isRail,
}: {
  href: string
  label: string
  icon?: ReactNode
  current?: "page" | "true"
  isRail: boolean
}) {
  const link = (
    <AppLink
      href={href}
      aria-current={current}
      className="kui-side-item"
      prefetch={false}
    >
      {icon && (
        <span className="kui-side-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={isRail ? "kui-sr-only" : "kui-side-label"}>{label}</span>
    </AppLink>
  )
  if (!isRail) return link
  return (
    <Tooltip
      content={label}
      delay={0}
      describes={false}
      placement="end"
      offset={8}
    >
      {link}
    </Tooltip>
  )
}

function Branch({
  item,
  now,
  isRail,
}: {
  item: SideNavItem
  now: string | null
  isRail: boolean
}) {
  const kids = item.children ?? []
  const inside = kids.some((c) => c.href === now)
  const [open, setOpen] = useState(inside)
  if (isRail)
    return (
      <ItemLink
        href={kids[0]?.href ?? item.href}
        label={item.label}
        icon={item.icon}
        current={inside ? "true" : undefined}
        isRail
      />
    )
  return (
    <Disclosure
      data-slot="side-nav-branch"
      className="kui-side-branch"
      isExpanded={open || inside}
      onExpandedChange={(v) => {
        if (!inside) setOpen(v)
      }}
    >
      <Disclosure.Trigger
        className="kui-side-item"
        aria-current={inside ? "true" : undefined}
        // 지금 위치를 품으면 늘 열려 있다 — 눌러도 닫히지 않으니 막힌 단추로 알린다(05 60·70-9)
        aria-disabled={inside || undefined}
      >
        <span className="kui-side-icon" aria-hidden="true">
          {item.icon}
        </span>
        <span className="kui-side-label">{item.label}</span>
        <ChevronRight
          size={16}
          aria-hidden="true"
          className="kui-side-chevron"
        />
      </Disclosure.Trigger>
      <Disclosure.Content className="kui-side-sub">
        <ul className="kui-side-list" data-sub="">
          {kids.map((c) => (
            <li key={c.href + c.label}>
              <ItemLink
                href={c.href}
                label={c.label}
                current={c.href === now ? "page" : undefined}
                isRail={false}
              />
            </li>
          ))}
        </ul>
      </Disclosure.Content>
    </Disclosure>
  )
}

/** 판 — 로고 줄 · 주 메뉴 · 아래 자리. fill이면 서랍 폭을 채운다(늘 펼침) */
function Panel({ fill = false }: { fill?: boolean }) {
  const copy = useCopy()
  const { props, isRail: rail, now } = useSideNav("SideNav")
  const isRail = rail && !fill
  const baseId = useId()
  return (
    <div
      className="kui-side-panel"
      data-rail={isRail ? "" : undefined}
      data-fill={fill ? "" : undefined}
    >
      {props.brand && <div className="kui-side-brand">{props.brand}</div>}
      <nav
        aria-label={props.label ?? copy.nav.main}
        className="kui-side-scroll"
      >
        {props.items.map((g, gi) => (
          <div key={gi} className="kui-side-group">
            {g.title && (
              <p
                id={`${baseId}-${gi}`}
                className={isRail ? "kui-sr-only" : "kui-side-group-title"}
              >
                {g.title}
              </p>
            )}
            <ul
              className="kui-side-list"
              aria-labelledby={g.title ? `${baseId}-${gi}` : undefined}
            >
              {g.items.map((it) => (
                <li key={it.href + it.label}>
                  {it.children?.length ? (
                    <Branch item={it} now={now} isRail={isRail} />
                  ) : (
                    <ItemLink
                      href={it.href}
                      label={it.label}
                      icon={it.icon}
                      current={it.href === now ? "page" : undefined}
                      isRail={isRail}
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {props.footer && <div className="kui-side-foot">{props.footer}</div>}
    </div>
  )
}

function Aside(rest: DomProps) {
  const { props, isRail, panelId } = useSideNav("SideNav")
  return (
    <aside
      {...domProps(rest)}
      id={panelId}
      data-slot="side-nav"
      data-rail={isRail ? "" : undefined}
      data-wide-from={props.wideFrom ?? 768}
      className="kui-side-nav"
    >
      <Panel />
    </aside>
  )
}

function SideNavRoot(props: Partial<SideNavProps>) {
  const ctx = useContext(SideNavContext)
  const own = domProps(props)
  if (ctx && !props.items) return <Aside {...own} />
  return (
    <Root {...(props as SideNavProps)}>
      <Aside {...own} />
    </Root>
  )
}

/** 좁은 폭의 메뉴 단추 — 왼쪽 서랍 288에 늘 펼친 판. 링크를 누르면 닫힌다 */
function Trigger(rest: DomProps) {
  const copy = useCopy()
  const { props } = useSideNav("SideNav.Trigger")
  return (
    <span
      {...domProps(rest)}
      data-slot="side-nav-trigger"
      data-wide-from={props.wideFrom ?? 768}
      className="kui-side-trigger"
    >
      <Drawer
        placement="left"
        size="menu"
        title={copy.nav.dialog}
        closeLabel={copy.nav.close}
        trigger={
          <IconButton
            variant="ghost"
            tooltip={false}
            label={copy.nav.open}
            icon={<MenuIcon size={20} />}
          />
        }
      >
        <Panel fill />
      </Drawer>
    </span>
  )
}

/** 상단바 접기 · 펼치기 단추 — 넓은 폭에서만 */
function RailToggle(rest: DomProps) {
  const copy = useCopy()
  const { props, isRail, setRail, panelId } = useSideNav("SideNav.RailToggle")
  return (
    <span
      data-slot="side-nav-rail-toggle"
      data-wide-from={props.wideFrom ?? 768}
      className="kui-side-rail-toggle"
    >
      <IconButton
        {...domProps(rest)}
        variant="ghost"
        label={isRail ? copy.nav.expand : copy.nav.collapse}
        icon={
          isRail ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />
        }
        aria-expanded={!isRail}
        aria-controls={panelId}
        onPress={() => setRail(!isRail)}
      />
    </span>
  )
}

export const SideNav = Object.assign(SideNavRoot, {
  Root,
  Trigger,
  RailToggle,
})
