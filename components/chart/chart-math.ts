// 차트의 계산 — 눈금 · 막대 형태 · 곡선 · 고리 조각 · 글 너비. 대런 어드민 components/kit/charts/svg.tsx:43-85 · 복원-D:177-180

/** 값 — 음수 · NaN은 개발 때 던지고 운영에서는 0(05 40-32) */
export function cleanValue(v: number, where: string): number {
  if (Number.isFinite(v) && v >= 0) return v
  if (process.env.NODE_ENV !== "production")
    throw new Error(`${where}: 값은 0 이상의 수여야 합니다 — ${v}`)
  return 0
}

/** 눈금 — 간격은 max/count 이상인 1 · 2 · 2.5 · 5 × 10ⁿ 가운데 가장 작은 것, 간격 수는 max를 덮을 만큼 */
export function niceTicks(max: number, count = 4, integer = false): number[] {
  if (max <= 0) return Array.from({ length: count + 1 }, (_, i) => i)
  const raw = max / count
  const p = 10 ** Math.floor(Math.log10(raw))
  const found = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw)!
  // 개수(건수)는 소수 눈금을 두지 않는다
  const step = integer ? Math.max(1, Math.ceil(found)) : found
  const k = Math.max(2, Math.ceil(max / step))
  return Array.from({ length: k + 1 }, (_, i) => +(i * step).toPrecision(12))
}

/** 위만 둥근 막대(바닥은 각지게) */
export function barPath(x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h)
  return `M${x},${y + h}V${y + q}Q${x},${y} ${x + q},${y}H${x + w - q}Q${x + w},${y} ${x + w},${y + q}V${y + h}Z`
}

/** monotone 곡선 — Fritsch–Carlson(d3 curveMonotoneX) */
export function monotone(p: [number, number][]) {
  const n = p.length
  if (n < 2) return n ? `M${p[0][0]},${p[0][1]}` : ""
  const dx: number[] = []
  const m: number[] = []
  const t: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx[i] = p[i + 1][0] - p[i][0]
    m[i] = (p[i + 1][1] - p[i][1]) / dx[i]
  }
  t[0] = m[0]
  t[n - 1] = m[n - 2]
  for (let i = 1; i < n - 1; i++)
    t[i] =
      m[i - 1] * m[i] <= 0
        ? 0
        : (3 * (dx[i - 1] + dx[i])) /
          ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i])
  let d = `M${p[0][0]},${p[0][1]}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += `C${p[i][0] + h},${p[i][1] + t[i] * h} ${p[i + 1][0] - h},${p[i + 1][1] - t[i + 1] * h} ${p[i + 1][0]},${p[i + 1][1]}`
  }
  return d
}

/** 고리 조각 — 위(12시)에서 시계 방향. 한 바퀴면 끊김 없는 고리 */
export function arc(
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  a0: number,
  a1: number
) {
  const p = (r: number, a: number) =>
    `${cx + r * Math.sin(a)},${cy - r * Math.cos(a)}`
  if (a1 - a0 >= Math.PI * 2 - 1e-6)
    return (
      `M${cx},${cy - r1}A${r1},${r1} 0 1 1 ${cx},${cy + r1}A${r1},${r1} 0 1 1 ${cx},${cy - r1}Z` +
      `M${cx},${cy - r0}A${r0},${r0} 0 1 0 ${cx},${cy + r0}A${r0},${r0} 0 1 0 ${cx},${cy - r0}Z`
    )
  const big = a1 - a0 > Math.PI ? 1 : 0
  return `M${p(r1, a0)}A${r1},${r1} 0 ${big} 1 ${p(r1, a1)}L${p(r0, a1)}A${r0},${r0} 0 ${big} 0 ${p(r0, a0)}Z`
}

let probe: HTMLSpanElement | null = null
const widths = new Map<string, number>()
/** 글꼴이 바뀌면(늦게 온 글꼴) 측정한 너비를 버린다 */
export const forgetTextWidths = () => widths.clear()
/** 글 너비(px) — 숨은 span으로 측정한다(캔버스는 고정폭 숫자 tabular-nums를 모른다). 서버에서는 한글 1em · 그 밖 0.64em으로 어림 */
export function textWidth(text: string, size: number, family: string) {
  const key = `${size}|${family}|${text}`
  const hit = widths.get(key)
  if (hit !== undefined) return hit
  if (typeof document === "undefined")
    return [...text].reduce(
      (w, ch) => w + (/[\u3131-\uD7A3]/.test(ch) ? size : size * 0.64),
      0
    )
  if (!probe) {
    probe = document.createElement("span")
    probe.setAttribute("aria-hidden", "true")
    probe.style.cssText =
      "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;font-variant-numeric:tabular-nums;contain:layout"
    document.body.append(probe)
  }
  probe.style.fontSize = `${size}px`
  probe.style.fontFamily = family
  probe.textContent = text
  const w = probe.getBoundingClientRect().width
  widths.set(key, w)
  return w
}

/** 기본 값 텍스트 — 쉼표 */
export const comma = (v: number) => v.toLocaleString("ko-KR")
