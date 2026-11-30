// 99 맛 그래프(육각형) — svg 하나, 선택 · 툴팁 · 초점 없음. 견본:75(대런에 없음). 서버 컴포넌트에서도 쓴다
// 격자 1/3 · 2/3 · 1(border) · 값 선 2 accent + 칠 0.2 · 축 이름 --x foreground · 이름은 값을 모두 읽음
// 3-8축(6이 아니면 개발 경고) · 값은 0-1로 자름 · 긴 이름은 줄바꿈 · 폭은 부모까지 줄어듦(05 40-35)
// 값 영역은 처음 그려질 때 · 값이 바뀔 때 가운데에서 펼쳐짐 — 다른 차트의 들어옴과 같은 0.42초 · cubic-bezier(.2, .8, .2, 1)(CSS 키프레임 ·
// 값이 바뀌면 key로 다시 붙여 다시 펼침 · 서버 그림에서도 같음 · 움직임 줄이기면 없음 · W2 D2 99)
import { domProps, type DomProps } from "../core/dom-props.ts"

export type RadarDatum = { label: string; value: number }

export type RadarChartProps = DomProps & {
  /** 값 0-1 · 여섯 축 */
  data: readonly RadarDatum[]
  /** 그래프 이름 */
  label: string
  /** 읽는 값 — 기본은 100을 곱한 정수 */
  formatValue?: (v: number) => string
}

/** 격자 반지름(px) · 축 이름 자리 · 줄바꿈 폭(em) · 셈에 쓰는 글자 크기(--x의 큰 값) */
const R = 78
const LR = 96
const WRAP = 4
const FS = 14
const LH = 1.3

const clamp = (v: number) =>
  Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0
const emOf = (s: string) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힣]/.test(ch) ? 1 : 0.6), 0)

/** 이름을 WRAP em 줄로 — 낱말 사이에서 먼저, 안 되면 글자에서 */
export function wrapLabel(text: string): string[] {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(/(\s+)/)) {
    if (!word) continue
    if (emOf(line + word) <= WRAP) {
      line += word
      continue
    }
    if (line.trim()) lines.push(line.trim())
    line = ""
    for (const ch of word.trimStart()) {
      if (emOf(line + ch) > WRAP && line) {
        lines.push(line)
        line = ""
      }
      line += ch
    }
  }
  if (line.trim()) lines.push(line.trim())
  return lines.length ? lines : [""]
}

export function RadarChart({
  data,
  label,
  formatValue = (v) => String(Math.round(v * 100)),
  ...rest
}: RadarChartProps) {
  const n = data.length
  // 3-8축을 받고 6이 아니면 개발 때 알림. 3 아래는 다각형이 되지 않아 그리지 않는다
  if (process.env.NODE_ENV !== "production" && n !== 6)
    console.warn(`RadarChart: 축은 3-8개 · 여섯을 권합니다 — ${n}`)
  if (n < 3) return null
  const values = data.map((d) => clamp(d.value))
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2
  const pt = (r: number, i: number) =>
    [r * Math.cos(angle(i)), r * Math.sin(angle(i))] as const
  const poly = (f: (i: number) => number) =>
    data.map((_, i) => pt(f(i), i).join(",")).join(" ")
  const labels = data.map((d, i) => {
    const [x, y] = pt(LR, i)
    const c = Math.cos(angle(i))
    const s = Math.sin(angle(i))
    const anchor: "middle" | "start" | "end" =
      Math.abs(c) < 0.2 ? "middle" : c > 0 ? "start" : "end"
    const lines = wrapLabel(d.label)
    const h = lines.length * LH * FS
    // 위쪽 이름은 위로 쌓고, 아래쪽은 아래로, 옆은 가운데에 맞춘다
    const top =
      s < -0.2 ? y - h + FS : s > 0.2 ? y + FS * 0.8 : y - h / 2 + FS * 0.8
    const w = Math.max(...lines.map(emOf)) * FS
    const x0 = anchor === "middle" ? x - w / 2 : anchor === "start" ? x : x - w
    return { x, top, anchor, lines, box: [x0, top - FS, x0 + w, top - FS + h] }
  })
  const pad = 4
  const minX = Math.min(-R, ...labels.map((l) => l.box[0])) - pad
  const maxX = Math.max(R, ...labels.map((l) => l.box[2])) + pad
  const minY = Math.min(-R, ...labels.map((l) => l.box[1])) - pad
  const maxY = Math.max(R, ...labels.map((l) => l.box[3])) + pad
  const w = Math.ceil(maxX - minX)
  const h = Math.ceil(maxY - minY)
  const zero = values.every((v) => v === 0)
  return (
    <svg
      {...domProps(rest)}
      data-slot="radar-chart"
      role="img"
      aria-label={`${label}: ${data
        .map((d, i) => `${d.label} ${formatValue(values[i])}`)
        .join(", ")}`}
      viewBox={`${minX} ${minY} ${w} ${h}`}
      width={w}
      height={h}
      className="kui-radar"
    >
      {[1 / 3, 2 / 3, 1].map((f) => (
        <polygon
          key={f}
          className="kui-chart-grid"
          points={poly(() => R * f)}
        />
      ))}
      {data.map((_, i) => {
        const [x, y] = pt(R, i)
        return (
          <line
            key={i}
            className="kui-chart-grid"
            x1={0}
            y1={0}
            x2={x}
            y2={y}
          />
        )
      })}
      <polygon
        key={values.join(",")}
        className="kui-radar-value"
        data-slot="radar-value"
        points={poly((i) => R * values[i])}
      />
      {zero && <circle className="kui-radar-dot" cx={0} cy={0} r={3} />}
      {labels.map((l, i) => (
        <text
          key={i}
          className="kui-radar-label"
          x={l.x}
          y={l.top}
          textAnchor={l.anchor}
        >
          {l.lines.map((line, j) => (
            <tspan key={j} x={l.x} dy={j ? `${LH}em` : 0}>
              {line}
            </tspan>
          ))}
        </text>
      ))}
    </svg>
  )
}
