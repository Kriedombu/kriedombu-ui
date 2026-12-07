// 틀(템플릿) 공통 형 — 영역 이름 · 폭 · 행동은 닫힌 열거형과 자료로만 받는다(D10 ④ · 보고서 「템플릿은 영역 이름을 닫고, 크기는 열거형만 받습니다」)
// 행동 자리는 단추 자료만 받는다(Polaris s-page primary-action — 「primary 단추 하나」). JSX 요소는 형이 모두 JSX.Element라 받는 부품을
// 형으로 가를 수 없어, 요소 대신 자료(판별 유니언)를 받고 틀이 kui Button · ButtonLink · PrintButton을 그린다 — 잘못된 조합은 tsc 오류
import type { ReactNode } from "react"

import type { DomProps } from "../core/dom-props.ts"
import type { StatusTone } from "../status/StatusBadge.tsx"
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
  /** 번호 · 날짜 · 건수(숫자 폭 고정) */
  meta?: string
  /** 제목 옆 상태 표시 */
  badge?: { tone: StatusTone; label: string }
  /** 상위 화면 링크 — 제목 위 자기 줄. 위 막대 브레드크럼이 있는 셸(AdminFrame)에서는 넘기지 않는다(상위 이동은 하나 — 렌더 검사) */
  parentLink?: PageParentLink
  /** @deprecated parentLink로 — 같은 자리(제목 위 자기 줄)에 그린다. v0.5에서 걷는다 */
  back?: PageBack
}

type NoAction = { href?: never; onPress?: never; type?: never; print?: never }
/** 다른 화면으로 — ButtonLink */
export type LinkAction = DomProps &
  Omit<NoAction, "href"> & { label: string; href: string }
/** 이 자리에서 하는 일 — Button */
export type PressAction = DomProps &
  Omit<NoAction, "onPress"> & {
    label: string
    onPress: () => void
    isPending?: boolean
  }
/** 감싼 폼 제출 — Button type="submit" */
export type SubmitAction = DomProps &
  Omit<NoAction, "type"> & {
    label: string
    type: "submit"
    isPending?: boolean
  }
/** 인쇄 — PrintButton(보조 자리만) */
export type PrintAction = DomProps &
  Omit<NoAction, "print"> & { print: true; label?: string }

/** 주 행동 — 단추 하나(primary). 링크 · 누름 · 제출 가운데 하나 */
export type PageAction = LinkAction | PressAction | SubmitAction
/** 보조 행동 — 테두리 단추(outline). 주 행동 앞(왼쪽)에 적은 순서대로 */
export type SecondaryAction = PageAction | PrintAction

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
