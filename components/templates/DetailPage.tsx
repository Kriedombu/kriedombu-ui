// 틀 · 상세(한 객체 — 상품 상세 · 주문 상세) — 영역 header → actions → notice → main → aside(D10 ④)
// 옆칸 폭은 열거형만: 256 · 320(부모 800부터 본문 + 옆칸) · half(부모 760부터 반반 — 옆칸은 최대 448 --kui-form-max)
// 따라옴은 틀이 옆칸 자리째(asideSticky — 결정 161 G7): 두 열에서 머리글 아래 --sec에 붙음 · 옆칸이 쓸 수 있는 높이보다 길면 따라오지 않음 · 한 열은 본문 아래
// 본문 칸(사진 칸)도 따로 따라옴(mainSticky — 결정 162 G17): 같은 위 틈 · 같은 잣대 · 칸마다 따로 잼(둘 다 켜면 짧은 칸이 따라오고 긴 칸은 풀림)
// 머리 자리(headerAt — 결정 162 G16): top(기본 · 두 칸 위 전체 폭) · aside(옆칸 맨 위 PageHead — 상품 상세 구매 칸 · 70 화면3 「제목은 사진 옆」).
//   aside는 옆칸 안 그대로라 DOM에서 본문 뒤 — 한 열이면 사진 → 제목 → 구매 칸(G16-2 나 · Dawn 기본). 옆칸 머리면 머리 행동을 받지 않음(G16-3 다 — 구매 단추는 옆칸 내용)
// 근거: SAP Fiori Object Page(「한 객체면 상세」) · Primer PageLayout Pane(position end · 폭 열거형 · sticky) · Polaris s-page aside · 70 화면3 · 상세r · 판정 1B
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

/** 옆칸 맨 위 머리(headerAt "aside" — 결정 162 G16) — 띠 · 상위 링크는 머리가 위일 때만 */
export type DetailAsideHeader = Omit<PageHeader, "band" | "parentLink" | "back">

export type DetailPageProps = DomProps & {
  /** 페이지 폭 — page 1200(기본) · wide 880 · full */
  width?: PageWidth
  /** 옆칸(요약 · 활동 · 구매 칸) — 없으면 한 열 */
  aside?: ReactNode
  /** 옆칸 폭 — 320(기본) · 256 · half(반반 · 옆칸 최대 448) */
  asideWidth?: 256 | 320 | "half"
  /** 내릴 때 옆칸이 자리째 따라옴 — 두 열일 때만(320 · 256 부모 800 · half 부모 760) 머리글 아래 --sec에 붙고, 옆칸이 (화면 − 머리글 − 틈)보다 길면 따라오지 않음(결정 161 G7) */
  asideSticky?: boolean
  /** 내릴 때 본문 칸(사진 칸)이 자리째 따라옴 — 옆칸이 있는 두 열일 때만 · asideSticky와 같은 위 틈(머리글 + --sec) · 본문 칸이 (화면 − 머리글 − 틈)보다 길면 따라오지 않음(결정 162 G17) */
  mainSticky?: boolean
  /** 본문(판 · 사진 넘김) */
  children: ReactNode
} & (
    | (PageHeadSlots & {
        /** 머리 자리 — top(기본) 두 칸 위 전체 폭 · aside 옆칸 맨 위(결정 162 G16) */
        headerAt?: "top"
      })
    | (Pick<PageHeadSlots, "notice" | "loading"> & {
        /** 옆칸 맨 위 머리(PageHead — 제목 h1 · 설명 · 번호 · 상태). 옆칸 안이라 한 열이면 본문 다음(사진 → 제목 → 구매 칸 — G16-2) */
        headerAt: "aside"
        header: DetailAsideHeader
        aside: ReactNode
        /** 옆칸 머리면 머리 행동을 받지 않음 — 구매 단추는 옆칸 내용(G16-3) */
        primaryAction?: never
        secondaryActions?: never
      })
  )

/** 상세 틀 — 머리 · 알림 아래 본문과 옆칸(머리는 옆칸 맨 위에도 — headerAt). 따라옴(sticky)은 칸 자리째 — asideSticky · mainSticky */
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
  // 본문 칸 따라옴은 옆칸이 있는 두 열에서만(한 열 · 옆칸 없음은 따라오지 않음 — G7-6과 같은 잣대)
  const main = (
    <PageMain sticky={mainSticky && aside != null}>{children}</PageMain>
  )
  const actions = actionsOf({ primaryAction, secondaryActions })
  // 옆칸 머리(headerAt "aside" — 결정 162 G16)는 옆칸이 있을 때만 — 머리 줄은 옆칸 맨 위(행동 없음)
  const atAside = headerAt === "aside" && aside != null && header != null
  // 띠 머리(header.band — 결정 161 G4)면 머리 줄은 틀 맨 위 화면 폭 띠 안으로(위 머리일 때만)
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
          {/* 불러오는 중이면 옆칸(뼈대 묶음 — 읽지 않음) 안 머리 대신 읽는 프로그램만 읽는 h1 하나 */}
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
