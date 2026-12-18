"use client"

// 97 막대 — 인라인 SVG, 너비를 측정해 픽셀로 그린다(새 의존성 없음). 대런 어드민 charts/svg.tsx:234-376 · 복원-D:181-183
// 가로 그리드만 점선 3 3(0은 실선) · 위만 둥근 막대 5 · 막대 너비는 카테고리 너비의 0.6(최대 28) · 라벨은 뒤에서부터 솎음 · 고르면 밴드 + 나머지 0.4
import { useId, useRef, type PointerEvent } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import {
  barPath,
  cleanValue,
  comma,
  niceTicks,
  textWidth,
} from "./chart-math.ts"
import {
  ChartData,
  ChartTip,
  TONE_FILL,
  useChartFrame,
  type ChartTone,
} from "./ChartFrame.tsx"
import { useActive, useBox, useEnter } from "./use-chart.ts"

export const CHART_H = 224

export type BarDatum = {
  /** 축 글(짧게) — 날짜 축은 dateText(날, { style: "short", today }) 「10.12」(직접 만들지 않음) */
  label: string
  /** 툴팁 · 읽는 글(길게) — 없으면 label. 주 · 기간은 dateRangeText(처음, 끝, { style: "short", today }) 「11.16 - 11.22」 · 하루는 dateText(날) */
  range?: string
  value: number
  tone?: ChartTone
}

export type BarsProps = DomProps & {
  data: readonly BarDatum[]
  /** 툴팁의 값 이름 */
  name: string
  format?: (v: number) => string
  axis?: (v: number) => string
  /** 정수 눈금만 */
  isInteger?: boolean
  activeIndex?: number | null
  onActiveChange?: (i: number | null) => void
  /** 그림 영역 높이(px) — 기본 224. 너비는 부모. 단계 없이 수 하나(대시보드 한 칸에 맞출 때) */
  height?: number
}

const BAR_IN: Keyframe[] = [
  { transform: "scaleY(0)" },
  { transform: "scaleY(1)" },
]

export function Bars({
  data,
  name,
  format = comma,
  axis = format,
  isInteger = false,
  activeIndex,
  onActiveChange,
  height = CHART_H,
  ...rest
}: BarsProps) {
  const frame = useChartFrame("Bars")
  const wrap = useRef<HTMLDivElement>(null)
  const bars = useRef<SVGGElement>(null)
  const titleId = useId()
  const { w: width, fs, family } = useBox(wrap)
  const n = data.length
  const a = useActive(n, activeIndex, onActiveChange)
  useEnter(bars, BAR_IN, width > 0 && n > 0)
  if (!n) return <>{frame.empty ?? null}</>

  const values = data.map((d) => cleanValue(d.value, "Bars"))
  const ticks = niceTicks(Math.max(...values), 4, isInteger)
  const top = ticks[ticks.length - 1]
  const tw = (s: string) => textWidth(s, fs, family)
  const T = fs
  const B = fs * 2
  const L = Math.max(
    28,
    // 엔진마다 SVG 글이 측정한 너비보다 조금 넓다(파이어폭스 ~1px) — 5% 더
    Math.ceil(Math.max(...ticks.map((v) => tw(axis(v)))) * 1.05) + 10
  )
  const R = 4
  const iw = Math.max(0, width - L - R)
  const ih = Math.max(0, height - T - B)
  const slot = iw / n
  const bw = Math.min(28, slot * 0.6)
  const y = (v: number) => T + ih - (v / top) * ih
  const lw = Math.max(...data.map((d) => tw(d.label))) + 8
  const every = Math.max(1, Math.ceil(lw / Math.max(1, slot)))
  const act = a.active
  const cur = act !== null ? data[act] : undefined
  const at = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    const i = Math.floor((e.clientX - r.left - L) / slot)
    return i >= 0 && i < n ? i : null
  }
  const fill = (d: BarDatum) => TONE_FILL[d.tone ?? "accent"]

  return (
    <div
      {...domProps(rest, "bars")}
      ref={wrap}
      className="kui-chart-plot"
      style={{ height }}
    >
      {width > 0 && (
        <svg
          role="img"
          aria-labelledby={titleId}
          aria-describedby={frame.summaryId}
          width={width}
          height={height}
          className="kui-chart-svg"
          onPointerMove={(e) => e.pointerType === "mouse" && a.hover(at(e))}
          onPointerDown={(e) => a.press(at(e))}
          onPointerLeave={a.leave}
          {...a.bind}
        >
          <title id={titleId}>{frame.title}</title>
          {ticks.map((v) => (
            <g key={v} data-tick={v}>
              <line
                className="kui-chart-grid"
                x1={L}
                x2={width - R}
                y1={y(v)}
                y2={y(v)}
                strokeDasharray={v === 0 ? undefined : "3 3"}
              />
              <text
                className="kui-chart-axis"
                x={L - 8}
                y={y(v)}
                dy="0.32em"
                textAnchor="end"
              >
                {axis(v)}
              </text>
            </g>
          ))}
          {cur && act !== null && (
            <rect
              className="kui-chart-band"
              x={L + slot * act + 2}
              y={T}
              width={Math.max(0, slot - 4)}
              height={ih}
              rx={4}
            />
          )}
          <g ref={bars} className="kui-chart-grow">
            {data.map((d, i) =>
              values[i] > 0 ? (
                <path
                  key={i}
                  className="kui-chart-bar"
                  data-index={i}
                  d={barPath(
                    L + slot * i + (slot - bw) / 2,
                    y(values[i]),
                    bw,
                    (values[i] / top) * ih,
                    5
                  )}
                  fill={fill(d)}
                  opacity={act !== null && act !== i ? 0.4 : 1}
                />
              ) : null
            )}
          </g>
          {data.map((d, i) => {
            if (i % every !== (n - 1) % every) return null
            const half = tw(d.label) / 2
            const x = Math.max(
              half,
              Math.min(L + slot * i + slot / 2, width - half)
            )
            return (
              <text
                key={i}
                className="kui-chart-axis"
                data-label={i}
                x={x}
                y={height - fs / 2}
                textAnchor="middle"
              >
                {d.label}
              </text>
            )
          })}
        </svg>
      )}
      {cur && act !== null && width > 0 && (
        <ChartTip
          x={L + slot * act + slot / 2}
          y={y(values[act])}
          width={width}
          title={cur.range ?? cur.label}
          rows={[{ color: fill(cur), label: name, value: format(values[act]) }]}
        />
      )}
      <ChartData
        rows={data.map((d, i) => ({
          label: d.range ?? d.label,
          value: format(values[i]),
        }))}
      />
      <div aria-live="polite" className="kui-sr-only" data-slot="chart-live">
        {cur && act !== null
          ? `${cur.range ?? cur.label} ${format(values[act])}`
          : ""}
      </div>
    </div>
  )
}
