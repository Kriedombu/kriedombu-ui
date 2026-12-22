// 템플릿 · 목록 옆 상세(표 1fr + 상세 영역 400 --kui-panel-w) — 영역 header → notice → list → detail
// 화면 높이 템플릿(부모 800부터): 표와 상세 영역이 따로 스크롤. 부모 800 아래는 한 번에 하나 — showDetail이면 상세가 화면 전체, 아니면 헤더 · 목록
// 머리 액션 · 얼럿은 다른 페이지 템플릿(ListPage · DetailPage · OverviewPage)과 같은 이름 · 같은 그리기(actionsOf · HeadSlot · NoticeSlot).
// 얼럿은 머리 칸 밖 따로 된 칸 — 좁은 너비에서 상세를 보이면 머리 칸은 숨지만(h1만 읽힘) 결과 알림은 함께 사라지지 않는다
// 상세 칸 안쪽 여백(detail.variant): inset(기본 — --kui-card-p) · flush(0 — 안에서 스크롤 칸 · 칸 끝까지 닿는 선을 앱이 그림).
//   이름은 ProductCard variant(flush · inset) · 근거 Primer PageLayout.Pane padding · PatternFly DrawerPanelBody hasNoPadding
// 근거: Material 3 list-detail(창 크기에 따라 영역 수가 바뀜) · SAP Fiori Flexible Column Layout · 70 3A · 05 60·70-29
import type { ReactNode, Ref } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Container } from "../layout/Container.tsx"
import { actionsOf, hasContent, HeadSlot, NoticeSlot } from "./page-head.tsx"
import type { PageHeader, PageHeadSlots } from "./types.ts"

export type ListDetailPageProps = DomProps &
  Pick<PageHeadSlots, "primaryAction" | "secondaryActions" | "notice"> & {
    /** 헤더 행 — 밴드 헤더(band)는 받지 않음: 화면 높이 템플릿이라 헤더 영역이 목록 영역 위 한 줄(밴드 헤더는 목록 · 상세 · 폼 · 개요 템플릿) */
    header?: Omit<PageHeader, "band"> & { band?: never }
    /** 목록 영역 — 이름(region의 aria-label) · 내용(표). isEmpty면 Tab에 서지 않음 */
    list: { label: string; children: ReactNode; isEmpty?: boolean }
    /** 상세 영역 — 이름(section의 aria-label) · 내용 · 안쪽 여백(variant — inset 기본 --kui-card-p · flush 0). 없으면 한 열(목록이 비었을 때) */
    detail?: DomProps & {
      label: string
      children: ReactNode
      variant?: "inset" | "flush"
    }
    /** 좁은 너비(부모 800 아래)에서 상세를 보임 — 헤더 · 목록은 숨음(얼럿 칸은 보임) */
    showDetail?: boolean
    /** 한 번 읽을 글(role=status — 넓은 너비에서 행을 바꿨을 때) */
    announce?: string
    /** 루트 요소(너비를 측정하는 앱 — ResizeObserver) */
    ref?: Ref<HTMLDivElement>
  }

/** 목록 옆 상세 템플릿 */
export function ListDetailPage({
  header,
  primaryAction,
  secondaryActions,
  notice,
  list,
  detail,
  showDetail = false,
  announce,
  ref,
  ...rest
}: ListDetailPageProps) {
  const actions = actionsOf({ primaryAction, secondaryActions })
  const hasNotice = hasContent(notice)
  return (
    <div
      {...domProps(rest, "list-detail-page")}
      ref={ref}
      className="kui-list-detail"
      data-show-detail={showDetail ? "" : undefined}
    >
      <div
        className="kui-list-detail-grid"
        data-panel={detail ? "" : undefined}
        data-notice={hasNotice ? "" : undefined}
      >
        <div className="kui-list-detail-head" data-slot="page-head-cell">
          <Container size="full">
            <HeadSlot header={header} actions={actions} />
          </Container>
        </div>
        {hasNotice && (
          <div
            className="kui-list-detail-notice"
            data-slot="list-detail-notice"
          >
            <NoticeSlot notice={notice} />
          </div>
        )}
        <p role="status" className="kui-sr-only">
          {announce}
        </p>
        <div
          tabIndex={list.isEmpty ? undefined : 0}
          role="region"
          aria-label={list.label}
          data-slot="list-detail-list"
          className="kui-list-detail-list"
        >
          {list.children}
        </div>
        {detail && (
          <section
            {...domProps(detail, "list-detail-panel")}
            aria-label={detail.label}
            className="kui-list-detail-panel"
            data-variant={detail.variant ?? "inset"}
          >
            {detail.children}
          </section>
        )}
      </div>
    </div>
  )
}
