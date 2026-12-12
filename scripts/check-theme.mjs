// 테마 검사(명세 01-테마 5) — ① 옮긴 생성 코드가 승인된 코드(research/데모/생성.mjs)와 값이 같은가 ② 고르지 않은 432색 × 두 모드에서 어색한 곳 0
// ③ 규칙을 하나씩 끄면 걸리는가(위반 주입을 늘 함께 돈다) ④ 프리셋 테마 넷 = 테마-값.json · 대비와 갈림 걸림 0 ⑤ 다크가 라이트의 역할을 모두 정하는가
// ⑥ createTheme의 오버라이드 · 이유 · 잘못된 시드
// ⑦ 89 시드 색 자리 표시자(D9 결정 115): 역할 쌍의 수 = 해시의 색 수(components/photo/tone.ts) · 프리셋 테마 · 뽑은 테마가 모두 같은 값(placeholder.ts) ·
//    글이 바탕 위 4.5:1 이상(라이트 · 다크 — WCAG 1.4.3) · 시드 세트마다 색이 고르게(웹 보일러플레이트 check-tokens 0절과 같은 기준 —
//    세트마다 시드 48 · 모든 색이 나오고 한 색이 고른 몫의 두 배 이하. 세트: 13자리 체크 숫자 형식 · 「항목 n」 · it-NN)
// ⑧ 반전 패널(누락 기능 G12-5 · components/theme/inverse.ts): 모든 테마(뽑은 447 · 굳힌 넷)에 역할 다섯 · 라이트에서 짙고(밝기 0.5 아래) 다크에서 옅음(0.5 위) ·
//    대비(글 · 보조 글 · 링크 4.5 · 포커스 3)는 measure가 측정함(위 ① ④의 「어색한 곳 0」) · 덮은 본문을 따라 다시 고름
// ⑨ themeToCss 선택자(누락 기능 G12-2 · 3): 이름 없는 기본은 그대로 · root를 주면 루트와 스코프 두 형식 · 이름 테마의 조상 다크 형식은 라이트 표시를 거름 ·
//    root 형식이 틀리거나 name과 함께면 던짐 · extra는 모드마다 같은 블록에
import { readFileSync } from "node:fs"

import { createTheme, themeToCss } from "../components/theme/create-theme.ts"
import { darrenAdmin, darrenWeb } from "../components/theme/darren.ts"
import { hex } from "../components/theme/color.ts"
import { SEEDS, generate, measure } from "../components/theme/generate.ts"
import {
  PLACEHOLDER_SCALES,
  placeholderRoles,
} from "../components/theme/placeholder.ts"
import { contrast, lch } from "../components/theme/color.ts"
import { INVERSE_ROLES } from "../components/theme/inverse.ts"
import { photoTone, TONE_COUNT } from "../components/photo/tone.ts"
import { SEEDS as SEEDS0, make } from "../research/데모/생성.mjs"

const fail = []
const NAME = {
  rowh: "row-hover",
  "info-fg": "info-foreground",
  bandbg: "band-bg",
  "danger-fill-fg": "danger-fill-foreground",
}

// 테스트 색 — 승인된 테스트와 같은 세트(15종 + 색상 36 × 밝기 · 채도 12)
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
  fail.push("시드 15종이 승인된 목록과 다르다")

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

// 프리셋 테마
const spec = JSON.parse(readFileSync("docs/명세/테마-값.json", "utf8"))
for (const [name, theme] of [
  ["web", darrenWeb],
  ["admin", darrenAdmin],
])
  for (const m of ["light", "dark"]) {
    const want = spec[`${name}-${m}`]
    for (const [k, v] of Object.entries(want))
      if (theme[m][k] !== v)
        fail.push(`프리셋 테마 ${name}-${m} ${k} ${theme[m][k]} ≠ ${v}`)
    // 대런 라이트 쪽 바탕은 흰색이라 「누르는 카드와 쪽」 등은 명세가 측정한 임계값 그대로 — 걸리면 실패
    const bad = measure(theme[m], m)
    if (bad.length)
      fail.push(
        `프리셋 테마 ${name}-${m} 걸림 — ${bad.map((p) => p.join(" ")).join(" · ")}`
      )
  }

// createTheme · CSS
const t = createTheme({ seed: "#2d76c5" })
const css = themeToCss(t, { name: "x" })
if (!/@layer kriedombu\.theme/.test(css) || !/\[data-kui-theme="x"\]/.test(css))
  fail.push("themeToCss 형식이 다르다")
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
throws(() => createTheme({ seed: "red" }), "잘못된 시드")
throws(
  () => createTheme({ seed: "#2d76c5", overrides: { nope: "#000000" } }),
  "없는 역할"
)
throws(
  () => createTheme({ seed: "#2d76c5", overrides: { muted: "#cccccc" } }),
  "대비에 걸리는 오버라이드"
)
const ok = createTheme({
  seed: "#2d76c5",
  overrides: { muted: { light: "#cccccc" } },
  allow: { muted: "테스트" },
})
if (!themeToCss(ok).includes("통과 muted — 테스트"))
  fail.push("덮은 이유가 결과에 남지 않는다")
throws(
  () => themeToCss({ light: { a: "#000000" }, dark: {} }),
  "다크에 없는 역할"
)

// ⑧ 반전 패널
let inverseThemes = 0
for (const [name, pair] of [
  ["굳힌 web", darrenWeb],
  ["굳힌 admin", darrenAdmin],
  ...[...seeds].map((s) => [
    `뽑은 ${s}`,
    { light: generate(s, "light").roles, dark: generate(s, "dark").roles },
  ]),
]) {
  inverseThemes++
  for (const m of ["light", "dark"]) {
    const r = pair[m]
    const miss = INVERSE_ROLES.filter((k) => !r[k])
    if (miss.length) {
      fail.push(`반전 서피스 역할이 없다 — ${name} ${m}: ${miss.join(", ")}`)
      continue
    }
    const L = lch(r.inverse)[0]
    if (m === "light" ? L >= 0.5 : L <= 0.5)
      fail.push(
        `반전 서피스이 뒤집히지 않았다 — ${name} ${m} inverse ${r.inverse}(밝기 ${L.toFixed(2)} · 라이트는 0.5 아래 · 다크는 0.5 위)`
      )
    for (const [f, t] of [
      ["inverse-foreground", 4.5],
      ["inverse-muted", 4.5],
      ["inverse-link", 4.5],
      ["inverse-focus", 3],
    ])
      if (contrast(r[f], r.inverse) < t && fail.length < 60)
        fail.push(
          `반전 서피스 대비 — ${name} ${m} ${f} ${contrast(r[f], r.inverse).toFixed(2)} < ${t}`
        )
  }
}
const inked = createTheme({
  seed: "#2d76c5",
  overrides: { foreground: { light: "#000000" } },
})
if (inked.light.inverse !== "#000000")
  fail.push("반전 서피스이 덮은 본문(foreground)을 따르지 않는다")
const pinned = createTheme({
  seed: "#2d76c5",
  overrides: { inverse: { dark: "#ffffff" } },
})
if (pinned.dark.inverse !== "#ffffff")
  fail.push("반전 서피스을 직접 덮은 값이 남지 않는다")

// ⑨ themeToCss 선택자
const rules = (text) =>
  [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    sel: m[1]
      .trim()
      .split(/,\s*/)
      .map((x) => x.trim()),
    body: m[2],
  }))
const base = themeToCss(darrenWeb)
const baseRules = rules(base)
if (
  JSON.stringify(baseRules.map((r) => r.sel)) !==
  JSON.stringify([
    [":root", '[data-theme="light"]', '[data-theme="light"]'],
    ['[data-theme="dark"]'],
    [":root", '[data-theme="dark"]'],
  ])
)
  fail.push(
    "이름 없는 기본 테마의 선택자가 바뀌었다(프리셋 테마 · 어드민 theme.css가 다시 뽑아야 함)"
  )
const R = ':root[data-preset="sale"]'
const rooted = rules(
  themeToCss(darrenWeb, {
    root: R,
    extra: { hero: { light: "#222f3f", dark: "#1b2433" }, badge: "#1d7744" },
  })
)
const want = [
  [R, `${R}[data-theme="light"]`, `${R} [data-theme="light"]`],
  [`${R}[data-theme="dark"]`, `${R} [data-theme="dark"]`],
  [R, `${R}[data-theme="dark"]`, `${R} [data-theme="dark"]`],
]
if (JSON.stringify(rooted.map((r) => r.sel)) !== JSON.stringify(want))
  fail.push(`root 형식이 다르다 — ${JSON.stringify(rooted.map((r) => r.sel))}`)
else {
  // 스코프 형식(루트 아래 [data-theme])이 라이트 · 다크 모두에 있어야 Scope mode가 앱 테마를 받는다
  for (const [i, m] of [
    [0, "light"],
    [1, "dark"],
  ])
    if (!rooted[i].sel.includes(`${R} [data-theme="${m}"]`))
      fail.push(`root ${m}에 스코프 형식이 없다`)
  if (
    !/--hero: #222f3f;/.test(rooted[0].body) ||
    !/--hero: #1b2433;/.test(rooted[1].body) ||
    !/--badge: #1d7744;/.test(rooted[1].body) ||
    !/--hero: #222f3f;/.test(rooted[2].body)
  )
    fail.push("extra가 모드마다 같은 블록에 나오지 않는다")
}
const named = rules(themeToCss(darrenWeb, { name: "x" }))
const darkNamed = named[1]?.sel ?? []
const S = '[data-kui-theme="x"]'
// 조상에서 다크를 읽는 형식(「[data-theme="dark"] 이름」)은 라이트 표시를 단 요소를 거른다 — 다크 쪽 안 라이트 스코프(G12-3)
const ancestor = darkNamed.filter((x) => x.startsWith('[data-theme="dark"] '))
if (
  !ancestor.length ||
  ancestor.some((x) => !x.endsWith(':not([data-theme="light"])'))
)
  fail.push(
    `이름 테마의 조상 다크 형식이 라이트 스코프를 거르지 않는다 — ${ancestor.join(" · ") || "없음"}`
  )
if (!darkNamed.includes(`[data-theme="dark"]${S}`))
  fail.push("이름 테마 다크에 겹 형식이 없다")
throws(() => themeToCss(darrenWeb, { name: "x", root: ":root" }), "name과 root")
for (const bad of [
  "body",
  ":root [data-x]",
  ":root, html",
  ":root > div",
  ".app",
  ":root{",
])
  throws(() => themeToCss(darrenWeb, { root: bad }), `root 형식 ${bad}`)
for (const ok of [":root", "html.sale", ':root[data-preset="sale"]'])
  try {
    themeToCss(darrenWeb, { root: ok })
  } catch (e) {
    fail.push(`root ${ok}를 받아야 한다 — ${e.message}`)
  }
throws(
  () => themeToCss(darrenWeb, { extra: { surface: "#000000" } }),
  "extra에 역할 이름"
)
throws(
  () => themeToCss(darrenWeb, { extra: { hero: "red; color: blue" } }),
  "extra 값에 ;"
)

// ⑦ 89 시드 색 자리 표시자
if (PLACEHOLDER_SCALES.length !== TONE_COUNT)
  fail.push(
    `자리 표시자 색 ${PLACEHOLDER_SCALES.length}쌍(placeholder.ts) ≠ 해시의 색 수 ${TONE_COUNT}(tone.ts)`
  )
let placeholderPairs = 0
for (const m of ["light", "dark"]) {
  const want = placeholderRoles(m)
  const themes = [
    ["굳힌 web", darrenWeb[m]],
    ["굳힌 admin", darrenAdmin[m]],
    ...SEEDS.map(([name, seed]) => [`뽑은 ${name}`, generate(seed, m).roles]),
  ]
  for (const [name, roles] of themes)
    for (const [k, v] of Object.entries(want))
      if (roles[k] !== v)
        fail.push(`자리 표시자 역할 — ${name} ${m} ${k}: ${roles[k]} ≠ ${v}`)
  for (let n = 1; n <= TONE_COUNT; n++) {
    const r = contrast(
      want[`placeholder-${n}-foreground`],
      want[`placeholder-${n}`]
    )
    placeholderPairs++
    if (r < 4.5)
      fail.push(
        `자리 표시자 ${n}(${PLACEHOLDER_SCALES[n - 1]}) ${m} 글 대비 ${r.toFixed(2)} < 4.5`
      )
  }
}
const TONE_SEEDS = 48
const checkDigit = (body) => {
  const sum = [...body].reduce((a, d, i) => a + Number(d) * (i % 2 ? 3 : 1), 0)
  return body + ((10 - (sum % 10)) % 10)
}
const spread = []
for (const [name, seed] of [
  [
    "13자리 체크 숫자 형식",
    (i) => checkDigit(`9791199999${String(i).padStart(2, "0")}`),
  ],
  ["「항목 n」", (i) => `항목 ${i}`],
  ["it-NN", (i) => `it-${String(i).padStart(2, "0")}`],
]) {
  const counts = Array(TONE_COUNT).fill(0)
  for (let i = 1; i <= TONE_SEEDS; i++) counts[photoTone(seed(i)) - 1]++
  const cap = (TONE_SEEDS / TONE_COUNT) * 2
  spread.push(counts.join("·"))
  if (counts.some((c) => c === 0) || Math.max(...counts) > cap)
    fail.push(
      `자리 표시자 색 — ${name} 시드 ${TONE_SEEDS}개(예: ${seed(1)})가 고르지 않다: 색 1-${TONE_COUNT} = ${counts.join(" · ")}(모든 색 · 한 색 ${cap}개 이하여야)`
    )
}

if (fail.length) {
  console.error(
    `테마 검사 실패 ${fail.length}건\n- ${fail.slice(0, 40).join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `테마 검사 통과 — 시드 ${seeds.size} × 2 · 같은 값 ${same} · 어색한 곳 0 · 규칙을 끄면 걸리는 세트(${off.join(" · ")}) · 프리셋 테마 4 · 반전 서피스 ${inverseThemes}세트 × 2 · themeToCss 선택자(기본 · root · 이름 가까움) · 자리 표시자 ${TONE_COUNT}쌍 × 2(대비 ${placeholderPairs} · 시드 묶음 ${spread.join(" / ")})`
)
