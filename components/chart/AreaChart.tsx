"use client"

// 98 영역 차트 — 97과 같은 템플릿 · 너비 측정 · 키 · 툴팁. 대런 어드민 charts/svg.tsx:379-528
// 선 2 accent + 위에서 아래로 옅어지는 칠(0.28 → 0) · 점은 고른 데이터 포인트에만(점이 하나면 점만 — 05 40-34)
// 비교 시리즈(compare) — 칠 없는 점선 · muted · 지금 선 아래(Polaris Viz isComparison · Carbon Charts 「그라디언트는 시리즈 하나일 때만」)
import { useId, useRef, type PointerEvent } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps } from "../core/dom-props.ts"
import {
  cleanValue,
  comma,
  monotone,
  niceTicks,
  textWidth,
} from "./chart-math.ts"
import { CHART_H, type BarsProps } from "./Bars.tsx"
import {
  ChartData,
  ChartTip,
  DOTTED,
  Legend,
  useChartFrame,
} from "./ChartFrame.tsx"
import { useActive, useBox, useEnter } from "./use-chart.ts"

/** 점 — label · range는 Bars와 같음(날짜 축은 dateText(날, { style: "short", today }) · 툴팁은 dateText(날)) */
export type AreaDatum = { label: string; range?: string; value: number }
export type AreaChartProps = Omit<BarsProps, "data"> & {
  data: readonly AreaDatum[]
  /** 비교 시리즈(지난 기간 등) — 같은 순번끼리 짝(data보다 길면 넘치는 점은 그리지 않음). 칠 없는 점선 · muted로 지금 선 아래에.
   *  있으면 선 모양 범례 · 툴팁 두 줄 · 숨은 표 「기간 · 값 · 비교 기간 · 비교 값」 */
  compare?: { name: string; data: readonly AreaDatum[] }
}

const AREA_IN: Keyframe[] = [
  { opacity: 0, transform: "translateY(8px)" },
  { opacity: 1, transform: "none" },
]

export function AreaChart({
  data,
  name,
  format = comma,
  axis = format,
  isInteger = false,
  activeIndex,
  onActiveChange,
  height = CHART_H,
  compare,
  ...rest
}: AreaChartProps) {
  const frame = useChartFrame("AreaChart")
  const copy = useCopy()
  const wrap = useRef<HTMLDivElement>(null)
  const layer = useRef<SVGGElement>(null)
  const titleId = useId()
  const grad = `g${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const { w: width, fs, family } = useBox(wrap)
  const n = data.length
  const a = useActive(n, activeIndex, onActiveChange)
  useEnter(layer, AREA_IN, width > 0 && n > 0)
  if (!n) return <>{frame.empty ?? null}</>

  const values = data.map((d) => cleanValue(d.value, "AreaChart"))
  const cdata = compare?.data.slice(0, n) ?? []
  const cvalues = cdata.map((d) => cleanValue(d.value, "AreaChart"))
  const ticks = niceTicks(Math.max(...values, ...cvalues), 4, isInteger)
  const top = ticks[ticks.length - 1]
  const tw = (s: string) => textWidth(s, fs, family)
  const T = fs
  const B = fs * 2
  const L = Math.max(
    28,
    // 엔진마다 SVG 글이 측정한 너비보다 조금 넓다(파이어폭스 ~1px) — 5% 더
    Math.ceil(Math.max(...ticks.map((v) => tw(axis(v)))) * 1.05) + 10
  )
  const R = 8
  const iw = Math.max(0, width - L - R)
  const ih = Math.max(0, height - T - B)
  const x = (i: number) => L + (n === 1 ? iw / 2 : (iw * i) / (n - 1))
  const y = (v: number) => T + ih - (v / top) * ih
  const pts = values.map((v, i) => [x(i), y(v)] as [number, number])
  const line = n > 1 ? monotone(pts) : ""
  const area = line && `${line}L${x(n - 1)},${T + ih}L${x(0)},${T + ih}Z`
  const cline =
    cvalues.length > 1
      ? monotone(cvalues.map((v, i) => [x(i), y(v)] as [number, number]))
      : ""
  const step = n > 1 ? iw / (n - 1) : iw
  const lw = Math.max(...data.map((d) => tw(d.label))) + 8
  const every = Math.max(1, Math.ceil(lw / Math.max(1, step)))
  const act = a.active
  const cur = act !== null ? data[act] : undefined
  const ccur = act !== null ? cdata[act] : undefined
  const ckey = "var(--muted)"
  const at = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    if (n === 1) return 0
    const i = Math.round(((e.clientX - r.left - L) / iw) * (n - 1))
    return Math.max(0, Math.min(n - 1, i))
  }

  return (
    <>
      <div
        {...domProps(rest, "area-chart")}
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
            <defs>
              <linearGradient id={grad} x1="0" x2="0" y1="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--accent)"
                  stopOpacity={0.28}
                />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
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
            {act !== null && (
              <line
                className="kui-chart-cursor"
                x1={x(act)}
                x2={x(act)}
                y1={T}
                y2={T + ih}
              />
            )}
            <g ref={layer}>
              {cline && (
                <path
                  className="kui-chart-compare"
                  data-slot="chart-compare"
                  d={cline}
                  strokeDasharray={DOTTED}
                />
              )}
              {cvalues.length === 1 && (
                <circle
                  className="kui-chart-compare-dot"
                  data-slot="chart-compare"
                  cx={x(0)}
                  cy={y(cvalues[0])}
                  r={3.5}
                />
              )}
              {area && (
                <path
                  className="kui-chart-area"
                  d={area}
                  fill={`url(#${grad})`}
                />
              )}
              {line && <path className="kui-chart-line" d={line} />}
            </g>
            {act !== null && ccur && (
              <circle
                className="kui-chart-compare-dot"
                data-slot="chart-compare-dot"
                cx={x(act)}
                cy={y(cvalues[act])}
                r={3.5}
              />
            )}
            {(n === 1 || act !== null) && (
              <circle
                className="kui-chart-dot"
                data-slot="chart-dot"
                cx={x(act ?? 0)}
                cy={y(values[act ?? 0])}
                r={4.5}
              />
            )}
            {data.map((d, i) =>
              i % every === (n - 1) % every ? (
                <text
                  key={i}
                  className="kui-chart-axis"
                  data-label={i}
                  x={x(i)}
                  y={height - fs / 2}
                  textAnchor={
                    n === 1
                      ? "middle"
                      : i === 0
                        ? "start"
                        : i === n - 1
                          ? "end"
                          : "middle"
                  }
                >
                  {d.label}
                </text>
              ) : null
            )}
          </svg>
        )}
        {cur && act !== null && width > 0 && (
          <ChartTip
            x={x(act)}
            y={y(values[act])}
            width={width}
            title={cur.range ?? cur.label}
            rows={[
              {
                color: "var(--accent)",
                label: name,
                value: format(values[act]),
                line: compare && "solid",
              },
              ...(compare && ccur
                ? [
                    {
                      color: ckey,
                      label: `${compare.name} · ${ccur.range ?? ccur.label}`,
                      value: format(cvalues[act]),
                      line: "dotted" as const,
                    },
                  ]
                : []),
            ]}
          />
        )}
        <ChartData
          head={
            compare && [
              copy.chart.period,
              name,
              `${compare.name} ${copy.chart.period}`,
              compare.name,
            ]
          }
          rows={data.map((d, i) => ({
            label: d.range ?? d.label,
            value: format(values[i]),
            more: compare && [
              cdata[i] ? (cdata[i].range ?? cdata[i].label) : "",
              cdata[i] ? format(cvalues[i]) : "",
            ],
          }))}
        />
        <div aria-live="polite" className="kui-sr-only" data-slot="chart-live">
          {cur && act !== null
            ? `${cur.range ?? cur.label} ${format(values[act])}` +
              (compare && ccur
                ? `, ${compare.name} ${ccur.range ?? ccur.label} ${format(cvalues[act])}`
                : "")
            : ""}
        </div>
      </div>
      {/* 범례는 그림 상자(높이 고정) 밖 아래 — 비교 시리즈가 있을 때만 */}
      {compare && (
        <Legend
          label={`${frame.title} ${copy.chart.legend}`}
          rows={[
            { label: name, line: "solid" },
            { label: compare.name, line: "dotted", color: ckey },
          ]}
        />
      )}
    </>
  )
}
