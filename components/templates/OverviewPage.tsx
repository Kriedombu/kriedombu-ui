// 틀 · 개요(대시보드 · 설정 · 보고서처럼 판 여러 개를 위에서 아래로) — 영역 header → actions → notice → main(D10 ④)
// 뼈대: Container(width) 안에 위아래 --sec · 영역 사이 --sec(70 틀 공통 「본문 자리」). 영역 순서 = 읽는 순서 = Tab 순서
// 근거: Primer PageLayout(Header · Content · 폭 열거형) · Polaris s-page(primary-action 단추 하나) · SAP Fiori Overview Page
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { actionsOf, BodySlot, HeadSlot, NoticeSlot } from "./page-head.tsx"
import type { PageHeadSlots, PageWidth } from "./types.ts"

export type OverviewPageProps = DomProps &
  PageHeadSlots & {
    /** 페이지 폭 — page 1200(기본) · wide 880 · full */
    width?: PageWidth
    /** 본문(판 · 숫자 타일 · 차트 판 — 위에서 아래로 --sec) */
    children: ReactNode
  }

/** 개요 틀 — 머리 · 알림 · 본문을 위에서 아래로 */
export function OverviewPage({
  width = "page",
  header,
  primaryAction,
  secondaryActions,
  notice,
  loading,
  children,
  ...rest
}: OverviewPageProps) {
  return (
    <Container size={width}>
      <div {...domProps(rest, "overview-page")} className="kui-page">
        <HeadSlot
          header={header}
          actions={actionsOf({ primaryAction, secondaryActions })}
        />
        <NoticeSlot notice={notice} />
        <BodySlot header={header} loading={loading}>
          <div className="kui-page-main" data-slot="page-main">
            {children}
          </div>
        </BodySlot>
      </div>
    </Container>
  )
}
