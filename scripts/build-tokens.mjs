// 토큰 원본(components/tokens/source.mjs) → components/styles/tokens.css · components/tokens/tokens.json(DTCG 2025.10). --check면 같은지만 본다
import { existsSync, readFileSync, writeFileSync } from "node:fs"

import {
  DENSITIES,
  FIXED,
  RADIUS,
  SIZE,
  SPACE,
} from "../components/tokens/source.mjs"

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
const json = {
  $description:
    "kriedombu-ui 크기 토큰 — DTCG 2025.10. 색은 테마(components/theme)가 만든다",
  density: {},
  radius: {},
  fixed: {},
  space: Object.fromEntries(SPACE.map((v, i) => [`space-${i + 1}`, dim(v)])),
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
  DENSITIES.forEach((_, i) => {
    const line = s0css
      .split("\n")
      .find((l) => l.includes(`[data-ref=radix][data-d="${i + 1}"]`))
    for (const [k, v] of line
      .matchAll(/--([a-z-]+):(\d+)px/g)
      .map((m) => [m[1], Number(m[2])])) {
      const mine = SIZE[k]?.[i] ?? RADIUS.base[k]?.[i]
      if (mine !== v)
        bad.push([
          `승인한 토큰과 다르다 — ${DENSITIES[i]} --${k}: ${mine} ≠ ${v}`,
        ])
    }
  })
  if (bad.length) {
    console.error(`토큰 검사 실패\n- ${bad.map((b) => b[0]).join("\n- ")}`)
    process.exit(1)
  }
  console.log(
    `토큰 검사 통과 — 만들어진 파일 같음 · 승인한 값과 같음 · 단계 ${steps.size}`
  )
} else out.forEach(([f, s]) => writeFileSync(f, s))
