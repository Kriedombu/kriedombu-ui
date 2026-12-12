// 템플릿 · 목록 옆 상세(표 1fr + 상세 영역 400 --kui-panel-w) — 영역 header → list → detail(D10 ④)
// 화면 높이 템플릿(부모 800부터): 표와 상세 영역이 따로 스크롤. 부모 800 아래는 한 번에 하나 — showDetail이면 상세가 화면 전체, 아니면 헤더 · 목록
// 근거: Material 3 list-detail(창 크기에 따라 영역 수가 바뀜) · SAP Fiori Flexible Column Layout · 70 3A · 05 60·70-29
import type { ReactNode, Ref } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { HeadSlot } from "./page-head.tsx"
import type { PageHeader } from "./types.ts"

export type ListDetailPageProps = DomProps & {
  /** 헤더 행 — 밴드 헤더(band)는 받지 않음: 화면 높이 템플릿이라 헤더 영역이 목록 영역 위 한 줄(결정 161 G4 — 밴드 헤더는 목록 · 상세 · 폼 · 개요 템플릿) */
  header?: Omit<PageHeader, "band"> & { band?: never }
  /** 목록 영역 — 이름(region의 aria-label) · 내용(표). isEmpty면 Tab에 서지 않음 */
  list: { label: string; children: ReactNode; isEmpty?: boolean }
  /** 상세 영역 — 이름(section의 aria-label) · 내용. 없으면 한 열(목록이 비었을 때) */
  detail?: DomProps & { label: string; children: ReactNode }
  /** 좁은 너비(부모 800 아래)에서 상세를 보임 — 헤더 · 목록은 숨음 */
  showDetail?: boolean
  /** 한 번 읽을 글(role=status — 넓은 너비에서 행을 바꿨을 때) */
  announce?: string
  /** 루트 요소(너비를 측정하는 앱 — ResizeObserver) */
  ref?: Ref<HTMLDivElement>
}

/** 목록 옆 상세 템플릿 */
export function ListDetailPage({
  header,
  list,
  detail,
  showDetail = false,
  announce,
  ref,
  ...rest
}: ListDetailPageProps) {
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
      >
        <div className="kui-list-detail-head" data-slot="page-head-cell">
          <HeadSlot header={header} />
        </div>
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
          >
            {detail.children}
          </section>
        )}
      </div>
    </div>
  )
}
