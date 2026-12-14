// 46 Timeline — 진행 이력(명세 30의 46 · 05 30-2 · 30-22 · 30-23). 전달한 차례 그대로 — 컴포넌트가 뒤집지 않는다. 서버 컴포넌트에서도 그린다
// 원본: 대런 웹 app/(site)/my/orders/[id]/page.tsx:394-431 · 어드민 kit/side-panel.tsx:77-126 · 데모 컴포넌트.css:31 · 423
// 활동 variant의 아바타는 88 Avatar(크기 text · 바탕 accent-soft — 명세 30:296 「활동 꼴의 얼굴은 88」 · 05 잇기 둘째 54와 같음)
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { EmptyState } from "../notice/EmptyState.tsx"
import { Avatar } from "../text/Avatar.tsx"
import { TableText } from "./table-text.tsx"

export type TimelineItem = {
  id: string
  text: ReactNode
  /** 기계가 읽는 때(ISO)와 보이는 글(2026.11.25 14:20 — 05 30-23) */
  at: { dateTime: string; text: string }
  /** 활동 variant의 「누가」 — 없으면 점(05 30-22) */
  who?: string
  /** 「담당자 정정」처럼 글 뒤에 */
  note?: ReactNode
}

export type TimelineProps = DomProps & {
  items: readonly TimelineItem[]
  /** dots = 점 + 잇는 선 · activity = 얼굴 + 「누가 무엇을」 + 때 */
  variant?: "dots" | "activity"
  /** 섹션 이름 — 보이는 제목이 있으면 aria-labelledby */
  label?: string
  /** 기록이 없을 때 — 기본 「아직 기록이 없습니다.」 */
  empty?: ReactNode
}

export function Timeline({
  items,
  variant = "dots",
  label,
  empty,
  ...rest
}: TimelineProps) {
  const dom = domProps(rest, "timeline") as Record<string, unknown>
  if (!items.length)
    return (
      <div {...dom} data-empty="">
        {empty ?? (
          <EmptyState
            variant="line"
            title={<TableText pick="timeline.empty" />}
          />
        )}
      </div>
    )
  return (
    <ol
      {...dom}
      data-variant={variant}
      className="kui-timeline"
      aria-label={dom["aria-labelledby"] ? undefined : label}
    >
      {items.map((it) => {
        const face = variant === "activity" && it.who !== undefined
        return (
          <li key={it.id} className="kui-timeline-item">
            <span className="kui-timeline-mark" aria-hidden="true">
              {face ? (
                <Avatar name={it.who!} size="text" />
              ) : (
                <span className="kui-timeline-dot" />
              )}
            </span>
            <span className="kui-timeline-body">
              <span className="kui-timeline-text">
                {variant === "activity" && it.who && (
                  <>
                    <span className="kui-timeline-who">{it.who}</span> <SrGap />
                  </>
                )}
                {it.text}
                {it.note && (
                  <>
                    {" "}
                    <SrGap />
                    <span className="kui-timeline-note">{it.note}</span>
                  </>
                )}
              </span>
              <time className="kui-timeline-when" dateTime={it.at.dateTime}>
                {it.at.text}
              </time>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
