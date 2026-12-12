// 템플릿 · 상세(한 객체 — 상품 상세 · 주문 상세) — 영역 header → actions → notice → main → aside(D10 ④)
// 사이드 영역 너비는 열거형만: 256 · 320(부모 800부터 본문 + 사이드 영역) · half(부모 760부터 반반 — 사이드 영역은 최대 448 --kui-form-max)
// sticky는 템플릿이 사이드 영역째(asideSticky — 결정 161 G7): 두 열에서 헤더 아래 --sec에 붙음 · 사이드 영역이 쓸 수 있는 높이보다 길면 sticky가 아님 · 한 열은 본문 아래
// 본문 영역(사진 영역)도 따로 sticky(mainSticky — 결정 162 G17): 같은 위 틈 · 같은 기준 · 영역마다 따로 측정(둘 다 켜면 짧은 영역이 sticky가 되고 긴 영역은 풀림)
// 헤더 위치(headerAt — 결정 162 G16): top(기본 · 두 열 위 전체 너비) · aside(사이드 영역 맨 위 PageHead — 상품 상세 구매 영역 · 70 화면3 「제목은 사진 옆」).
//   aside는 사이드 영역 안 그대로라 DOM에서 본문 뒤 — 한 열이면 사진 → 제목 → 구매 영역(G16-2 나 · Dawn 기본). 사이드 영역 헤더면 헤더 액션을 받지 않음(G16-3 다 — 구매 버튼은 사이드 영역 내용)
// 근거: SAP Fiori Object Page(「한 객체면 상세」) · Primer PageLayout Pane(position end · 너비 열거형 · sticky) · Polaris s-page aside · 70 화면3 · 상세r · 판정 1B
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { Split } from "../layout/Grid.tsx"
import { PageAside, PageMain } from "./page-aside.tsx"
import {
  actionsOf,
  BandHead,
  Banded,
  BodySlot,
  HeadSlot,
  NoticeSlot,
} from "./page-head.tsx"
import type { PageHeader, PageHeadSlots, PageWidth } from "./types.ts"

/** 사이드 영역 맨 위 헤더(headerAt "aside" — 결정 162 G16) — 밴드 · 상위 링크는 헤더가 위일 때만 */
export type DetailAsideHeader = Omit<PageHeader, "band" | "parentLink" | "back">

export type DetailPageProps = DomProps & {
  /** 페이지 너비 — page 1200(기본) · wide 880 · full */
  width?: PageWidth
  /** 사이드 영역(요약 · 활동 · 구매 영역) — 없으면 한 열 */
  aside?: ReactNode
  /** 사이드 영역 너비 — 320(기본) · 256 · half(반반 · 사이드 영역 최대 448) */
  asideWidth?: 256 | 320 | "half"
  /** 내릴 때 사이드 영역이 통째로 sticky — 두 열일 때만(320 · 256 부모 800 · half 부모 760) 헤더 아래 --sec에 붙고, 사이드 영역이 (화면 − 헤더 − 틈)보다 길면 sticky가 아님(결정 161 G7) */
  asideSticky?: boolean
  /** 내릴 때 본문 영역(사진 영역)이 통째로 sticky — 사이드 영역이 있는 두 열일 때만 · asideSticky와 같은 위 틈(헤더 + --sec) · 본문 영역이 (화면 − 헤더 − 틈)보다 길면 sticky가 아님(결정 162 G17) */
  mainSticky?: boolean
  /** 본문(패널 · 사진 슬라이드) */
  children: ReactNode
} & (
    | (PageHeadSlots & {
        /** 헤더 위치 — top(기본) 두 열 위 전체 너비 · aside 사이드 영역 맨 위(결정 162 G16) */
        headerAt?: "top"
      })
    | (Pick<PageHeadSlots, "notice" | "loading"> & {
        /** 사이드 영역 맨 위 헤더(PageHead — 제목 h1 · 설명 · 번호 · 상태). 사이드 영역 안이라 한 열이면 본문 다음(사진 → 제목 → 구매 영역 — G16-2) */
        headerAt: "aside"
        header: DetailAsideHeader
        aside: ReactNode
        /** 사이드 영역 헤더면 헤더 액션을 받지 않음 — 구매 버튼은 사이드 영역 내용(G16-3) */
        primaryAction?: never
        secondaryActions?: never
      })
  )

/** 상세 템플릿 — 헤더 · 얼럿 아래 본문과 사이드 영역(헤더는 사이드 영역 맨 위에도 — headerAt). sticky는 영역째 — asideSticky · mainSticky */
export function DetailPage({
  width = "page",
  header,
  headerAt = "top",
  primaryAction,
  secondaryActions,
  notice,
  loading,
  aside,
  asideWidth = 320,
  asideSticky = false,
  mainSticky = false,
  children,
  ...rest
}: DetailPageProps) {
  // 본문 영역 sticky는 사이드 영역이 있는 두 열에서만(한 열 · 사이드 영역 없음은 sticky가 아님 — G7-6과 같은 기준)
  const main = (
    <PageMain sticky={mainSticky && aside != null}>{children}</PageMain>
  )
  const actions = actionsOf({ primaryAction, secondaryActions })
  // 사이드 영역 헤더(headerAt "aside" — 결정 162 G16)는 사이드 영역이 있을 때만 — 헤더 행은 사이드 영역 맨 위(액션 없음)
  const atAside = headerAt === "aside" && aside != null && header != null
  // 밴드 헤더(header.band — 결정 161 G4)면 헤더 행은 템플릿 맨 위 화면 너비 밴드 안으로(위 헤더일 때만)
  const top: PageHeader | undefined = atAside ? undefined : header
  const band = top?.band ? (
    <BandHead header={top} actions={actions} width={width} />
  ) : null
  return (
    <Banded band={band}>
      <Container size={width}>
        <div {...domProps(rest, "detail-page")} className="kui-page">
          {band == null && !atAside && (
            <HeadSlot header={header} actions={actions} />
          )}
          <NoticeSlot notice={notice} />
          {/* 불러오는 중이면 사이드 영역(스켈레톤 그룹 — 읽지 않음) 안 헤더 대신 읽는 프로그램만 읽는 h1 하나 */}
          {atAside && loading && (
            <h1 className="kui-sr-only" data-slot="page-title">
              {header.title}
            </h1>
          )}
          <BodySlot header={header} loading={loading}>
            {aside == null ? (
              main
            ) : (
              <Split
                layout={asideWidth === "half" ? "half" : "aside"}
                asideWidth={asideWidth === "half" ? undefined : asideWidth}
              >
                {main}
                <PageAside
                  sticky={asideSticky}
                  width={asideWidth}
                  head={
                    atAside && !loading ? (
                      <HeadSlot header={header} />
                    ) : undefined
                  }
                >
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
