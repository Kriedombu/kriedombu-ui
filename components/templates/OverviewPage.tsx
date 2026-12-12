// 템플릿 · 개요(대시보드 · 설정 · 보고서처럼 패널 여러 개를 위에서 아래로) — 영역 header → actions → notice → main(D10 ④)
// 페이지 레이아웃: Container(width) 안에 위아래 --sec · 영역 사이 --sec(70 템플릿 공통 「본문 자리」). 영역 순서 = 읽는 순서 = Tab 순서
// 첫 화면 밴드(hero — 결정 161 G4): 헤더 대신 템플릿 맨 위 화면 너비 밴드(글 + 끝까지 닿는 그림 · page-hero.tsx) → 얼럿 → 본문. hero와 header는 둘 중 하나(h1 하나)
// 근거: Primer PageLayout(Header · Content · 너비 열거형) · Polaris s-page(primary-action 버튼 하나) · SAP Fiori Overview Page · Primer Brand Hero(슬롯이 정해진 첫 화면)
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import {
  actionsOf,
  BandHead,
  Banded,
  BodySlot,
  HeadSlot,
  NoticeSlot,
} from "./page-head.tsx"
import { HeroBand } from "./page-hero.tsx"
import type { PageHeadSlots, PageHero, PageWidth } from "./types.ts"

export type OverviewPageProps = DomProps & {
  /** 페이지 너비 — page 1200(기본) · wide 880 · full */
  width?: PageWidth
  /** 본문(패널 · 숫자 타일 · 차트 패널 — 위에서 아래로 --sec) */
  children: ReactNode
} & (
    | (PageHeadSlots & { hero?: never })
    | (Pick<PageHeadSlots, "notice" | "loading"> & {
        /** 첫 화면 밴드 — 헤더(header) 대신 템플릿 맨 위 화면 너비 밴드(제목 h1 · 설명 · 액션 둘 · 끝까지 닿는 그림 — 결정 161 G4). header · 헤더 액션과 함께 받지 않음 */
        hero: PageHero
        header?: never
        primaryAction?: never
        secondaryActions?: never
      })
  )

/** 개요 템플릿 — 헤더(또는 첫 화면 밴드) · 얼럿 · 본문을 위에서 아래로 */
export function OverviewPage({
  width = "page",
  header,
  hero,
  primaryAction,
  secondaryActions,
  notice,
  loading,
  children,
  ...rest
}: OverviewPageProps) {
  const actions = actionsOf({ primaryAction, secondaryActions })
  const band = hero ? (
    <HeroBand hero={hero} />
  ) : header?.band ? (
    <BandHead header={header} actions={actions} width={width} />
  ) : null
  return (
    <Banded band={band}>
      <Container size={width}>
        <div {...domProps(rest, "overview-page")} className="kui-page">
          {band == null && <HeadSlot header={header} actions={actions} />}
          <NoticeSlot notice={notice} />
          <BodySlot header={header} titled={hero != null} loading={loading}>
            <div className="kui-page-main" data-slot="page-main">
              {children}
            </div>
          </BodySlot>
        </div>
      </Container>
    </Banded>
  )
}
