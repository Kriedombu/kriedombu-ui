"use client"

// 54 SummaryPanel · AsidePanel · ActivityPanel — 요약 패널 · 사이드 영역 · 활동 카드(명세 40의 54 · 05 40-15 · 40-16 · 40-17)
// 원본: 대런 어드민 components/kit/side-panel.tsx:12-61 · 77-126 · 웹 checkout-form.tsx:510-533(sticky 패널)
// sticky(isSticky)는 제거했다 — sticky로 두는 길은 템플릿 하나(DetailPage · FormPage asideSticky). 패널 · 카드에 sticky를 두는 레퍼런스가 없고(Polaris Card · Carbon Tile · Radix Card)
// 한 사이드 영역 안 패널 둘이 같은 top에 겹쳐 올라타는 패턴을 막는다
// 활동의 아바타는 88 Avatar(크기 text — 본문 줄 + 보조 줄, 장식)
import type { ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { Avatar } from "../text/Avatar.tsx"
import { InAsideProvider, PanelFrame, type HeadingLevel } from "./Panel.tsx"

export type SummaryPanelProps = DomProps & {
  /** 패널 제목 — 제목(headingLevel, 기본 h2)이자 영역(aside) 이름 */
  title: ReactNode
  headingLevel?: HeadingLevel
  /** 제목 아래 번호 등 */
  meta?: ReactNode
  children?: ReactNode
  /** 버튼 그룹 — 패널(부모 480 이하)에서 꽉 찬다 */
  footer?: ReactNode
}

export function SummaryPanel({
  title,
  headingLevel = 2,
  meta,
  children,
  footer,
  ...rest
}: SummaryPanelProps) {
  return (
    <PanelFrame
      {...rest}
      as="aside"
      title={title}
      headingLevel={headingLevel}
      slot="summary-panel"
      className="kui-panel kui-summary"
      head={(id) => {
        const Heading = `h${headingLevel}` as const
        return (
          <div className="kui-summary-head">
            <Heading id={id} className="kui-panel-title">
              {title}
            </Heading>
            {meta && <div className="kui-summary-meta">{meta}</div>}
          </div>
        )
      }}
    >
      {children}
      {footer && <div className="kui-summary-footer">{footer}</div>}
    </PanelFrame>
  )
}

export type AsidePanelProps = DomProps & {
  /** 「주문 요약과 활동」 */
  "aria-label": string
  children: ReactNode
}

/** 상세 오른쪽 열 — 카드들을 세로로. 안의 요약 패널은 section이 된다 */
export function AsidePanel({ children, ...rest }: AsidePanelProps) {
  return (
    <aside {...domProps(rest, "aside-panel")} className="kui-aside">
      <InAsideProvider value={true}>{children}</InAsideProvider>
    </aside>
  )
}

export type Activity = {
  /** 누가(사람 이름) — 아바타는 여기에만 */
  who: string
  /** 무엇을 */
  what: ReactNode
  /** 언제 — 글 형식은 앱 */
  when: ReactNode
}

export type ActivityPanelProps = DomProps & {
  /** 카드 제목(headingLevel, 기본 h3) — 없으면 「활동」 */
  title?: string
  headingLevel?: HeadingLevel
  /** 최근 것부터 */
  items: readonly Activity[]
  emptyText?: string
}

export function ActivityPanel({
  title,
  headingLevel = 3,
  items,
  emptyText,
  ...rest
}: ActivityPanelProps) {
  const copy = useCopy()
  return (
    <PanelFrame
      {...rest}
      title={title ?? copy.activity.title}
      headingLevel={headingLevel}
      slot="activity-panel"
    >
      {items.length === 0 ? (
        <p className="kui-activity-empty">{emptyText ?? copy.activity.empty}</p>
      ) : (
        <ol className="kui-activity">
          {items.map((a, i) => (
            <li key={i} className="kui-activity-item">
              <Avatar name={a.who} size="text" />
              <div className="kui-activity-text">
                <p>
                  <span className="kui-activity-who">{a.who}</span> <SrGap />
                  {a.what}
                </p>
                <p className="kui-activity-when">{a.when}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </PanelFrame>
  )
}
