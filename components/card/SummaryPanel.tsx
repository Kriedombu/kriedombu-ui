"use client"

// 54 SummaryPanel · AsidePanel · ActivityPanel — 요약 판 · 옆칸 · 활동 카드(명세 40의 54 · 05 40-15 · 40-16 · 40-17)
// 원본: 대런 어드민 components/kit/side-panel.tsx:12-61 · 77-126 · 웹 checkout-form.tsx:510-533(따라오는 판)
import { User } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { InAsideProvider, PanelFrame, type HeadingLevel } from "./Panel.tsx"

export type SummaryPanelProps = DomProps & {
  title: ReactNode
  headingLevel?: HeadingLevel
  /** 제목 아래 번호 등 */
  meta?: ReactNode
  children?: ReactNode
  /** 단추 줄 — 판(부모 480 이하)에서 꽉 찬다 */
  footer?: ReactNode
  /** 두 열일 때 머리글 아래에 붙어 따라온다. 판이 화면보다 길면 따라오지 않는다(05 40-16) */
  isSticky?: boolean
}

export function SummaryPanel({
  title,
  headingLevel = 2,
  meta,
  children,
  footer,
  isSticky = false,
  ...rest
}: SummaryPanelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [tall, setTall] = useState(false)
  useEffect(() => {
    const el = ref.current?.parentElement
    if (!isSticky || !el) return
    const measure = () => {
      // 변수는 4rem일 수도 있다 — 길이로 풀어 잰다
      const probe = document.createElement("div")
      probe.style.cssText =
        "position:absolute;visibility:hidden;height:var(--kui-header-h)"
      document.body.append(probe)
      const head = probe.offsetHeight
      probe.remove()
      setTall(el.offsetHeight > window.innerHeight - head)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener("resize", measure)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [isSticky])
  return (
    <PanelFrame
      {...rest}
      as="aside"
      title={title}
      headingLevel={headingLevel}
      slot="summary-panel"
      className="kui-panel kui-summary"
      data-sticky={isSticky && !tall ? "" : undefined}
      head={(id) => {
        const Heading = `h${headingLevel}` as const
        return (
          <div className="kui-summary-head" ref={ref}>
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

/** 상세 오른쪽 열 — 카드들을 세로로. 안의 요약 판은 section이 된다 */
export function AsidePanel({ children, ...rest }: AsidePanelProps) {
  return (
    <aside {...domProps(rest)} data-slot="aside-panel" className="kui-aside">
      <InAsideProvider value={true}>{children}</InAsideProvider>
    </aside>
  )
}

export type Activity = {
  /** 누가(사람 이름) — 얼굴 사진은 여기에만 */
  who: string
  /** 무엇을 */
  what: ReactNode
  /** 언제 — 글 꼴은 앱 */
  when: ReactNode
}

export type ActivityPanelProps = DomProps & {
  title?: string
  headingLevel?: HeadingLevel
  /** 최근 것부터 */
  items: readonly Activity[]
  emptyText?: string
}

/** 이름의 첫 글자(그림 글자 단위) — 비면 사람 그림(05 60-12) */
function Face({ name }: { name: string }) {
  const t = name.trim()
  const first = t
    ? (new Intl.Segmenter("ko", { granularity: "grapheme" })
        .segment(t)
        [Symbol.iterator]()
        .next().value?.segment ?? "")
    : ""
  return (
    <span className="kui-activity-face" aria-hidden="true">
      {first || <User />}
    </span>
  )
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
              <Face name={a.who} />
              <div className="kui-activity-text">
                <p>
                  <span className="kui-activity-who">{a.who}</span> {a.what}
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
