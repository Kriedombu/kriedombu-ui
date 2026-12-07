// 틀 · 상세(한 객체 — 상품 상세 · 주문 상세) — 영역 header → actions → notice → main → aside(D10 ④)
// 옆칸 폭은 열거형만: 256 · 320(부모 800부터 본문 + 옆칸) · half(부모 760부터 반반 — 옆칸은 최대 448 --kui-form-max)
// 따라옴은 틀이 옆칸 자리째(asideSticky — 결정 161 G7): 두 열에서 머리글 아래 --sec에 붙음 · 옆칸이 쓸 수 있는 높이보다 길면 따라오지 않음 · 한 열은 본문 아래
// 근거: SAP Fiori Object Page(「한 객체면 상세」) · Primer PageLayout Pane(position end · 폭 열거형 · sticky) · Polaris s-page aside · 70 화면3 · 상세r · 판정 1B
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

export type DetailPageProps = DomProps &
  PageHeadSlots & {
    /** 페이지 폭 — page 1200(기본) · wide 880 · full */
    width?: PageWidth
    /** 옆칸(요약 · 활동 · 구매 칸) — 없으면 한 열 */
    aside?: ReactNode
    /** 옆칸 폭 — 320(기본) · 256 · half(반반 · 옆칸 최대 448) */
    asideWidth?: 256 | 320 | "half"
    /** 내릴 때 옆칸이 자리째 따라옴 — 두 열일 때만(320 · 256 부모 800 · half 부모 760) 머리글 아래 --sec에 붙고, 옆칸이 (화면 − 머리글 − 틈)보다 길면 따라오지 않음(결정 161 G7) */
    asideSticky?: boolean
    /** 본문(판 · 사진 넘김) */
    children: ReactNode
  }

/** 상세 틀 — 머리 · 알림 아래 본문과 옆칸. 따라옴(sticky)은 옆칸 자리째 — asideSticky */
export function DetailPage({
  width = "page",
  header,
  primaryAction,
  secondaryActions,
  notice,
  loading,
  aside,
  asideWidth = 320,
  asideSticky = false,
  children,
  ...rest
}: DetailPageProps) {
  const main = (
    <div className="kui-page-main" data-slot="page-main">
      {children}
    </div>
  )
  const actions = actionsOf({ primaryAction, secondaryActions })
  // 띠 머리(header.band — 결정 161 G4)면 머리 줄은 틀 맨 위 화면 폭 띠 안으로
  const band = header?.band ? (
    <BandHead header={header} actions={actions} width={width} />
  ) : null
  return (
    <Banded band={band}>
      <Container size={width}>
        <div {...domProps(rest, "detail-page")} className="kui-page">
          {band == null && <HeadSlot header={header} actions={actions} />}
          <NoticeSlot notice={notice} />
          <BodySlot header={header} loading={loading}>
            {aside == null ? (
              main
            ) : (
              <Split
                layout={asideWidth === "half" ? "half" : "aside"}
                asideWidth={asideWidth === "half" ? undefined : asideWidth}
              >
                {main}
                <PageAside sticky={asideSticky} width={asideWidth}>
                  {aside}
                </PageAside>
              </Split>
            )}
          </BodySlot>
        </div>
      </Container>
    </Banded>
  )
}
