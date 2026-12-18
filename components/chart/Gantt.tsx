"use client"

// 99-2 Gantt — 작업마다 시작 · 끝을 시간 눈금 위 가로 막대로(명세 40의 99-2). 진짜 표 — 행 헤더 = 작업 이름 · 칸 = 시작 · 종료 · 진행(글) · 마지막 칸 = 눈금 · 막대(장식)
// 근거: Carbon 간트 지침(작업 정보 열 + 막대) · Ant Design Charts / AntV 간트 예제(작업 20개 이하) · APG grid(편집 · 상호작용이 없으면 표로 충분 — 추정) ·
// WCAG 1.4.1(막대 · 색만으로 뜻을 전하지 않음 — 날짜 · 진행이 글). 숨은 표 대신 보이는 표 자체가 값을 읽힘(ChartData와 같은 W3C WAI Complex Images 「자료 표」)
// 눈금 단위는 기간 길이로 저절로(31일까지 일 · 182일까지 주 · 넘으면 달) · 좁으면 가로 스크롤(ScrollShadow — 넘칠 때만 Tab). 종속선 · 끌어 편집 · 오늘 선 없음
import type { CSSProperties } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { ScrollShadow } from "../layout/ScrollShadow.tsx"
import { EmptyValue } from "../text/Num.tsx"
import { cleanValue } from "./chart-math.ts"
import { TONE_FILL, useChartFrame, type ChartTone } from "./ChartFrame.tsx"

/** 기계가 읽는 날(ISO 2026-12-01 — 앞 10자만 씀)과 보이는 글(「12.01」 — 앱이 만듦) — 46 Timeline의 `at`과 같은 모양 */
export type GanttDate = { dateTime: string; text: string }

export type GanttRow = {
  id: string
  /** 작업 이름(행 헤더) — 짧게 */
  label: string
  start: GanttDate
  /** 끝 날 — 그날까지 포함 */
  end: GanttDate
  /** 진행(0-100) — 막대 안 채움 + 「60%」. 없으면 막대를 다 채움 */
  progress?: number
  /** 뜻이 있는 막대만(97과 같음) — 기본 강조색 */
  tone?: ChartTone
}

export type GanttProps = DomProps & {
  /** 작업 — 20개 이하(AntV 간트 예제) */
  rows: readonly GanttRow[]
  /** 눈금 처음 날(ISO) — 없으면 가장 이른 시작을 눈금 단위의 처음(주는 월요일 · 달은 1일)으로 내림 */
  from?: string
  /** 눈금 끝 날(ISO · 포함) — 없으면 가장 늦은 끝을 눈금 단위의 끝으로 올림 */
  to?: string
}

export type GanttUnit = "day" | "week" | "month"

const DAY = 864e5

/** ISO 날을 날 수로(UTC — 시간대와 상관없음). 꼴이 틀리면 개발 때 던지고 운영에서는 NaN(그 막대를 그리지 않음) */
function dayOf(iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY
  if (process.env.NODE_ENV !== "production")
    throw new Error(`Gantt: 날짜는 ISO(2026-12-01)로 씁니다 — ${iso}`)
  return NaN
}

const parts = (d: number) => {
  const t = new Date(d * DAY)
  return {
    y: t.getUTCFullYear(),
    m: t.getUTCMonth() + 1,
    d: t.getUTCDate(),
    /** 0 = 일요일 */
    w: t.getUTCDay(),
  }
}
const pad = (n: number) => String(n).padStart(2, "0")

/** 기간 길이(날 수)로 눈금 단위 — 칸이 너무 많거나 적지 않게(일 31 · 주 26 · 그 위는 달) */
export function ganttUnit(days: number): GanttUnit {
  return days <= 31 ? "day" : days <= 182 ? "week" : "month"
}

const startOf = (d: number, unit: GanttUnit) => {
  const p = parts(d)
  if (unit === "week") return d - ((p.w + 6) % 7)
  if (unit === "month") return Date.UTC(p.y, p.m - 1, 1) / DAY
  return d
}
const endOf = (d: number, unit: GanttUnit) => {
  const p = parts(d)
  if (unit === "week") return d + ((7 - p.w) % 7)
  if (unit === "month") return Date.UTC(p.y, p.m, 0) / DAY
  return d
}

export type GanttTick = { at: number; label: string }

/** 두 줄 눈금(큰 단위 위 · 작은 단위 아래 — 간트 도구의 두 단 시간 눈금). 위 줄은 기간 처음과 큰 단위가 바뀌는 곳에만 —
 *  일: 위 「2026.12」(달) · 아래 「1」 「2」 … / 주: 위 「2026」(해) · 아래 월요일 「12.07」 / 달: 위 「2026」(해) · 아래 「12월」 */
export function ganttTicks(
  from: number,
  to: number,
  unit: GanttUnit,
  month: (m: number) => string
): { major: GanttTick[]; minor: GanttTick[] } {
  const major: GanttTick[] = []
  const minor: GanttTick[] = []
  // 위 줄 — 처음은 늘 · 다음은 큰 단위의 처음(일 단위는 1일 · 나머지는 1월 1일)
  const big = (d: number, first: boolean) => {
    const p = parts(d)
    if (unit === "day") {
      if (first || p.d === 1) major.push({ at: d, label: `${p.y}.${pad(p.m)}` })
    } else if (first || (p.m === 1 && p.d <= (unit === "week" ? 7 : 1)))
      major.push({ at: d, label: String(p.y) })
  }
  if (unit === "day") {
    for (let d = from; d <= to; d++) {
      big(d, d === from)
      minor.push({ at: d, label: String(parts(d).d) })
    }
  } else if (unit === "week") {
    big(from, true)
    for (let d = from + ((8 - parts(from).w) % 7); d <= to; d += 7) {
      const p = parts(d)
      if (d !== from) big(d, false)
      minor.push({ at: d, label: `${pad(p.m)}.${pad(p.d)}` })
    }
  } else {
    big(from, true)
    const p0 = parts(from)
    for (let i = p0.d === 1 ? 0 : 1; ; i++) {
      const d = Date.UTC(p0.y, p0.m - 1 + i, 1) / DAY
      if (d > to) break
      if (d !== from) big(d, false)
      minor.push({ at: d, label: month(parts(d).m) })
    }
  }
  return { major, minor }
}

/** 눈금 한 칸의 최소 너비 — 아래 줄 글 「31」 · 「12.07」 · 「12월」이 들어가는 간격 토큰(넘치면 가로 스크롤) */
const UNIT_W: Record<GanttUnit, { days: number; w: string }> = {
  day: { days: 1, w: "var(--kui-space-6)" },
  week: { days: 7, w: "var(--kui-space-8)" },
  month: { days: 365.25 / 12, w: "var(--kui-space-9)" },
}

const clamp = (v: number) => Math.max(0, Math.min(1, v))

export function Gantt({ rows, from, to, ...rest }: GanttProps) {
  const frame = useChartFrame("Gantt")
  const c = useCopy().gantt
  if (!rows.length) return <>{frame.empty ?? null}</>

  const spans = rows.map((r) => {
    const s = dayOf(r.start.dateTime)
    const e = dayOf(r.end.dateTime)
    if (e < s && process.env.NODE_ENV !== "production")
      throw new Error(
        `Gantt: 「${r.label}」의 끝(${r.end.dateTime})이 시작(${r.start.dateTime})보다 앞입니다`
      )
    return [s, Math.max(s, e)] as const
  })
  const ok = spans.filter(([s, e]) => Number.isFinite(s + e))
  const lo = from
    ? dayOf(from)
    : Math.min(...ok.map(([s]) => s), Number.POSITIVE_INFINITY)
  const hi = to ? dayOf(to) : Math.max(...ok.map(([, e]) => e), lo)
  const unit = ganttUnit(Math.max(1, hi - lo + 1))
  const f = from ? lo : startOf(lo, unit)
  const t = Math.max(f, to ? hi : endOf(hi, unit))
  const span = t - f + 1
  const { major, minor: ticks } = Number.isFinite(span)
    ? ganttTicks(f, t, unit, c.month)
    : { major: [], minor: [] }
  const x = (d: number) => clamp((d - f) / span)
  const hasProgress = rows.some((r) => r.progress !== undefined)
  const scaleW = `calc(${(span / UNIT_W[unit].days).toFixed(2)} * ${UNIT_W[unit].w})`

  return (
    <div {...domProps(rest, "gantt")} className="kui-gantt" data-unit={unit}>
      <ScrollShadow orientation="horizontal" size={24} label={frame.title}>
        <table className="kui-gantt-table" aria-describedby={frame.summaryId}>
          <caption className="kui-sr-only">{frame.title}</caption>
          <thead>
            <tr>
              <th scope="col">{c.task}</th>
              <th scope="col">{c.start}</th>
              <th scope="col">{c.end}</th>
              {hasProgress && (
                <th scope="col" className="kui-gantt-num">
                  {c.progress}
                </th>
              )}
              <th scope="col" className="kui-gantt-lane">
                <span className="kui-sr-only">{c.schedule}</span>
                <span
                  aria-hidden="true"
                  data-slot="gantt-scale"
                  className="kui-gantt-scale"
                  style={{ minWidth: scaleW }}
                >
                  <span className="kui-gantt-row">
                    {major.map((k) => (
                      <span
                        key={k.at}
                        className="kui-gantt-major"
                        style={{ "--_x": x(k.at) } as CSSProperties}
                      >
                        {k.label}
                      </span>
                    ))}
                  </span>
                  <span className="kui-gantt-row">
                    {ticks.map((k) => (
                      <span
                        key={k.at}
                        className="kui-gantt-tick"
                        style={{ "--_x": x(k.at) } as CSSProperties}
                      >
                        {k.label}
                      </span>
                    ))}
                  </span>
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const [s, e] = spans[i]
              const a = x(s)
              const b = x(e + 1)
              const p =
                r.progress === undefined
                  ? undefined
                  : Math.round(Math.min(100, cleanValue(r.progress, "Gantt")))
              return (
                <tr key={r.id}>
                  <th scope="row">{r.label}</th>
                  <td>
                    <time dateTime={r.start.dateTime}>{r.start.text}</time>
                  </td>
                  <td>
                    <time dateTime={r.end.dateTime}>{r.end.text}</time>
                  </td>
                  {hasProgress && (
                    <td className="kui-gantt-num">
                      {p === undefined ? <EmptyValue /> : `${p}%`}
                    </td>
                  )}
                  <td className="kui-gantt-lane">
                    <span aria-hidden="true" className="kui-gantt-track">
                      {ticks.map((k) =>
                        k.at > f ? (
                          <span
                            key={k.at}
                            className="kui-gantt-grid"
                            style={{ "--_x": x(k.at) } as CSSProperties}
                          />
                        ) : null
                      )}
                      {b > a && (
                        <span
                          data-slot="gantt-bar"
                          data-progress={p}
                          className="kui-gantt-bar"
                          style={
                            {
                              "--_s": a,
                              "--_w": b - a,
                              "--_p": p === undefined ? 1 : p / 100,
                              "--_c": TONE_FILL[r.tone ?? "accent"],
                            } as CSSProperties
                          }
                        >
                          <span className="kui-gantt-done" />
                        </span>
                      )}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </ScrollShadow>
    </div>
  )
}
