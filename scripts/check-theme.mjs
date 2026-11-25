// 테마 검사(명세 01-테마 5) — ① 옮긴 생성 코드가 승인된 코드(research/견본/생성.mjs)와 값이 같은가 ② 고르지 않은 432색 × 두 모드에서 어색한 곳 0
// ③ 규칙을 하나씩 끄면 걸리는가(위반 주입을 늘 함께 돈다) ④ 굳힌 테마 넷 = 테마-값.json · 대비와 갈림 걸림 0 ⑤ 다크가 라이트의 역할을 모두 정하는가
// ⑥ createTheme의 덮기 · 이유 · 잘못된 씨앗
import { readFileSync } from "node:fs"

import { createTheme, themeToCss } from "../components/theme/create-theme.ts"
import { darrenAdmin, darrenWeb } from "../components/theme/darren.ts"
import { hex } from "../components/theme/color.ts"
import { SEEDS, generate, measure } from "../components/theme/generate.ts"
import { SEEDS as SEEDS0, make } from "../research/견본/생성.mjs"

const fail = []
const NAME = {
  rowh: "row-hover",
  "info-fg": "info-foreground",
  bandbg: "band-bg",
  "danger-fill-fg": "danger-fill-foreground",
}

// 시험 색 — 승인된 시험과 같은 묶음(15종 + 색상 36 × 밝기 · 채도 12)
const seeds = new Set(SEEDS0.map((x) => x[1]))
for (let h = 0; h < 360; h += 10)
  for (const [L, C] of [
    [0.12, 0.03],
    [0.18, 0.05],
    [0.24, 0.035],
    [0.3, 0.06],
    [0.42, 0.1],
    [0.5, 0.14],
    [0.58, 0.18],
    [0.66, 0.16],
    [0.74, 0.12],
    [0.84, 0.15],
    [0.9, 0.08],
    [0.55, 0.045],
  ])
    seeds.add(hex(L, C, h))
if (JSON.stringify(SEEDS) !== JSON.stringify(SEEDS0))
  fail.push("씨앗 15종이 승인된 목록과 다르다")

let same = 0
for (const s of seeds)
  for (const m of ["light", "dark"]) {
    const a = generate(s, m)
    const b = make(s, m, 2, true, "darren", 1)
    for (const [k, v] of Object.entries(b.vars)) {
      const mine = a.roles[NAME[k] ?? k]
      if (mine === v) same++
      else if (fail.length < 12)
        fail.push(`승인된 코드와 값이 다르다 — ${s} ${m} ${k}: ${mine} ≠ ${v}`)
    }
    if (a.problems.length && fail.length < 24)
      fail.push(
        `어색한 곳 — ${s} ${m}: ${a.problems.map((p) => p.join(" ")).join(" · ")}`
      )
    if (a.problems.length !== b.problems.length)
      fail.push(
        `잰 곳의 수가 다르다 — ${s} ${m} ${a.problems.length} ≠ ${b.problems.length}`
      )
  }

// 규칙을 끄면 실패해야 한다
const off = []
for (const rule of ["R2", "R3", "R6", "R7", "R8", "R12", "R13"]) {
  let bad = 0
  for (const s of seeds)
    for (const m of ["light", "dark"])
      if (generate(s, m, new Set([rule])).problems.length) bad++
  off.push(`${rule} ${bad}`)
  if (!bad)
    fail.push(`규칙 ${rule}을 꺼도 걸리는 것이 없다 — 검사가 지키지 않는다`)
}

// 굳힌 테마
const spec = JSON.parse(readFileSync("docs/명세/테마-값.json", "utf8"))
for (const [name, theme] of [
  ["web", darrenWeb],
  ["admin", darrenAdmin],
])
  for (const m of ["light", "dark"]) {
    const want = spec[`${name}-${m}`]
    for (const [k, v] of Object.entries(want))
      if (theme[m][k] !== v)
        fail.push(`굳힌 테마 ${name}-${m} ${k} ${theme[m][k]} ≠ ${v}`)
    // 대런 라이트 쪽 바탕은 흰색이라 「누르는 카드와 쪽」 등은 명세가 잰 문턱 그대로 — 걸리면 실패
    const bad = measure(theme[m], m)
    if (bad.length)
      fail.push(
        `굳힌 테마 ${name}-${m} 걸림 — ${bad.map((p) => p.join(" ")).join(" · ")}`
      )
  }

// createTheme · CSS
const t = createTheme({ seed: "#2d76c5" })
const css = themeToCss(t, { name: "x" })
if (!/@layer kriedombu\.theme/.test(css) || !/\[data-kui-theme="x"\]/.test(css))
  fail.push("themeToCss 꼴이 다르다")
if (Object.keys(t.light).join() !== Object.keys(t.dark).join())
  fail.push("다크에 빠진 역할이 있다")
const throws = (f, what) => {
  try {
    f()
    fail.push(`던져야 한다 — ${what}`)
  } catch {
    /* 맞다 */
  }
}
throws(() => createTheme({ seed: "red" }), "잘못된 씨앗")
throws(
  () => createTheme({ seed: "#2d76c5", overrides: { nope: "#000000" } }),
  "없는 역할"
)
throws(
  () => createTheme({ seed: "#2d76c5", overrides: { muted: "#cccccc" } }),
  "대비에 걸리는 덮기"
)
const ok = createTheme({
  seed: "#2d76c5",
  overrides: { muted: { light: "#cccccc" } },
  allow: { muted: "시험" },
})
if (!themeToCss(ok).includes("통과 muted — 시험"))
  fail.push("덮은 이유가 결과에 남지 않는다")
throws(
  () => themeToCss({ light: { a: "#000000" }, dark: {} }),
  "다크에 없는 역할"
)

if (fail.length) {
  console.error(
    `테마 검사 실패 ${fail.length}건\n- ${fail.slice(0, 40).join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `테마 검사 통과 — 씨앗 ${seeds.size} × 2 · 같은 값 ${same} · 어색한 곳 0 · 규칙을 끄면 걸리는 벌(${off.join(" · ")}) · 굳힌 테마 4`
)
