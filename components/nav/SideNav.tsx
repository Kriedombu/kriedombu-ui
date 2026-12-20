"use client"

// 81 사이드 내비게이션 — 뼈대(명세 60의 81 · 05 60-4 · 60-5 · 60·70-2 · 3 · 9). 대런 어드민 그대로라 크기가 토큰이 아닌 고정 값이다
// - 펼침 256 · 접힘 56(패널 안 좌우 8 + 메뉴 항목 40×40 정사각형 + 8). 너비 전환 200ms는 바깥 aside만 움직이고 패널은 고정 너비(글이 세로로 서지 않음). 동작 줄이기면 전환 없음
// - 접히면 이름은 숨은 글, 툴팁은 기다림 0(앞 툴팁은 바로 치움 · Esc와 포커스 이탈에 닫힘 · 터치에는 안 뜸 · aria-describedby로 잇지 않음)
// - 펼친 Branch는 지금 위치를 품으면 늘 열림(버튼은 aria-disabled)
// - 접힌 Branch는 옆에 뜨는 하위 패널(WAI-ARIA APG 디스클로저 내비게이션 패턴): 버튼(aria-expanded · aria-controls)에 올리거나
//   키보드 포커스가 가거나 누르면 사이드바 오른쪽 8에 하위 패널(그룹 이름 + 하위 링크). 패널은 버튼 바로 뒤 DOM(Tab 순서 그대로)이고 popover="manual"로
//   맨 위 레이어에 그린다(사이드바의 overflow에 잘리지 않음). 마우스가 아이콘에서 패널로 옮겨 가는 길에 다른 아이콘을 지나도 바뀌지 않게 —
//   패널이 열린 동안 다른 그룹은 SWITCH_MS 머물러야 바뀌고, 아이콘 · 패널을 떠나면 CLOSE_MS 뒤에 닫힌다(지연 — hover intent).
//   Enter · Space · → · ↓는 열고 첫 링크로, ↑는 끝 링크로, 패널 안 ↑ ↓ Home End는 링크 사이, Esc · ←는 닫고 버튼으로. 패널 밖을 누르거나
//   포커스가 그룹 밖으로 나가면 닫힘. 하위 링크를 누르면 접힌 채 이동하고 패널은 닫힌다(포커스는 버튼으로)
// - 로고 행 = 헤더 · 상단 바와 같은 식 --c-h + --gut + --k(촘촘 60) · 로고 그림(logo)은 펼침 · 접힘 모두, 이름(brand)은 접히면 숨은 글. 아래 슬롯의 사람(88 Person)은 접히면 얼굴만(이름 · 역할은 숨은 글)
// - 셸을 감싼 컨테이너(Shell)가 wideFrom 아래면 사이드바 대신 메뉴 버튼(SideNav.Trigger) + 왼쪽 드로어 288. 상단 바 접기 버튼은 SideNav.RailToggle
// - 사이드바 · 버튼 · 접기 버튼이 한 상태를 보게 SideNav.Root가 감싼다(Root 없이 쓰면 SideNav가 스스로 Root가 된다 — [만든 쪽])
// 원본: 어드민 shell/side-panel.tsx:71-341 · shell.tsx:32-68 · topbar.tsx:21-44 · mobile-menu.tsx:12-42 · rail.ts · user-menu.tsx:25-74,
//       데모 데모.jsx:79 · 179 · 복원-B.jsx:134-171 · 251 · 컴포넌트.css:118-119 · 311-321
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
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { IconButton } from "../button/IconButton.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Drawer } from "../overlay/Drawer.tsx"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { useCurrent } from "./current.ts"

export type SideNavLink = {
  href: string
  label: string
  /** 이름 아래 보조 글(Atlassian side-nav-items description) — 예 「관리자만」. 접힌 사이드바에서는 숨은 글(설명으로 읽힘) */
  description?: string
  /** 흐리게 · 이동하지 않음 — 포커스는 받고 「사용할 수 없음」으로 읽힌다(aria-disabled · APG 「비활성 항목은 포커스를 받아야 찾는다」).
   *  이유를 description에 적는다(Carbon disabled states · Smashing 「Explain why a feature is disabled」). 사용자가 바꿀 수 없는 권한이면 항목을 빼는 편이 낫다(Carbon) */
  isDisabled?: boolean
}
export type SideNavItem = SideNavLink & {
  /** 그림 20 */
  icon: ReactNode
  /** 있으면 펼치는 그룹(Branch) — 그룹 버튼에는 description · isDisabled를 그리지 않는다(하위 항목에 준다) */
  children?: readonly SideNavLink[]
}
export type SideNavGroup = { title?: string; items: readonly SideNavItem[] }

export type SideNavProps = DomProps & {
  /** 메뉴 그룹 목록 — 그룹마다 제목(있으면 묶음 이름)과 항목, 항목에 children이 있으면 펼치는 그룹 */
  items: readonly SideNavGroup[]
  /** 56으로 접힘 — 앱이 쿠키에 적어 첫 렌더부터 맞춘다 */
  isRail?: boolean
  defaultIsRail?: boolean
  onRailChange?: (isRail: boolean) => void
  /** 지금 주소 — 안 주면 지금 주소로 고른다(가장 구체적인 하나) */
  current?: string | null
  /** 셸을 감싼 컨테이너가 이 너비 아래면 메뉴 버튼 + 드로어 */
  wideFrom?: 768 | 1024
  /** 로고 행의 이름 — 접히면 숨은 글 */
  brand?: ReactNode
  /** 로고 행의 그림(장식) — 펼침 · 접힘 모두 보임 */
  logo?: ReactNode
  /** 아래 슬롯(사용자 메뉴) */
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
  /** 열린 접힘 하위 패널(그룹 키) — 한 번에 하나 */
  fly: string | null
  openFly: (key: string) => void
  closeFly: (key: string) => void
}
const SideNavContext = createContext<Ctx | null>(null)

const hrefsOf = (groups: readonly SideNavGroup[]) =>
  groups.flatMap((g) =>
    g.items.flatMap((i) => [i.href, ...(i.children ?? []).map((c) => c.href)])
  )

export type SideNavRootProps = SideNavProps & { children: ReactNode }

/** 루트 — 사이드바 · 메뉴 버튼 · 접기 버튼이 한 상태를 나눈다. SideNav.Root와 같다(서버 컴포넌트에서는 이 이름으로) */
export function SideNavRoot({ children, ...props }: SideNavRootProps) {
  const { isRail, defaultIsRail = false, onRailChange, current, items } = props
  const [own, setOwn] = useState(defaultIsRail)
  // 열린 하위 패널과 연 때의 지금 위치 — 지금 위치가 바뀌면(이동) 닫힌 것으로 본다
  const [fly, setFly] = useState<{ key: string; at: string | null } | null>(
    null
  )
  const panelId = useId()
  const now = useCurrent(hrefsOf(items), current)
  const rail = isRail ?? own
  const openFly = (key: string) => setFly({ key, at: now })
  const closeFly = (key: string) => setFly((f) => (f?.key === key ? null : f))
  const value: Ctx = {
    props,
    isRail: rail,
    setRail: (v) => {
      setFly(null)
      if (isRail === undefined) setOwn(v)
      onRailChange?.(v)
    },
    now,
    panelId,
    fly: rail && fly && fly.at === now ? fly.key : null,
    openFly,
    closeFly,
  }
  return (
    <SideNavContext.Provider value={value}>{children}</SideNavContext.Provider>
  )
}

/** 아래 슬롯(footer)이 놓인 패널이 접혔는가 — 사이드바 패널은 루트 상태, 드로어 패널은 늘 펼침. 셸 템플릿 AdminFrame의 사용자 메뉴가 접힌 사이드바에서만 툴팁을 단다 */
const FootRailContext = createContext(false)
/** 아래 슬롯 안에서 — 그 패널이 접혔는가(패널 밖이면 false). 패키지 안쪽 전용(진입점에서 내보내지 않음) */
export const useSideFootRail = () => useContext(FootRailContext)

/** Root 밖 — 운영에서는 빈 메뉴로 넘긴다(던지면 화면 전체가 오류 경계로 바뀜) */
const NO_ROOT: Ctx = {
  props: { items: [] },
  isRail: false,
  setRail: () => {},
  now: null,
  panelId: "",
  fly: null,
  openFly: () => {},
  closeFly: () => {},
}

function useSideNav(what: string) {
  const ctx = useContext(SideNavContext)
  if (ctx) return ctx
  if (process.env.NODE_ENV !== "production")
    throw new Error(
      `kriedombu-ui: ${what}는 SideNav.Root(SideNavRoot) 안에 둡니다`
    )
  return NO_ROOT
}

/** 한 항목 — 접히면 그림만 + 숨은 이름 + 기다림 0 툴팁 */
function ItemLink({
  href,
  label,
  description,
  isDisabled = false,
  icon,
  current,
  isRail,
}: SideNavLink & {
  icon?: ReactNode
  current?: "page" | "true"
  isRail: boolean
}) {
  const descId = useId()
  const body = (
    <>
      {icon && (
        <span className="kui-side-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {description && !isRail ? (
        <span className="kui-side-text">
          <span className="kui-side-label">{label}</span>
          {/* 보조 글은 이름에 넣지 않고 설명으로만(aria-describedby는 숨은 요소도 읽는다) — 이름 = 메뉴 이름 */}
          <span id={descId} className="kui-side-desc" aria-hidden="true">
            {description}
          </span>
        </span>
      ) : (
        <span className={isRail ? "kui-sr-only" : "kui-side-label"}>
          {label}
        </span>
      )}
      {description && isRail && (
        <span id={descId} hidden>
          {description}
        </span>
      )}
    </>
  )
  const describedBy = description ? descId : undefined
  // 비활성 — 이동하지 않는 링크 역할(href 없음). 포커스는 받는다(APG) · 누르기 · Enter는 아무것도 하지 않음
  const link = isDisabled ? (
    <span
      role="link"
      aria-disabled="true"
      aria-describedby={describedBy}
      tabIndex={0}
      className="kui-side-item"
      data-disabled=""
    >
      {body}
    </span>
  ) : (
    <AppLink
      href={href}
      aria-current={current}
      aria-describedby={describedBy}
      className="kui-side-item"
      prefetch={false}
    >
      {body}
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

/** 접힘 하위 패널의 머무름(ms) — 패널이 열린 동안 다른 그룹 아이콘에 이만큼 머물러야 바뀐다(아이콘 → 패널 길에 지나는 아이콘) */
const SWITCH_MS = 200
/** 아이콘 · 패널을 떠난 뒤 닫히기까지(ms) — 아이콘과 패널 사이 8을 건너는 동안 닫히지 않게 */
const CLOSE_MS = 300

/** 패널 안 링크 */
const linksIn = (el: HTMLElement | null) => [
  ...(el?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? []),
]

/** 접힌 Branch — 그룹 아이콘 버튼 + 옆에 뜨는 하위 패널 */
function RailBranch({ item, now }: { item: SideNavItem; now: string | null }) {
  const { fly, openFly, closeFly } = useSideNav("SideNav")
  const key = item.href + item.label
  const kids = item.children ?? []
  const inside = kids.some((c) => c.href === now)
  const isOpen = fly === key
  const flyId = useId()
  const headId = useId()
  const box = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  // 클릭으로 연 패널은 떠나도 열린 채(다시 누르거나 밖을 누르면 닫힘)
  const pinned = useRef(false)
  // 마우스가 아이콘이나 패널 위에 있음
  const over = useRef(false)
  // 패널에서 버튼으로 포커스를 돌려줄 때는 포커스로 다시 열지 않는다
  const quiet = useRef(false)
  // 연 뒤 포커스를 옮길 링크(첫 · 끝)
  const focusTo = useRef<"first" | "last" | null>(null)

  const stop = () => clearTimeout(timer.current)
  const show = () => {
    stop()
    openFly(key)
  }
  const hide = () => {
    stop()
    pinned.current = false
    closeFly(key)
  }
  const later = (fn: () => void, ms: number) => {
    stop()
    timer.current = setTimeout(fn, ms)
  }
  const inBox = (el: EventTarget | null) =>
    el instanceof Node && Boolean(box.current?.contains(el))
  const backToButton = () => {
    quiet.current = true
    btn.current?.focus()
    quiet.current = false
  }

  // 패널을 맨 위 레이어에 보이고 위치를 잡는다 — 사이드바 오른쪽 8 · 버튼 위 4, 화면 아래를 넘지 않게
  useLayoutEffect(() => {
    const el = panel.current
    if (!el || typeof el.showPopover !== "function") return
    const shown = el.matches(":popover-open")
    if (!isOpen) {
      if (shown) el.hidePopover()
      return
    }
    if (!shown) el.showPopover()
    const place = () => {
      const b = btn.current?.getBoundingClientRect()
      const side = btn.current
        ?.closest(".kui-side-nav")
        ?.getBoundingClientRect()
      if (!b || !side) return
      const h = el.offsetHeight
      const top = Math.max(
        8,
        Math.min(b.top - 4, document.documentElement.clientHeight - h - 8)
      )
      el.style.left = `${side.right + 8}px`
      el.style.top = `${top}px`
    }
    place()
    if (focusTo.current) {
      const all = linksIn(el)
      ;(focusTo.current === "first" ? all[0] : all[all.length - 1])?.focus()
      focusTo.current = null
    }
    window.addEventListener("scroll", place, true)
    window.addEventListener("resize", place)
    return () => {
      window.removeEventListener("scroll", place, true)
      window.removeEventListener("resize", place)
    }
  }, [isOpen])

  // 패널 밖을 누르면 닫힘
  useEffect(() => {
    if (!isOpen) return
    const down = (e: globalThis.PointerEvent) => {
      const t = e.target
      if (t instanceof Node && box.current?.contains(t)) return
      clearTimeout(timer.current)
      pinned.current = false
      closeFly(key)
    }
    document.addEventListener("pointerdown", down, true)
    return () => document.removeEventListener("pointerdown", down, true)
  }, [isOpen, key, closeFly])

  const enter = (e: PointerEvent) => {
    if (e.pointerType === "touch") return
    over.current = true
    // 다른 그룹의 패널이 열려 있으면 머물러야 바뀐다 — 아이콘에서 그 패널로 가는 길에 지나는 아이콘
    if (fly !== null && fly !== key) later(show, SWITCH_MS)
    else show()
  }
  const leave = (e: PointerEvent) => {
    if (e.pointerType === "touch") return
    over.current = false
    if (!isOpen || pinned.current || inBox(document.activeElement))
      return stop()
    later(hide, CLOSE_MS)
  }
  const openWith = (to: "first" | "last") => {
    if (isOpen) {
      const all = linksIn(panel.current)
      ;(to === "first" ? all[0] : all[all.length - 1])?.focus()
      return
    }
    focusTo.current = to
    show()
  }
  const onButtonKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault()
      openWith("first")
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      openWith("last")
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault()
      hide()
    }
  }
  const onPanelKey = (e: KeyboardEvent) => {
    const all = linksIn(panel.current)
    const at = all.indexOf(document.activeElement as HTMLAnchorElement)
    const go = (i: number) => {
      e.preventDefault()
      all[(i + all.length) % all.length]?.focus()
    }
    if (e.key === "ArrowDown") go(at + 1)
    else if (e.key === "ArrowUp") go(at < 0 ? all.length - 1 : at - 1)
    else if (e.key === "Home") go(0)
    else if (e.key === "End") go(all.length - 1)
    else if (e.key === "Escape" || e.key === "ArrowLeft") {
      e.preventDefault()
      hide()
      backToButton()
    }
  }

  return (
    <div
      ref={box}
      className="kui-side-fly-box"
      onBlur={(e) => {
        // 포커스가 그룹(버튼 · 패널) 밖으로 나가면 닫힘 — 마우스가 위에 있거나 클릭으로 고정했으면 그대로
        if (!inBox(e.relatedTarget) && !over.current && !pinned.current) hide()
      }}
    >
      <button
        ref={btn}
        type="button"
        className="kui-side-item"
        data-slot="side-nav-fly-trigger"
        aria-expanded={isOpen}
        aria-controls={flyId}
        aria-current={inside ? "true" : undefined}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onFocus={(e) => {
          if (!quiet.current && e.currentTarget.matches(":focus-visible"))
            show()
        }}
        onKeyDown={onButtonKey}
        onClick={(e) => {
          // 키보드(Enter · Space — detail 0)는 열고 첫 링크로, 마우스 · 터치는 패널을 고정 · 풀기
          if (e.detail === 0) return openWith("first")
          if (isOpen && pinned.current) return hide()
          pinned.current = true
          show()
        }}
      >
        <span className="kui-side-icon" aria-hidden="true">
          {item.icon}
        </span>
        <span className="kui-sr-only">{item.label}</span>
      </button>
      <div
        ref={panel}
        id={flyId}
        popover="manual"
        role="group"
        aria-labelledby={headId}
        className="kui-side-fly"
        data-slot="side-nav-fly"
        onPointerEnter={enter}
        onPointerLeave={leave}
        onKeyDown={onPanelKey}
      >
        <p id={headId} className="kui-side-fly-head">
          {item.label}
        </p>
        <ul className="kui-side-fly-list">
          {kids.map((c) => (
            <li key={c.href + c.label}>
              <AppLink
                href={c.href}
                aria-current={c.href === now ? "page" : undefined}
                className="kui-side-fly-item"
                prefetch={false}
                onClick={() => {
                  // 접힌 채 이동 — 패널을 닫고 포커스는 버튼으로(사라지는 패널에 포커스를 두지 않음)
                  hide()
                  backToButton()
                }}
              >
                {c.label}
              </AppLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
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
  if (isRail) return <RailBranch item={item} now={now} />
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
        // 지금 위치를 품으면 늘 열려 있다(05 60·70-9) — 눌러도 닫히지 않음은 aria-current · 펼침으로 알린다.
        // aria-disabled는 NVDA가 「사용불가」로 읽어 지금 위치를 막힌 것으로 들려준다
        aria-current={inside ? "true" : undefined}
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
                {...c}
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

/** 패널 — 로고 행 · 주 메뉴 · 아래 슬롯. fill이면 드로어 너비를 채운다(늘 펼침) */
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
      {/* 로고 행도 nav 「주 메뉴」 안 — 랜드마크 밖에 글이 남지 않게(axe region). 두 번째 banner(header)는 만들지 않는다(APG Landmark Regions — banner 하나) */}
      <nav aria-label={props.label ?? copy.nav.main} className="kui-side-menu">
        {(props.brand || props.logo) && (
          <div className="kui-side-brand">
            {props.logo && (
              <span className="kui-side-logo" aria-hidden="true">
                {props.logo}
              </span>
            )}
            {props.brand && (
              <span className={isRail ? "kui-sr-only" : "kui-side-brand-name"}>
                {props.brand}
              </span>
            )}
          </div>
        )}
        <div className="kui-side-scroll">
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
                        description={it.description}
                        isDisabled={it.isDisabled}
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
        </div>
      </nav>
      {props.footer && (
        <div className="kui-side-foot">
          <FootRailContext.Provider value={isRail}>
            {props.footer}
          </FootRailContext.Provider>
        </div>
      )}
    </div>
  )
}

function Aside(rest: DomProps) {
  const { props, isRail, panelId } = useSideNav("SideNav")
  // 루트는 div — 안의 nav 「주 메뉴」가 랜드마크. aside(complementary)로 감싸면 이름 없는 보조 영역 안에 주 메뉴가 들어간다
  return (
    <div
      {...domProps(rest, "side-nav")}
      id={panelId}
      data-rail={isRail ? "" : undefined}
      data-wide-from={props.wideFrom ?? 768}
      className="kui-side-nav"
    >
      <Panel />
    </div>
  )
}

function SideNavBase(props: Partial<SideNavProps>) {
  const ctx = useContext(SideNavContext)
  const own = domProps(props)
  if (ctx && !props.items) return <Aside {...own} />
  return (
    <SideNavRoot {...(props as SideNavProps)}>
      <Aside {...own} />
    </SideNavRoot>
  )
}

/** 좁은 너비의 메뉴 버튼 — 왼쪽 드로어 288에 늘 펼친 패널. 링크를 누르면 닫힌다. SideNav.Trigger와 같다 */
export function SideNavTrigger(rest: DomProps) {
  const copy = useCopy()
  const { props } = useSideNav("SideNav.Trigger(SideNavTrigger)")
  return (
    <span
      {...domProps(rest, "side-nav-trigger")}
      data-wide-from={props.wideFrom ?? 768}
      className="kui-side-trigger"
    >
      <Drawer
        // 패널이 드로어 가장자리까지 — 드로어 몸통 여백 없이 사이드바와 같은 모양(원본 어드민 mobile-menu p-0)
        data-fill=""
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

/** 상단 바 접기 · 펼치기 버튼 — 넓은 너비에서만. SideNav.RailToggle과 같다 */
export function SideNavRailToggle(rest: DomProps) {
  const copy = useCopy()
  const { props, isRail, setRail, panelId } = useSideNav(
    "SideNav.RailToggle(SideNavRailToggle)"
  )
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

// 점 붙은 이름(SideNav.Root)은 클라이언트 컴포넌트 안에서만 — "use client" 파일의 내보낸 값은 서버에서 참조 하나라
// 속성(.Root)이 없다. 서버 컴포넌트는 이름 내보내기(SideNavRoot · SideNavTrigger · SideNavRailToggle)로 import한다(check:exports)
export const SideNav = Object.assign(SideNavBase, {
  Root: SideNavRoot,
  Trigger: SideNavTrigger,
  RailToggle: SideNavRailToggle,
})
