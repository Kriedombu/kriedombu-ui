// 색 계산 — OKLab · HCT · 대비. 값과 식은 승인된 팔레트 코드(research/데모/생성.mjs)를 그대로 옮겼다
import {
  Hct,
  argbFromHex,
  hexFromArgb,
} from "@material/material-color-utilities"

type V3 = [number, number, number]

const rgb = (h: string): V3 =>
  [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as V3
const lin = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
const gam = (c: number) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055
const lab3 = ([r, g, b]: V3): V3 => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459083 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

export const lab = (h: string): V3 => lab3(rgb(h).map(lin) as V3)
/** [밝기, 채도, 색상] — OKLCH */
export const lch = (h: string): V3 => {
  const [L, a, b] = lab(h)
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360]
}
const raw = (L: number, C: number, H: number): V3 => {
  const a = C * Math.cos((H * Math.PI) / 180)
  const b = C * Math.sin((H * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}
/** sRGB 밖이면 색상과 밝기를 지키고 채도만 줄인다 */
export const hex = (L0: number, C: number, H: number): string => {
  const L = Math.min(1, Math.max(0, L0))
  let c = C
  for (let i = 0; i < 60; i++) {
    const v = raw(L, c, H)
    if (v.every((x) => x >= -0.0005 && x <= 1.0005)) break
    c *= 0.96
  }
  return (
    "#" +
    raw(L, c, H)
      .map((x) =>
        Math.round(Math.min(1, Math.max(0, gam(Math.max(0, x)))) * 255)
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  )
}
const Y = (h: string) => {
  const [r, g, b] = rgb(h).map(lin)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** 명암비(WCAG) */
export const contrast = (a: string, b: string) => {
  const x = Y(a)
  const y = Y(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
// 색각 이상 흉내(Machado 2009 · 심함)
const CVD = {
  p: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  d: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
}
/** 두 색의 거리 — OKLab × 100. kind를 주면 그 색각에서 */
export const distance = (a: string, b: string, kind?: "p" | "d") => {
  const f = (h: string): V3 => {
    const v = rgb(h).map(lin) as V3
    return kind
      ? lab3(
          CVD[kind].map((r) =>
            Math.min(1, Math.max(0, r[0] * v[0] + r[1] * v[1] + r[2] * v[2]))
          ) as V3
        )
      : lab3(v)
  }
  const x = f(a)
  const y = f(b)
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}
/** 바탕들 모두와 명암비가 t 이상이 될 때까지 밝기를 옮긴다 */
export const until = (h: string, bgs: string[], t: number, up?: boolean) => {
  const [L0, C, H] = lch(h)
  let L = L0
  let x = h
  for (
    let i = 0;
    i < 500 && Math.min(...bgs.map((b) => contrast(x, b))) < t;
    i++
  ) {
    L += up ? 0.002 : -0.002
    if (L < 0.05 || L > 0.995) break
    x = hex(L, C, H)
  }
  return x
}
/** [색상, 채도, 톤] — 머티리얼 HCT */
export const hct = (h: string): V3 => {
  const x = Hct.fromInt(argbFromHex(h))
  return [x.hue, x.chroma, x.tone]
}
export const fromHct = (h: number, c: number, t: number) =>
  hexFromArgb(Hct.from(h, c, t).toInt())
