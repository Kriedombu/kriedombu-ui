// 틀(템플릿) 공통 형 — 영역 이름 · 폭 · 행동은 닫힌 열거형과 자료로만 받는다(D10 ④ · 보고서 「템플릿은 영역 이름을 닫고, 크기는 열거형만 받습니다」)
// 행동 자리는 단추 자료만 받는다(Polaris s-page primary-action — 「primary 단추 하나」). JSX 요소는 형이 모두 JSX.Element라 받는 부품을
// 형으로 가를 수 없어, 요소 대신 자료(판별 유니언)를 받고 틀이 kui Button · ButtonLink · PrintButton을 그린다 — 잘못된 조합은 tsc 오류
import type { ReactNode } from "react"

import type { DomProps } from "../core/dom-props.ts"
import type { MenuSection } from "../overlay/Menu.tsx"
import type { IconType, StatusTone } from "../status/StatusBadge.tsx"
import type { PageHeadSize } from "../text/PageHead.tsx"

/** 페이지 폭 — page 1200 · wide 880 · full 없음(Container 크기 · 좌우 --gut 안) */
export type PageWidth = "page" | "wide" | "full"

/** 문서 틀(DocumentPage) 앱 바 맨 앞 「뒤로」 */
export type PageBack = { href: string; label?: string }

/** 내용 페이지 머리의 상위 화면 링크 — 제목 위 자기 줄(규칙 4.7 「뒤로 자리」 · 결정 147). label은 상위 화면 이름(「주문 목록」) */
export type PageParentLink = { href: string; label: string }

/** 화면 머리(h1 줄) — 글은 자료로만. 보이는 머리가 없는 상태(불러오는 중 · 오류)는 isHidden(읽는 프로그램만 읽는 h1) */
export type PageHeader = {
  title: string
  /** 화면에 보이지 않는 제목 — 머리 줄을 그리지 않고 숨은 h1 하나 */
  isHidden?: boolean
  /** 설명 한 줄 */
  description?: string
  /** 제목 크기 — 기본 page(밀도의 제목 크기). display는 표시 단계(큰 제목 — 목록 가운데 제목 · 큰 절 제목 · 결정 161 G5) */
  size?: PageHeadSize
  /** 번호 · 날짜 · 건수 · 이메일(숫자 폭 고정). 긴 글은 틀이 칸 안에서 끊는다 — 자르지 않음(결정 161 G3-7 · 규칙 26) */
  meta?: string
  /** 제목 옆 상태 표시 — icon은 뜻 있는 아이콘(편지 · 상자)으로 바꿈(69 StatusBadge icon 그대로 · 결정 161 G3-8). 없으면 tone 기본 */
  badge?: { tone: StatusTone; label: string; icon?: IconType }
  /** 상위 화면 링크 — 제목 위 자기 줄. 위 막대 브레드크럼이 있는 셸(AdminFrame)에서는 넘기지 않는다(상위 이동은 하나 — 렌더 검사) */
  parentLink?: PageParentLink
  /** @deprecated parentLink로 — 같은 자리(제목 위 자기 줄)에 그린다. v0.5에서 걷는다 */
  back?: PageBack
  /** 띠 머리 — 머리 줄(상위 링크 · 제목 · 상태 · 설명 · 행동)을 틀 맨 위 화면 폭 띠(바탕 accent-soft)에 얹는다. 띠 안 머리는 본문과 같은 쪽 폭 ·
   *  같은 왼쪽 선이고 위아래는 틀 값 --sec(결정 161 G4-1 · 5 · 7 — Primer Section 「닫힌 바탕 이름 + 닫힌 여백」). 색 · 여백은 고르지 않는다 */
  band?: boolean
}

/** 첫 화면 띠의 행동 — 다른 화면으로(링크) · 이 자리에서 하는 일(누름). 제출 · 인쇄 · 메뉴는 받지 않음 */
export type HeroAction = LinkAction | PressAction

/** 첫 화면 띠의 그림 — 주소가 없으면(null) 줄무늬 자리표시. alt ""는 장식 */
export type PageHeroMedia = { src: string | null; alt: string }

/** 첫 화면 띠(OverviewPage hero — 결정 161 G4). 글 · 주소 · 그림 주소만 받고 띠 · 글 칸 · 그림 칸 · 쌓기는 틀이 그린다(Primer Hero — 자리 정해진 조립).
 *  넓으면(띠 760부터) 글 60 : 그림 40 · 그림은 끝 쪽 화면 끝까지 · 좁으면 그림을 글 아래 16:9로 화면 끝에서 끝까지(G4-2 · 3 · 4 · 8).
 *  바탕 accent-soft · 위아래 64 · 최소 높이 없음(G4-5 · 6) · 제목은 표시 단계(띠 1024 아래 35/40 · 위 60/60 — G4-9 · G5) */
export type PageHero = DomProps & {
  /** 제목 위 짧은 분류 글(20자 안쪽 — Carbon eyebrow · Primer Hero.Label) — 틀이 h1 밖 위에 --kui-x 흐린 색 · 제목과 사이 4로 그린다(결정 162 G22). 글만 받음 */
  eyebrow?: string
  /** 쪽의 h1 — 줄을 나눠 보이려면 줄마다 하나(넓은 폭 · 좁은 폭 모두 그 자리에서 줄바꿈) */
  title: string | readonly string[]
  /** 제목 아래 설명 — 틀이 --kui-s 흐린 글 · 제목과 사이 24로 그린다(결정 162 G26 · 히어로만) */
  text?: string
  /** 채운 단추 하나(Primer Hero primaryAction) — 행동 줄 맨 앞 */
  primaryAction?: HeroAction
  /** 테두리 단추 하나(Primer Hero secondaryAction) — 주 행동 뒤. 셋 이상은 받지 않음 */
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
/** 글 앞 아이콘(결정 161 G3-1 · 2) — 컴포넌트를 받아 틀이 16 · aria-hidden으로 그린다(69 StatusBadge icon과 같은 형).
 *  어느 행동이든 받지만 한 줄에서 아이콘 있는 행동과 없는 행동을 섞지 않는다(Carbon Button 「each button … or no icons」 — 개발 경고 · 렌더 검사) */
type WithIcon = { icon?: IconType }
/** 다른 화면으로 — ButtonLink */
export type LinkAction = DomProps &
  Omit<NoAction, "href"> &
  WithIcon & { label: string; href: string }
/** 이 자리에서 하는 일 — Button. opener는 누른 단추(「더보기」로 접혔으면 그 단추) — 여는 확인 창이 닫히면 초점을 돌려줄 자리(62 Menu onAction과 같은 꼴) */
export type PressAction = DomProps &
  Omit<NoAction, "onPress"> &
  WithIcon & {
    label: string
    onPress: (opener: HTMLElement | null) => void
    isPending?: boolean
  }
/** 감싼 폼 제출 — Button type="submit"(주 자리만 — 「더보기」로 접지 않는다. 메뉴 항목은 폼 제출 단추가 아님) */
export type SubmitAction = DomProps &
  Omit<NoAction, "type"> &
  WithIcon & {
    label: string
    type: "submit"
    isPending?: boolean
  }
/** 인쇄 — PrintButton 꼴(보조 자리만). 인쇄 그림은 줄을 따른다(줄의 다른 행동이 아이콘을 받으면 그림 · 아무도 안 받으면 글만) — icon은 받지 않음 */
export type PrintAction = DomProps &
  Omit<NoAction, "print"> & { print: true; label?: string; icon?: never }
/** 이름 붙은 메뉴 단추(역할 변경 · 상태 변경 — 보조 자리만) — 틀이 테두리 단추 + 글 + 꺾쇠(글 뒤)와 62 Menu를 그린다(결정 161 G3-3 ·
 *  Polaris actionGroups · Carbon menu button · APG Menu Button). 하나 고르는 묶음은 섹션의 selectionMode: "single" */
export type MenuAction = DomProps &
  Omit<NoAction, "menu"> &
  WithIcon & {
    label: string
    menu: readonly MenuSection[]
    /** 메뉴가 다 닫힌 뒤 — opener는 연 단추(「더보기」로 접혔으면 그 단추) */
    onAction: (id: string, opener: HTMLElement | null) => void
    isDisabled?: boolean
    isPending?: boolean
  }

/** 주 행동 — 단추 하나(primary). 링크 · 누름 · 제출 가운데 하나 */
export type PageAction = LinkAction | PressAction | SubmitAction
/** 보조 행동 — 테두리 단추(outline). 주 행동 앞(왼쪽)에 적은 순서대로. tone "danger"는 위험 글(비활성화 · 삭제 — 결정 161 G3-4) ·
 *  isDisabled는 잠깐 못 씀(규칙 29). 넓은 폭은 둘까지 보이고 나머지는 틀이 「더보기」로 접으며, 부모 480 아래는 모두 「더보기」 하나로(결정 161 G3-5) */
export type SecondaryAction =
  | (LinkAction & { tone?: "danger"; isDisabled?: never })
  | (PressAction & { tone?: "danger"; isDisabled?: boolean })
  | (PrintAction & { tone?: never; isDisabled?: never })
  | (MenuAction & { tone?: never })

/** 계정 메뉴 한 항목(셸 틀의 계정 자리 — 결정 161 G1-4 · 웹 SiteFrame account와 어드민 AdminFrame user가 한 꼴 · Polaris TopBar.UserMenu actions) —
 *  다른 화면으로(링크 — 「내 계정」 · 「주문 내역」) · 이 자리에서 하는 일(누름 — 「로그아웃」). opener는 메뉴를 연 단추 — 여는 확인 창이 닫히면 초점을 돌려줄 자리.
 *  글 색 · 꼴은 고르지 않는다(로그아웃도 보통 글 — G2-2) */
export type UserMenuItem =
  | { label: string; href: string; onPress?: never }
  | {
      label: string
      onPress: (opener: HTMLElement | null) => void
      href?: never
    }

/** 계정 메뉴 묶음 — 묶음 사이에 구분선(G2-4 「두 묶음 — 구분선」 · Polaris UserMenu actions의 섹션 배열) */
export type UserMenuGroup = readonly UserMenuItem[]

/** 머리 · 행동을 받는 틀의 공통 속성 */
export type PageHeadSlots = {
  header?: PageHeader
  primaryAction?: PageAction
  secondaryActions?: readonly SecondaryAction[]
  /** 머리 아래 알림 자리(Alert · ErrorSummary — 전체 폭) */
  notice?: ReactNode
  /** 불러오는 중 — 머리 아래 본문 전체를 뼈대 묶음(71 SkeletonGroup — 읽는 글 하나 · 안은 읽지 않음)으로 감싼다. 본문 · 옆칸에는 Skeleton을 넣는다. header가 없으면 제목 자리 뼈대가 본문 위에 선다 */
  loading?: DomProps & { label: string }
}
