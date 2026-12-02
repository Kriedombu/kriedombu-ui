// 토큰 원본(components/tokens/source.mjs) → components/styles/tokens.css · components/tokens/tokens.json(DTCG 2025.10). --check면 같은지만 본다
import { existsSync, readFileSync, writeFileSync } from "node:fs"

import {
  DENSITIES,
  EASE,
  FIXED,
  MOTION,
  RADIUS,
  SIZE,
  SPACE,
  TONE_STEP,
  TONES,
} from "../components/tokens/source.mjs"
import { photoTone, TONE_COUNT } from "../components/photo/tone.ts"

const scales = JSON.parse(
  readFileSync(
    new URL("../components/theme/radix-scales.json", import.meta.url),
    "utf8"
  )
)
/** 색 자리표시 n(1부터)의 [역할, 라이트, 다크] — Radix 척도의 단(1부터) */
const tones = TONES.flatMap((name, i) =>
  Object.entries(TONE_STEP).map(([role, step]) => [
    `tone-${i + 1}${role === "bg" ? "" : "-fg"}`,
    scales[name].light[step - 1],
    scales[name].dark[step - 1],
  ])
)

const px = (v) => `${v}px`
const decl = (o, i) =>
  Object.entries(o)
    .map(([k, v]) => `    --kui-${k}: ${px(v[i])};`)
    .join("\n")
let css = `/* 만들어진 파일 — 원본은 components/tokens/source.mjs, 만드는 법은 pnpm tokens:build */
@layer kriedombu.tokens {
  :root {
${Object.entries(FIXED)
  .map(([k, [v, t]]) => `    --kui-${k}: ${t === "px" ? px(v) : v};`)
  .join("\n")}
${SPACE.map((v, i) => `    --kui-space-${i + 1}: ${px(v)};`).join("\n")}
${Object.entries(MOTION)
  .map(([k, v]) => `    --kui-motion-${k}: ${v}ms;`)
  .join("\n")}
${Object.entries(EASE)
  .map(([k, v]) => `    --kui-ease-${k}: cubic-bezier(${v.join(", ")});`)
  .join("\n")}
    --kui-header-h: 4rem;
    --kui-float-h: 0px;
    --kui-top-h: 0px;
    --kui-toast-h: 0px;
    --kui-screen-h: 100vh;
  }
  @supports (height: 100dvh) {
    :root {
      --kui-screen-h: 100dvh;
    }
  }
  /* 색 자리표시(89) — light-dark()는 이 변수를 정한 요소의 color-scheme으로 풀린다. 그래서 테마 · 구역(Scope)이 모드를 바꾸는
     자리([data-theme] — 테마 CSS가 color-scheme을 줌)마다 다시 정한다(:root에만 두면 다크 구역 안도 쪽의 라이트 값) */
  :root,
  [data-theme] {
${tones.map(([k, l, d]) => `    --kui-${k}: light-dark(${l}, ${d});`).join("\n")}
  }
`
DENSITIES.forEach((d, i) => {
  css += `  ${i === 0 ? ":root,\n  " : ""}[data-density="${d}"] {\n${decl(SIZE, i)}\n${decl(RADIUS.base, i)}\n  }\n`
})
// 모서리 한 단계 — 같은 요소에 밀도가 있을 때와, 밀도는 위에서 물려받고 모서리만 바꿀 때 모두
DENSITIES.forEach((d, i) => {
  const pre = i === 0 ? `  [data-radius="up"],\n` : ""
  css += `${pre}  [data-density="${d}"][data-radius="up"],\n  [data-density="${d}"] [data-radius="up"],\n  [data-radius="up"] [data-density="${d}"] {\n${decl(RADIUS.up, i)}\n  }\n`
})
DENSITIES.forEach((d, i) => {
  css += `  [data-density="${d}"][data-radius="base"],\n  [data-density="${d}"] [data-radius="base"],\n  [data-radius="up"] [data-density="${d}"][data-radius="base"] {\n${decl(RADIUS.base, i)}\n  }\n`
})
css += "}\n"

const dim = (v) => ({ $type: "dimension", $value: { value: v, unit: "px" } })
/** DTCG 2025.10 색 — sRGB 0-1 성분 + hex */
const color = (hex) => ({
  $type: "color",
  $value: {
    colorSpace: "srgb",
    components: [1, 3, 5].map(
      (i) => Math.round((parseInt(hex.slice(i, i + 2), 16) / 255) * 1e4) / 1e4
    ),
    hex,
  },
})
const json = {
  $description:
    "kriedombu-ui 크기 · 움직임 · 색 자리표시 토큰 — DTCG 2025.10. 역할 색은 테마(components/theme)가 만든다 · tone은 89 색 자리표시(Radix 척도 — 라이트 · 다크, CSS는 light-dark())",
  density: {},
  radius: {},
  fixed: {},
  space: Object.fromEntries(SPACE.map((v, i) => [`space-${i + 1}`, dim(v)])),
  motion: {
    ...Object.fromEntries(
      Object.entries(MOTION).map(([k, v]) => [
        `motion-${k}`,
        { $type: "duration", $value: { value: v, unit: "ms" } },
      ])
    ),
    ...Object.fromEntries(
      Object.entries(EASE).map(([k, v]) => [
        `ease-${k}`,
        { $type: "cubicBezier", $value: v },
      ])
    ),
  },
  tone: {
    light: Object.fromEntries(tones.map(([k, l]) => [k, color(l)])),
    dark: Object.fromEntries(tones.map(([k, , d]) => [k, color(d)])),
  },
}
DENSITIES.forEach((d, i) => {
  json.density[d] = Object.fromEntries(
    Object.entries(SIZE).map(([k, v]) => [k, dim(v[i])])
  )
  for (const r of Object.keys(RADIUS))
    (json.radius[r] ??= {})[d] = Object.fromEntries(
      Object.entries(RADIUS[r]).map(([k, v]) => [k, dim(v[i])])
    )
})
for (const [k, [v, t]] of Object.entries(FIXED))
  json.fixed[k] = t === "px" ? dim(v) : { $type: "number", $value: v }
const out = [
  ["components/styles/tokens.css", css],
  ["components/tokens/tokens.json", JSON.stringify(json, null, 2) + "\n"],
]
if (process.argv.includes("--check")) {
  const bad = out.filter(
    ([f, s]) => !existsSync(f) || readFileSync(f, "utf8") !== s
  )
  // S0에서 승인한 크기 단계 안의 값인가 — 글자 · 간격 · 모서리
  const s0 = JSON.parse(readFileSync("research/s0/토큰.json", "utf8"))
  const steps = new Set(
    ["글자크기", "줄높이", "간격", "모서리"].flatMap((g) =>
      Object.values(s0[g] ?? {}).map((x) => x.$value?.value)
    )
  )
  // 간격 단계는 S0에서 승인한 「간격」(Radix --space-1..9)과 같아야 한다
  const s0space = Object.entries(s0["간격"] ?? {})
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, x]) => x.$value?.value)
  if (JSON.stringify(s0space) !== JSON.stringify(SPACE))
    bad.push([
      `간격 단계가 승인한 값과 다르다 — ${SPACE.join(" · ")} ≠ ${s0space.join(" · ")}`,
    ])
  const s0css = readFileSync("research/s0/미리보기/토큰.css", "utf8")
  // S0 뒤에 사용자 판정으로 바꾼 값 — 승인값 대조를 지우지 않고 이 값만 예외로 둔다(밀도 · 이름 · S0 값 · 새 값 · 근거)
  //   예외가 가리키는 S0 값이나 새 값이 지금과 다르면(묵은 예외) 실패한다
  const AFTER_S0 = [
    [
      "compact",
      "k",
      8,
      12,
      "docs/W2-판정.md:19 W2 판정 9 「--kui-k 8→12로 통일」(2026-11-30)",
    ],
  ]
  const usedAfter = new Set()
  DENSITIES.forEach((_, i) => {
    const line = s0css
      .split("\n")
      .find((l) => l.includes(`[data-ref=radix][data-d="${i + 1}"]`))
    for (const [k, v] of line
      .matchAll(/--([a-z-]+):(\d+)px/g)
      .map((m) => [m[1], Number(m[2])])) {
      const mine = SIZE[k]?.[i] ?? RADIUS.base[k]?.[i]
      const after = AFTER_S0.find(
        ([d, n, from, to]) =>
          d === DENSITIES[i] && n === k && from === v && to === mine
      )
      if (after) usedAfter.add(after)
      else if (mine !== v)
        bad.push([
          `승인한 토큰과 다르다 — ${DENSITIES[i]} --${k}: ${mine} ≠ ${v}`,
        ])
    }
  })
  for (const a of AFTER_S0)
    if (!usedAfter.has(a))
      bad.push([
        `묵은 S0 예외 — ${a[0]} --${a[1]}: S0 ${a[2]} → ${a[3]}이 지금 값 · 승인값과 맞지 않는다(${a[4]})`,
      ])
  // 색 자리표시(89 · D9 결정 115) — 색 수가 해시와 같고, 글(12단)이 바탕(3단) 위 4.5:1 이상(라이트 · 다크 — WCAG 1.4.3),
  //   씨앗 묶음마다 여섯 색이 고르게 나뉜다(웹 보일러플레이트 check-tokens 0절과 같은 기준 — 묶음마다 씨앗 48 · 모든 색이 나오고 한 색이 16 이하)
  if (TONES.length !== TONE_COUNT)
    bad.push([
      `색 자리표시 색 수 ${TONES.length}(source.mjs TONES) ≠ 해시의 ${TONE_COUNT}(components/photo/tone.ts)`,
    ])
  const lum = (hex) =>
    [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0)
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
    return (hi + 0.05) / (lo + 0.05)
  }
  for (const mode of ["light", "dark"])
    for (let n = 1; n <= TONES.length; n++) {
      const pick = (k) =>
        tones.find(([name]) => name === k)[mode === "light" ? 1 : 2]
      const r = ratio(pick(`tone-${n}-fg`), pick(`tone-${n}`))
      if (r < 4.5)
        bad.push([
          `색 자리표시 ${n}(${TONES[n - 1]}) ${mode} 글 대비 ${r.toFixed(2)} < 4.5`,
        ])
    }
  const SEEDS = 48
  const checkDigit = (body) => {
    const sum = [...body].reduce(
      (a, d, i) => a + Number(d) * (i % 2 ? 3 : 1),
      0
    )
    return body + ((10 - (sum % 10)) % 10)
  }
  for (const [name, seed] of [
    [
      "13자리 체크 숫자 꼴",
      (i) => checkDigit(`9791199999${String(i).padStart(2, "0")}`),
    ],
    ["「항목 n」", (i) => `항목 ${i}`],
    ["it-NN", (i) => `it-${String(i).padStart(2, "0")}`],
  ]) {
    const counts = Array(TONE_COUNT).fill(0)
    for (let i = 1; i <= SEEDS; i++) counts[photoTone(seed(i)) - 1]++
    const cap = (SEEDS / TONE_COUNT) * 2
    if (counts.some((c) => c === 0) || Math.max(...counts) > cap)
      bad.push([
        `색 자리표시 — ${name} 씨앗 ${SEEDS}개(예: ${seed(1)})가 고르지 않다: 색 1-${TONE_COUNT} = ${counts.join(" · ")}(모든 색 · 한 색 ${cap}개 이하여야)`,
      ])
  }
  if (bad.length) {
    console.error(`토큰 검사 실패\n- ${bad.map((b) => b[0]).join("\n- ")}`)
    process.exit(1)
  }
  console.log(
    `토큰 검사 통과 — 만들어진 파일 같음 · 승인한 값과 같음(판정 예외 ${usedAfter.size}) · 단계 ${steps.size}`
  )
} else out.forEach(([f, s]) => writeFileSync(f, s))
