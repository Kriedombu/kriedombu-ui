// 템플릿 · 가운데 패널(로그인 · 가입처럼 셸 밖에서 한 가지 일만) — 영역 aside → main
// center: 화면 높이 템플릿 가운데에 한 열(최대 400 --kui-focus-max · 위아래 --sec · 좌우 --gut) — 70 화면6
// split: 부모 760부터 반반 — 한쪽은 소개(aside), 다른 쪽 가운데에 한 열. 아래는 위아래(05 여쭘-1)
// 한 열: 템플릿이 패널까지 그린다 — [top(로고 행 — 앱 노드)] → [얼럿 — 패널 밖 위] → 패널[제목 h1 · 설명 → children(폼)] → [bottom(가입 링크 · 도움말 — 앱 노드 · 패널 밖)].
//   제목은 패널 안 맨 위 · 크기 --kui-t 700(다른 페이지 템플릿 h1과 같음) · 설명 --kui-x 보조 텍스트 색 · 사이 --kui-k(70 화면6). 한 열 사이 16
// 근거: Polaris s-page inlineSize="small"(좁은 한 열 페이지) · Primer PageLayout(제목은 템플릿의 Header 영역) · 70 화면6 · 6r
import type { ReactNode } from "react"

import { Panel } from "../card/Panel.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { NoticeSlot } from "./page-head.tsx"
import type { PageHeader } from "./types.ts"

/** 가운데 패널 헤더 — 제목 · 설명 글만(패널 안 맨 위 h1). 상태 · 번호 · 상위 링크 · 밴드 · 크기는 받지 않는다 */
/** id · data-* · aria-*는 헤더 루트(focus-head · 숨은 제목이면 그 h1)에 그대로 */
export type FocusPageHeader = DomProps &
  Pick<PageHeader, "title" | "description" | "isHidden">

export type FocusPageProps = DomProps & {
  /** 페이지 제목 — 주면 템플릿이 패널(48 Panel)을 그리고 패널 안 맨 위에 h1(--kui-t 700) · 설명(--kui-x 보조 텍스트 색)을 둔다. 보이지 않는 제목은 isHidden.
   *  없으면 children이 한 열 그대로(옛 패턴 — 패널을 앱이 그림). 패널 안 네이티브 h1 · SectionHead level 1은 컴포지션 린트 실패 */
  header?: FocusPageHeader
  /** 패널 위 앱 노드(로고 행 — 고리 + 이름) — 한 열 사이 16 */
  top?: ReactNode
  /** 패널 밖 위 얼럿 슬롯(Alert — 로그인 실패). 비면 그리지 않음 */
  notice?: ReactNode
  /** 패널 아래 앱 노드(가입 링크 · 도움말 · 약관 글) — 패널 밖 · 한 열 사이 16. 서피스가 아니다(패널을 하나 더 두지 않음) */
  bottom?: ReactNode
  /** header가 있으면 패널 안 내용(폼 — 제목 아래 사이 --kui-k), 없으면 한 열 */
  children: ReactNode
} & (
    | {
        /** center 가운데 한 열(기본) · split 소개와 반반 */
        layout?: "center"
        aside?: never
      }
    | {
        layout: "split"
        /** 소개 영역 — 이름(section의 aria-label)과 내용 */
        aside: DomProps & { label: string; children: ReactNode }
      }
  )

/** 패널 안 맨 위 헤더 — 숨은 제목이면 읽는 프로그램만 읽는 h1 하나 */
function FocusHead({ header }: { header: FocusPageHeader }) {
  if (header.isHidden)
    return (
      <h1 {...domProps(header, "page-title")} className="kui-sr-only">
        {header.title}
      </h1>
    )
  return (
    <div {...domProps(header, "focus-head")} className="kui-focus-head">
      <h1 className="kui-page-title" data-slot="page-title">
        {header.title}
      </h1>
      {header.description != null && (
        <p className="kui-page-sub">{header.description}</p>
      )}
    </div>
  )
}

/** 가운데 패널 템플릿 — 셸 없는 템플릿(PlainFrame) 안에 둔다 */
export function FocusPage({
  layout = "center",
  aside,
  header,
  top,
  notice,
  bottom,
  children,
  ...rest
}: FocusPageProps) {
  return (
    <div {...domProps(rest, "focus-page")} className="kui-focus-page">
      <div className="kui-focus-grid" data-layout={layout}>
        {layout === "split" && aside && (
          <section
            {...domProps(aside, "focus-aside")}
            aria-label={aside.label}
            className="kui-focus-aside"
          >
            {aside.children}
          </section>
        )}
        <div className="kui-focus-cell">
          <div className="kui-focus-main" data-slot="focus-main">
            {top}
            <NoticeSlot notice={notice} />
            {header ? (
              <Panel as="div">
                <FocusHead header={header} />
                {children}
              </Panel>
            ) : (
              children
            )}
            {bottom != null && bottom !== false && (
              <div data-slot="focus-bottom">{bottom}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
