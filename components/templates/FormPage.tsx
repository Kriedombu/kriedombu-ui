// 템플릿 · 폼(주문서 · 등록 · 고침) — 영역 header → actions → notice → main → aside(D10 ④). 폼 요소(<form>)는 앱이 템플릿 밖에서 감싼다(제출 · 검사는 앱)
// layout two: 헤더 오른쪽에 [보조][주] · 본문 + 사이드 영역 320(부모 800부터) — 70 등록r · 화면4
// layout one: 한 열(최대 560 --kui-column-max) — 헤더 · 얼럿 · 본문 · 사이드 영역(요약) 다음 맨 아래에 [보조][주](보조 왼쪽 · 주 오른쪽 — 05 70-5 · 규칙 12)
//   align start(어드민 — 왼쪽 맞춤) · center(웹 주문서 — 가운데)
// sticky: two의 사이드 영역은 asideSticky면 통째로 sticky(DetailPage와 같은 길 — 결정 161 G7). one은 사이드 영역이 본문 다음이라 받지 않음
// 근거: Polaris s-page(primary-action · secondary-actions) · Primer PageLayout · 70 화면4 · 등록r · 4.9 「폼(어드민 등록) 두 열 · 머리 오른쪽 [취소][저장] / 한 열」
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { Split } from "../layout/Grid.tsx"
import { PageAside } from "./page-aside.tsx"
import {
  actionsOf,
  BandHead,
  Banded,
  BodySlot,
  HeadSlot,
  NoticeSlot,
} from "./page-head.tsx"
import type { PageHeadSlots, PageWidth } from "./types.ts"

export type FormPageProps = DomProps &
  PageHeadSlots & {
    /** 페이지 너비 — page 1200(기본) · wide 880 · full */
    width?: PageWidth
    /** 사이드 영역(요약 패널 · 판매 정보) — two는 오른쪽 320, one은 본문 다음 */
    aside?: ReactNode
    /** 본문(입력 패널들) */
    children: ReactNode
  } & (
    | {
        /** two 본문 + 사이드 영역(기본) · one 한 열 560 */
        layout?: "two"
        align?: never
        /** 내릴 때 사이드 영역(요약 패널)이 통째로 sticky — 부모 800부터 헤더 아래 --sec에 붙고, 사이드 영역이 (화면 − 헤더 − 틈)보다 길면 sticky가 아님(결정 161 G7) */
        asideSticky?: boolean
      }
    | {
        layout: "one"
        /** 한 열의 위치 — start(기본) · center */
        align?: "start" | "center"
        asideSticky?: never
      }
  )

/** 폼 템플릿 — 액션 위치는 두 열이면 헤더 오른쪽, 한 열이면 맨 아래 */
export function FormPage({
  width = "page",
  layout = "two",
  align = "start",
  header,
  primaryAction,
  secondaryActions,
  notice,
  loading,
  aside,
  asideSticky = false,
  children,
  ...rest
}: FormPageProps) {
  // 폼의 [취소][저장]은 늘 보인다 — 「더보기」로 접지 않음(결정 161 G3-5 · 제출은 메뉴 항목이 아님)
  const actions = actionsOf({ primaryAction, secondaryActions, fold: false })
  const main = (
    <div className="kui-page-main" data-slot="page-main">
      {children}
    </div>
  )
  const side =
    aside == null ? null : (
      <PageAside sticky={layout === "two" && asideSticky}>{aside}</PageAside>
    )
  // 밴드 헤더(header.band — 결정 161 G4)면 헤더 행은 템플릿 맨 위 화면 너비 밴드 안으로. 한 열이면 밴드 안 헤더도 같은 열(560 · start | center), 액션은 그대로 맨 아래
  const band = !header?.band ? null : layout === "one" ? (
    <BandHead header={header} width={width} column={align} />
  ) : (
    <BandHead header={header} actions={actions} width={width} />
  )
  if (layout === "one")
    return (
      <Banded band={band}>
        <Container size={width}>
          <div {...domProps(rest, "form-page")} className="kui-page">
            <div className="kui-form-column" data-align={align}>
              {band == null && <HeadSlot header={header} />}
              <NoticeSlot notice={notice} />
              <BodySlot header={header} loading={loading}>
                {main}
                {side}
              </BodySlot>
              {actions}
            </div>
          </div>
        </Container>
      </Banded>
    )
  return (
    <Banded band={band}>
      <Container size={width}>
        <div {...domProps(rest, "form-page")} className="kui-page">
          {band == null && <HeadSlot header={header} actions={actions} />}
          <NoticeSlot notice={notice} />
          <BodySlot header={header} loading={loading}>
            {side ? (
              <Split layout="aside" asideWidth={320}>
                {main}
                {side}
              </Split>
            ) : (
              main
            )}
          </BodySlot>
        </div>
      </Container>
    </Banded>
  )
}
