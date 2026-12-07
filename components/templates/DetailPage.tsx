// 틀 · 상세(한 객체 — 상품 상세 · 주문 상세) — 영역 header → actions → notice → main → aside(D10 ④)
// 옆칸 폭은 열거형만: 256 · 320(부모 800부터 본문 + 옆칸) · half(부모 760부터 반반 — 옆칸은 최대 448 --kui-form-max)
// 근거: SAP Fiori Object Page(「한 객체면 상세」) · Primer PageLayout Pane(position end · 폭 열거형) · Polaris s-page aside · 70 화면3 · 상세r · 판정 1B
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { Split } from "../layout/Grid.tsx"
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
    /** 본문(판 · 사진 넘김) */
    children: ReactNode
  }

/** 상세 틀 — 머리 · 알림 아래 본문과 옆칸. 칸은 줄 높이까지 늘어나 안의 판이 따라올(sticky) 자리를 가진다 */
export function DetailPage({
  width = "page",
  header,
  primaryAction,
  secondaryActions,
  notice,
  loading,
  aside,
  asideWidth = 320,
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
                <div
                  className="kui-page-aside"
                  data-slot="page-aside"
                  data-width={asideWidth}
                >
                  {aside}
                </div>
              </Split>
            )}
          </BodySlot>
        </div>
      </Container>
    </Banded>
  )
}
