// 템플릿(템플릿) 공통 형 — 영역 이름 · 너비 · 액션은 닫힌 열거형과 데이터로만 받는다(보고서 「템플릿은 영역 이름을 닫고, 크기는 열거형만 받습니다」)
// 액션 슬롯은 버튼 데이터만 받는다(Polaris s-page primary-action — 「primary 버튼 하나」). JSX 요소는 형이 모두 JSX.Element라 받는 컴포넌트를
// 형으로 가를 수 없어, 요소 대신 데이터(판별 유니언)를 받고 템플릿이 kui Button · ButtonLink · PrintButton을 그린다 — 잘못된 조합은 tsc 오류
import type { ReactNode } from "react"

import type { DomProps } from "../core/dom-props.ts"
import type { MenuSection } from "../overlay/Menu.tsx"
import type { IconType, StatusTone } from "../status/StatusBadge.tsx"
import type { PageHeadSize } from "../text/PageHead.tsx"

/** 페이지 너비 — page 1200 · wide 880 · full 없음(Container 크기 · 좌우 --gut 안) */
export type PageWidth = "page" | "wide" | "full"

/** 문서 템플릿(DocumentPage) 앱 바 맨 앞 「뒤로」 */
export type PageBack = { href: string; label?: string }

/** 내용 페이지 헤더의 상위 화면 링크 — 제목 위 자기 줄(규칙 4.7 「뒤로 자리」). label은 상위 화면 이름(「주문 목록」) */
export type PageParentLink = { href: string; label: string }

/** 화면 헤더(h1 줄) — 글은 데이터로만. 보이는 헤더가 없는 상태(불러오는 중 · 오류)는 isHidden(스크린 리더만 읽는 h1) */
/** 화면 헤더 데이터 — id · data-* · aria-*는 헤더 루트(83 PageHead page-head · 숨은 제목이면 그 h1)에 그대로 붙는다(액션 · Toaster와 같은 DomProps) */
export type PageHeader = DomProps & {
  title: string
  /** 화면에 보이지 않는 제목 — 헤더 행을 그리지 않고 숨은 h1 하나 */
  isHidden?: boolean
  /** 설명 한 줄 */
  description?: string
  /** 제목 크기 — 기본 page(밀도의 제목 크기). display는 디스플레이 스케일(큰 제목 — 목록 가운데 제목 · 큰 섹션 제목) */
  size?: PageHeadSize
  /** 번호 · 날짜 · 건수 · 이메일(숫자 너비 고정). 긴 글은 템플릿이 영역 안에서 끊는다 — 자르지 않음(규칙 26) */
  meta?: string
  /** 제목 옆 상태 표시 — icon은 뜻 있는 아이콘(편지 · 상자)으로 바꿈(69 StatusBadge icon 그대로). 없으면 tone 기본 */
  badge?: { tone: StatusTone; label: string; icon?: IconType }
  /** 상위 화면 링크 — 제목 위 자기 줄. 상단 바 브레드크럼이 있는 셸(AdminFrame)에서는 전달하지 않는다(상위 이동은 하나 — 렌더 검사) */
  parentLink?: PageParentLink
  /** @deprecated parentLink로 — 같은 위치(제목 위 자기 줄)에 그린다. v0.5에서 제거한다 */
  back?: PageBack
  /** 밴드 헤더 — 헤더 행(상위 링크 · 제목 · 상태 · 설명 · 액션)을 템플릿 맨 위 화면 너비 밴드(바탕 accent-soft)에 얹는다. 밴드 안 헤더는 본문과 같은 페이지 너비 ·
   *  같은 왼쪽 선이고 위아래는 템플릿 값 --sec(Primer Section 「닫힌 바탕 이름 + 닫힌 여백」). 색 · 여백은 고르지 않는다 */
  band?: boolean
}

/** 첫 화면 밴드의 액션 — 다른 화면으로(링크) · 이 자리에서 하는 일(press). 제출 · 인쇄 · 메뉴는 받지 않음 */
export type HeroAction = LinkAction | PressAction

/** 첫 화면 밴드의 그림 — 주소가 없으면(null) 줄무늬 자리 표시자. alt ""는 장식 */
export type PageHeroMedia = { src: string | null; alt: string }

/** 첫 화면 밴드(OverviewPage hero). 글 · 주소 · 그림 주소만 받고 밴드 · 글 영역 · 그림 영역 · 스택은 템플릿이 그린다(Primer Hero — 슬롯이 정해진 컴포지션).
 *  넓으면(밴드 760부터) 글 60 : 그림 40 · 그림은 끝 쪽 화면 끝까지 · 좁으면 그림을 글 아래 16:9로 화면 끝에서 끝까지.
 *  바탕 accent-soft · 위아래 64 · 최소 높이 없음 · 제목은 디스플레이 스케일(밴드 1024 아래 35/40 · 위 60/60) */
export type PageHero = DomProps & {
  /** 제목 위 짧은 분류 글(20자 안쪽 — Carbon eyebrow · Primer Hero.Label) — 템플릿이 h1 밖 위에 --kui-x 보조 텍스트 색 · 제목과 사이 4로 그린다. 글만 받음 */
  eyebrow?: string
  /** 페이지의 h1 — 줄을 나눠 보이려면 줄마다 하나(넓은 너비 · 좁은 너비 모두 그 자리에서 줄바꿈) */
  title: string | readonly string[]
  /** 제목 아래 설명 — 템플릿이 --kui-s 보조 텍스트 · 제목과 사이 24로 그린다(히어로만) */
  text?: string
  /** solid 버튼 하나(Primer Hero primaryAction) — 액션 바 맨 앞 */
  primaryAction?: HeroAction
  /** outline 버튼 하나(Primer Hero secondaryAction) — 주요 액션 뒤. 셋 이상은 받지 않음 */
  secondaryAction?: HeroAction
  /** 끝 쪽 그림 */
  media?: PageHeroMedia
}

type NoAction = {
  href?: never
  onPress?: never
  type?: never
  print?: never
  menu?: never
}
/** 글 앞 아이콘 — 컴포넌트를 받아 템플릿이 16 · aria-hidden으로 그린다(69 StatusBadge icon과 같은 형).
 *  어느 액션이든 받지만 한 줄에서 아이콘 있는 액션과 없는 액션을 섞지 않는다(Carbon Button 「each button … or no icons」 — 개발 경고 · 렌더 검사) */
type WithIcon = { icon?: IconType }
/** 다른 화면으로 — ButtonLink */
export type LinkAction = DomProps &
  Omit<NoAction, "href"> &
  WithIcon & { label: string; href: string }
/** 이 자리에서 하는 일 — Button. opener는 누른 버튼(「더보기」로 접혔으면 그 버튼) — 여는 확인 다이얼로그가 닫히면 포커스를 돌려줄 위치(62 Menu onAction과 같은 패턴) */
export type PressAction = DomProps &
  Omit<NoAction, "onPress"> &
  WithIcon & {
    label: string
    onPress: (opener: HTMLElement | null) => void
    isPending?: boolean
  }
/** 감싼 폼 제출 — Button type="submit"(주 슬롯만 — 「더보기」로 접지 않는다. 메뉴 항목은 폼 제출 버튼이 아님) */
export type SubmitAction = DomProps &
  Omit<NoAction, "type"> &
  WithIcon & {
    label: string
    type: "submit"
    isPending?: boolean
  }
/** 인쇄 — PrintButton 형태(보조 슬롯만). 인쇄 아이콘은 줄을 따른다(줄의 다른 액션이 아이콘을 받으면 아이콘 · 아무도 안 받으면 글만) — icon은 받지 않음 */
export type PrintAction = DomProps &
  Omit<NoAction, "print"> & { print: true; label?: string; icon?: never }
/** 이름 붙은 메뉴 버튼(역할 변경 · 상태 변경 — 보조 슬롯만) — 템플릿이 outline 버튼 + 글 + 꺾쇠(글 뒤)와 62 Menu를 그린다(
 *  Polaris actionGroups · Carbon menu button · APG Menu Button). 하나 고르는 그룹은 섹션의 selectionMode: "single" */
export type MenuAction = DomProps &
  Omit<NoAction, "menu"> &
  WithIcon & {
    label: string
    menu: readonly MenuSection[]
    /** 메뉴가 다 닫힌 뒤 — opener는 연 버튼(「더보기」로 접혔으면 그 버튼) */
    onAction: (id: string, opener: HTMLElement | null) => void
    isDisabled?: boolean
    isPending?: boolean
  }

/** 주요 액션의 press — isDisabled는 잠깐 못 씀(규칙 29). disabledReason이 있으면 이유를 액션 바 아래 보이는 글로 두고,
 *  버튼은 흐린 채 포커스를 받아 이유와 함께 읽힌다(aria-disabled · aria-describedby — 툴팁은 비활성 버튼에 뜨지 않음 · Atlassian · APG).
 *  권한 때문에 끝내 쓸 수 없으면 숨기는 것이 Carbon의 규칙 — 이유 글로 보일지는 앱이 정한다 */
export type PrimaryPressAction = PressAction & {
  isDisabled?: boolean
  disabledReason?: string
}
/** 주요 액션 — 버튼 하나(primary). 링크 · press · 제출 가운데 하나 */
export type PageAction = LinkAction | PrimaryPressAction | SubmitAction
/** 보조 액션 — outline 버튼(outline). 주요 액션 앞(왼쪽)에 적은 순서대로. tone "danger"는 위험 글(비활성화 · 삭제) ·
 *  isDisabled는 잠깐 못 씀(규칙 29). 넓은 너비는 둘까지 보이고 나머지는 템플릿이 「더보기」로 접으며, 부모 480 아래는 모두 「더보기」 하나로 */
export type SecondaryAction =
  | (LinkAction & { tone?: "danger"; isDisabled?: never })
  | (PressAction & { tone?: "danger"; isDisabled?: boolean })
  | (PrintAction & { tone?: never; isDisabled?: never })
  | (MenuAction & { tone?: never })

/** 계정 메뉴 한 항목(셸 템플릿의 계정 슬롯 · 웹 SiteFrame account와 어드민 AdminFrame user가 같은 형태 · Polaris TopBar.UserMenu actions) —
 *  다른 화면으로(링크 — 「내 계정」 · 「주문 내역」) · 이 자리에서 하는 일(press — 「로그아웃」). opener는 메뉴를 연 버튼 — 여는 확인 다이얼로그가 닫히면 포커스를 돌려줄 위치.
 *  글 색 · 형태는 고르지 않는다(로그아웃도 보통 글) */
export type UserMenuItem =
  | { label: string; href: string; onPress?: never }
  | {
      label: string
      onPress: (opener: HTMLElement | null) => void
      href?: never
    }

/** 계정 메뉴 그룹 — 그룹 사이에 구분선(「두 묶음 — 구분선」 · Polaris UserMenu actions의 섹션 배열) */
export type UserMenuGroup = readonly UserMenuItem[]

/** 헤더 · 액션을 받는 템플릿의 공통 속성 */
export type PageHeadSlots = {
  /** 화면 헤더(h1 줄) — 제목 · 설명 · 상태 · 상위 링크를 데이터로. 없으면 헤더 행이 없고, isHidden이면 숨은 h1만, band면 템플릿 맨 위 밴드에 */
  header?: PageHeader
  primaryAction?: PageAction
  secondaryActions?: readonly SecondaryAction[]
  /** 헤더 아래 얼럿 슬롯(Alert · ErrorSummary — 전체 너비) */
  notice?: ReactNode
  /** 불러오는 중 — 헤더 아래 본문 전체를 스켈레톤 그룹(71 SkeletonGroup — 읽는 글 하나 · 안은 읽지 않음)으로 감싼다. 본문 · 사이드 영역에는 Skeleton을 넣는다. header가 없으면 제목 스켈레톤이 본문 위에 선다 */
  loading?: DomProps & { label: string }
}
