// 123 아래 내비게이션 바(셸) — 휴대폰 화면 아래에 붙는 내비게이션 바. 아이콘 + 이름 · 지금 위치 · 항목 셋에서 다섯
// 서버 컴포넌트에서도 앱의 아이콘(컴포넌트)을 받게 이 파일은 아이콘을 그려(24 · aria-hidden) 클라이언트 쪽(bottom-nav-bar.tsx)에 그림으로 넘긴다
//   (함수는 서버 → 클라이언트 경계를 넘지 못함 — 69 StatusBadge icon과 같은 IconType)
// 주소가 바뀌는 막대라 nav 랜드마크 + 링크 + aria-current="page"(tablist 아님 — tablist는 같은 페이지 안 tabpanel 전환)
// 셸 템플릿 SiteFrame의 bottomNav 칸으로 쓴다 — 넓은 너비(navWideFrom부터)는 숨고 위 가로 메뉴가 대신한다(린트 no-page-skeleton이 단독 사용을 막음)
// 근거: Material 3 Navigation bar(목적지 3–5 · 아이콘 + 이름 · 지금 항목 필 64×32) · Apple HIG Tab bars(이동용 · 늘 보임 · 고른 상태 분명) ·
//       MDN aria-current · WebAIM 「tabs는 같은 페이지 안 내용 전환」 · 명세 60의 123
import { domProps, type DomProps } from "../core/dom-props.ts"
import type { IconType } from "../status/StatusBadge.tsx"
import { BottomNavBar } from "./bottom-nav-bar.tsx"
import { bottomNavCountError } from "./bottom-nav-items.ts"

export type BottomNavItem = {
  /** 갈 주소 — 앱 링크(AppLink) */
  href: string
  /** 아이콘 아래 이름(짧게 — 한 낱말) */
  label: string
  /** 아이콘 컴포넌트 — 24 · aria-hidden으로 그린다 */
  icon: IconType
  /** 아이콘 위 겹친 수(70 CountBadge) — 0이면 없음. 읽는 이름은 「장바구니 3개」 */
  count?: number
}

export type BottomNavProps = DomProps & {
  /** nav 이름(「주요 메뉴」) */
  label: string
  /** 항목 셋에서 다섯 — 밖이면 개발 때 던진다(둘 이하는 탭 · 여섯 이상은 드로어 메뉴) */
  items: readonly BottomNavItem[]
  /** 지금 주소 — 안 주면 지금 주소로 고른다(80 NavLinks · 81 SideNav의 current와 같음) */
  current?: string | null
}

/** 아래 내비게이션 바 — SiteFrame bottomNav 칸이 그린다 */
export function BottomNav({ label, items, current, ...rest }: BottomNavProps) {
  if (process.env.NODE_ENV !== "production") {
    const e = bottomNavCountError(items.length)
    if (e) throw new Error(e)
  }
  return (
    <BottomNavBar
      {...domProps(rest, "bottom-nav")}
      label={label}
      current={current}
      items={items.map(({ icon: Icon, ...it }) => ({
        ...it,
        icon: <Icon size={24} aria-hidden="true" />,
      }))}
    />
  )
}
