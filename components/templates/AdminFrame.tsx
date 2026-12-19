"use client"

// 템플릿 · 어드민 셸(사이드 내비게이션 + 상단 바) — 영역 nav(brand · 메뉴 · user) → bar(메뉴 버튼 · 접기 버튼 · crumbs · 모드 메뉴) → main
// 81 SideNav · 76 Breadcrumb(bar) · 11 ThemeMenu를 한 페이지 레이아웃으로. 상단 바 높이는 헤더와 같은 식(--c-h + --gut + --k — 05 60·70-4) · 레이어 40(05 70-8)
// 사이드바는 Shell 컨테이너가 768 아래면 메뉴 버튼 + 드로어(05 60·70-2 · 3). 상단 바는 인쇄에서 빠진다(data-slot="top-bar" — 05 버튼 8)
// 앱은 테마 · radius(Scope)와 지금 위치 공급자(kriedombu-ui/next NextNavLocation)로 감싸고, 마지막 빵 조각은 화면이 SetCrumb으로 바꾼다
// 근거: Atlassian navigation-system(SideNav → TopNav → Main — 순서가 Tab · 화면 읽기 순서) · Primer PageLayout Pane · 70 템플릿 공통
// 아래 영역 사용자 메뉴는 데이터(user.items — 웹 SiteFrame account와 같은 형 · Polaris TopBar.UserMenu) · 접힘은 SideNav와 같은 이름의
// 플랫 셋(defaultIsRail · isRail · onRailChange — Carbon · Atlassian · ProLayout) · 지금 위치는 current 통과(안 주면 NavLocation 자동).
// 접힘 저장(쿠키)은 앱 담당 — 서버 레이아웃이 읽어 defaultIsRail로, onRailChange에서 적는다(Atlassian 「persisted state … onCollapse」 · 명세 81)
import { useEffect, useRef, type ReactNode, type RefObject } from "react"

import { Button } from "../button/Button.tsx"
import { ThemeMenu } from "../button/ThemeMenu.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { usePageVar } from "../layout/page-vars.ts"
import { Breadcrumb, type Crumb } from "../nav/Breadcrumb.tsx"
import {
  SideNav,
  SideNavRailToggle,
  SideNavRoot,
  SideNavTrigger,
  useSideFootRail,
  type SideNavGroup,
} from "../nav/SideNav.tsx"
import { Shell } from "../nav/TopNav.tsx"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { Person } from "../text/Avatar.tsx"
import type { UserMenuGroup } from "./types.ts"
import { SkipLink } from "./skip-link.tsx"
import { UserMenu } from "./user-menu.tsx"

/** 아래 영역의 사람(웹 SiteFrameAccount와 같은 형태). items가 있으면 사람 행이 사용자 메뉴 버튼이 된다 */
export type AdminFrameUser = {
  name: string
  /** 이름 아래 보조 글(이메일 · 역할) — 접근 가능한 이름에도 */
  description?: string
  /** 얼굴 그림 주소 — 없으면 이니셜 */
  avatar?: string
  /** 사용자 메뉴 항목 그룹(그룹 사이 구분선) — 링크(href · 「내 계정」)와 press(onPress · 「로그아웃」). 없으면 사람만(눌리지 않음) */
  items?: readonly UserMenuGroup[]
}

export type AdminFrameProps = DomProps & {
  /** 로고 행 — 이름(접히면 숨은 글) · 그림(장식) */
  brand: DomProps & { name: string; logo?: ReactNode }
  /** 사이드 내비게이션 그룹 */
  nav: readonly SideNavGroup[]
  /** 아래 영역의 사람 — 이름 · 보조 · 얼굴 · 사용자 메뉴 항목 */
  user?: AdminFrameUser
  /** 상단 바의 지금 위치 — 마지막은 href 없이 */
  crumbs: readonly Crumb[]
  /** 사이드바 56으로 접힘(제어) — SideNav isRail */
  isRail?: boolean
  /** 첫 접힘(비제어) — 앱이 서버에서 쿠키를 읽어 전달하면 첫 렌더부터 그 너비(깜박임 없음) */
  defaultIsRail?: boolean
  /** 접기 · 펼치기를 바꿀 때 — 앱이 쿠키에 적는다(패키지는 저장하지 않음) */
  onRailChange?: (isRail: boolean) => void
  /** 사이드 내비게이션의 지금 위치(href) — 안 주면 NavLocation 주소로 가장 구체적인 링크 하나 · null이면 없음 */
  current?: string | null
  /** 본문(템플릿 — ListPage · DetailPage …) */
  children: ReactNode
}

function TopBar({ crumbs }: { crumbs: readonly Crumb[] }) {
  const ref = useRef<HTMLElement>(null)
  usePageVar("--kui-header-h", ref)
  return (
    <header ref={ref} data-slot="top-bar" className="kui-admin-bar">
      <SideNavTrigger />
      <SideNavRailToggle />
      <div className="kui-admin-crumbs">
        <Breadcrumb placement="bar" items={crumbs} />
      </div>
      <ThemeMenu />
    </header>
  )
}

/** 아래 영역의 사람 — items가 있으면 사용자 메뉴 버튼(Person sm · 접근 가능한 이름 「사용자 메뉴: 이름 보조」 — WCAG 2.5.3 · 메뉴는 버튼 위로).
 *  접힌 사이드바(56)에서는 얼굴만 보이고 올리면 이름 툴팁(기다림 0 — 사이드바 항목과 같은 툴팁).
 *  이름은 aria-label이 아니라 버튼 안 숨긴 글(보이는 사람 줄은 aria-hidden) — aria-label이면 axe label-content-name-mismatch가 보이는 글을
 *  「이름보조」(인라인 칸 사이 공백 없이)로 세어 이름에 담기지 않는다고 본다. 읽히는 이름은 같다 */
function AdminUser({ user }: { user: AdminFrameUser }) {
  const copy = useCopy()
  const isRail = useSideFootRail()
  const { name, description, avatar, items } = user
  if (!items?.length)
    return <Person name={name} description={description} src={avatar} />
  const button = (
    <Button
      variant="ghost"
      fullWidth
      // 행 버튼 — 시작 정렬(가운데 아님 · check:row-buttons). 안 여백은 아래 슬롯이 0으로(얼굴 = 메뉴 항목 상자 왼쪽 끝)
      data-row=""
      data-slot="admin-user"
    >
      <span className="kui-sr-only">
        {copy.userMenuFor([name, description].filter(Boolean).join(" "))}
      </span>
      <Person
        size="sm"
        name={name}
        description={description}
        src={avatar}
        aria-hidden="true"
      />
    </Button>
  )
  return (
    <UserMenu
      items={items}
      placement="top start"
      trigger={
        isRail ? (
          <Tooltip
            content={name}
            delay={0}
            describes={false}
            placement="end"
            offset={8}
          >
            {button}
          </Tooltip>
        ) : (
          button
        )
      }
    />
  )
}

/** 사이드바에 내린 만큼(--_scrolled)을 적는다 — 템플릿 위 밴드(--kui-top-h)가 보이는 동안 사이드바를 그만큼 줄이는 데 쓴다(templates.css).
 *  화면 높이를 넘는 밴드는 없으니 화면 높이에서 멈춘다(더 내려도 다시 적지 않음) */
function useScrolled(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let last = -1
    const write = () => {
      const v = Math.round(
        Math.min(Math.max(window.scrollY, 0), window.innerHeight)
      )
      if (v === last) return
      last = v
      el.style.setProperty("--_scrolled", `${v}px`)
    }
    write()
    window.addEventListener("scroll", write, { passive: true })
    window.addEventListener("resize", write)
    return () => {
      window.removeEventListener("scroll", write)
      window.removeEventListener("resize", write)
      el.style.removeProperty("--_scrolled")
    }
  }, [ref])
}

/** 어드민 셸 템플릿 */
export function AdminFrame({
  brand,
  nav,
  user,
  crumbs,
  isRail,
  defaultIsRail,
  onRailChange,
  current,
  children,
  ...rest
}: AdminFrameProps) {
  const { name, logo, ...brandRest } = brand
  const sideRef = useRef<HTMLDivElement>(null)
  useScrolled(sideRef)
  return (
    <Shell {...domProps(rest)}>
      <SkipLink />
      <SideNavRoot
        items={nav}
        isRail={isRail}
        defaultIsRail={defaultIsRail}
        onRailChange={onRailChange}
        current={current}
        logo={logo}
        brand={
          <span
            {...domProps(brandRest, "admin-brand")}
            className="kui-admin-brand"
          >
            {name}
          </span>
        }
        footer={user ? <AdminUser user={user} /> : undefined}
      >
        <div className="kui-admin-frame">
          <div ref={sideRef} className="kui-admin-side">
            <SideNav />
          </div>
          <div className="kui-admin-body">
            <TopBar crumbs={crumbs} />
            <main id="main" tabIndex={-1} className="kui-admin-main">
              {children}
            </main>
          </div>
        </div>
      </SideNavRoot>
    </Shell>
  )
}
