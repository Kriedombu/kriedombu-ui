"use client"

// 97 차트 템플릿 — 제목 + 글 요약 + 그림 + 범례. 그림은 요약을 설명으로 잇는다(aria-describedby). 대런 어드민 charts/frame.tsx:10-128 · 복원-D:184-185
// 색만으로 뜻을 전하지 않는다 — 범례는 글 + 값 + 비율, 색 점은 장식
import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { comma } from "./chart-math.ts"

/** 뜻이 있는 막대 · 조각만 — 기본은 강조색(막대 차트 초록) */
export type ChartTone = "accent" | "warning" | "success" | "danger"
export const TONE_FILL: Record<ChartTone, string> = {
  accent: "var(--accent)",
  warning: "var(--warning-soft-foreground)",
  success: "var(--success-soft-foreground)",
  danger: "var(--danger)",
}

type FrameValue = { title: string; summaryId: string; empty?: ReactNode }
const FrameContext = createContext<FrameValue | null>(null)

/** 그림이 템플릿 안에 있는지 — 요약 없는 차트는 만들 수 없다(05 40-32) */
export function useChartFrame(where: string): FrameValue {
  const v = useContext(FrameContext)
  if (!v) {
    if (process.env.NODE_ENV !== "production")
      throw new Error(`${where}: ChartFrame 안에서 씁니다(제목 · 요약 필수)`)
    return { title: "", summaryId: "" }
  }
  return v
}

export type ChartFrameProps = DomProps & {
  /** 그림 이름(svg title)이기도 하다 */
  title: string
  headingLevel?: 2 | 3 | 4 | 5
  /** 글 요약 — 필수(그림의 설명) */
  summary: ReactNode
  /** 데이터가 없을 때 이미지 영역에(앱 — 빈 화면 67) */
  empty?: ReactNode
  children: ReactNode
}

export function ChartFrame({
  title,
  headingLevel = 3,
  summary,
  empty,
  children,
  ...rest
}: ChartFrameProps) {
  const summaryId = useId()
  const H = `h${headingLevel}` as "h2" | "h3" | "h4" | "h5"
  return (
    <figure {...domProps(rest, "chart-frame")} className="kui-chart">
      <figcaption className="kui-chart-caption">
        <H className="kui-chart-title">{title}</H>
        <p id={summaryId} className="kui-chart-summary">
          {summary}
        </p>
      </figcaption>
      <FrameContext.Provider value={{ title, summaryId, empty }}>
        {children}
      </FrameContext.Provider>
    </figure>
  )
}

/** 그림 속 값을 숨긴 표로 — role=img 안(막대 · 점 · 축 글)은 스크린 리더가 읽지 않아 요약 한 줄 말고 값에 닿지 않았다.
 *  보이는 그림은 그대로 · 스크린 리더는 표 탐색으로 값마다(결정 174 D6 · W3C WAI Complex Images 「자료 표」) */
export function ChartData({
  rows,
}: {
  rows: readonly { label: string; value: string }[]
}) {
  const frame = useChartFrame("ChartData")
  return (
    <div data-slot="chart-data" className="kui-sr-block">
      <table>
        <caption>{frame.title}</caption>
        <tbody>
          {rows.map((r, i) => (
            <tr key={`${r.label}-${i}`}>
              <th scope="row">{r.label}</th>
              <td>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export type LegendRow = {
  label: string
  value: number | string
  /** 비율(%) */
  share?: number
  tone?: ChartTone
  /** 정한 색(도넛의 tone 없는 조각) — 안에서만 */
  color?: string
}

export type LegendProps = DomProps & {
  rows: readonly LegendRow[]
  /** 목록 이름(화면 읽기) */
  label: string
  activeIndex?: number | null
  onActiveChange?: (i: number | null) => void
}

/** 범례 — 색 점(장식) + 이름 + 값 + 비율. 올리면 같은 칸이 고른다 */
export function Legend({
  rows,
  label,
  activeIndex,
  onActiveChange,
  ...rest
}: LegendProps) {
  return (
    <ul
      {...domProps(rest, "chart-legend")}
      aria-label={label}
      className="kui-chart-legend"
    >
      {rows.map((r, i) => (
        <li
          key={`${r.label}-${i}`}
          data-on={activeIndex === i || undefined}
          onPointerEnter={() => onActiveChange?.(i)}
          onPointerLeave={() => onActiveChange?.(null)}
        >
          <i
            aria-hidden="true"
            className="kui-chart-swatch"
            style={{ background: r.color ?? TONE_FILL[r.tone ?? "accent"] }}
          />
          <span className="kui-chart-legend-label">{r.label}</span>
          <b className="kui-chart-legend-value">
            {typeof r.value === "number" ? comma(r.value) : r.value}
          </b>
          {r.share !== undefined && (
            <span className="kui-chart-legend-share">{r.share}%</span>
          )}
        </li>
      ))}
    </ul>
  )
}

export type TipRow = { color: string; label: string; value: string }

/** 툴팁 — 그림 밖 div(읽지 않음). 기준점 위에 띄우고 패널 밖으로 나가지 않게 붙든다 */
export function ChartTip({
  x,
  y,
  width,
  title,
  rows,
}: {
  x: number
  y: number
  width: number
  title: string
  rows: TipRow[]
}) {
  const box = useRef<HTMLDivElement>(null)
  // 너비는 글에 맞춘다(줄을 꺾지 않음) — 그린 뒤 측정한 너비로 패널 안에
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    el.style.left = `${Math.max(0, Math.min(width - w, x - w / 2))}px`
    el.style.top = `${Math.max(0, y - h - 8)}px`
  })
  return (
    <div
      ref={box}
      aria-hidden="true"
      data-slot="chart-tip"
      className="kui-chart-tip"
    >
      <div className="kui-chart-tip-title">{title}</div>
      {rows.map((r) => (
        <div key={r.label} className="kui-chart-tip-row">
          <i className="kui-chart-swatch" style={{ background: r.color }} />
          <span>{r.label}</span>
          <b>{r.value}</b>
        </div>
      ))}
    </div>
  )
}
