// 토큰 원본(components/tokens/source.mjs) → components/styles/tokens.css · components/tokens/tokens.json(DTCG 2025.10). --check면 같은지만 본다
import { existsSync, readFileSync, writeFileSync } from "node:fs"

import {
  DENSITIES,
  DISPLAY,
  EASE,
  FIXED,
  MOTION,
  RADIUS,
  SIZE,
  SPACE,
} from "../components/tokens/source.mjs"

const px = (v) => `${v}px`
// 디스플레이 스케일의 자간 px — 크기 × em(소수 넷째 자리에서 반올림 · 떠도는 소수 자릿수를 지움)
const trackPx = ([size, , em]) => Math.round(size * em * 1e4) / 1e4
const displayDecl = Object.entries(DISPLAY)
  .map(
    ([n, v]) =>
      `    --kui-display-${n}: ${px(v[0])};\n    --kui-display-${n}-lh: ${px(v[1])};\n    --kui-display-${n}-ls: ${px(trackPx(v))};`
  )
  .join("\n")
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
${displayDecl}
${Object.entries(MOTION)
  .map(([k, v]) => `    --kui-motion-${k}: ${v}ms;`)
  .join("\n")}
${Object.entries(EASE)
  .map(([k, v]) => `    --kui-ease-${k}: cubic-bezier(${v.join(", ")});`)
  .join("\n")}
    --kui-header-h: 4rem;
    --kui-float-h: 0px;
    --kui-top-h: 0px;
    --kui-bottom-h: 0px;
    --kui-toast-h: 0px;
    --kui-screen-h: calc(100vh - var(--kui-bottom-h));
  }
  @supports (height: 100dvh) {
    :root {
      --kui-screen-h: calc(100dvh - var(--kui-bottom-h));
    }
  }
`
DENSITIES.forEach((d, i) => {
  css += `  ${i === 0 ? ":root,\n  " : ""}[data-density="${d}"] {\n${decl(SIZE, i)}\n${decl(RADIUS.base, i)}\n  }\n`
})
// radius 한 단계 — 같은 요소에 밀도가 있을 때와, 밀도는 위에서 물려받고 radius만 바꿀 때 모두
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
    "kriedombu-ui 크기 · 모션 토큰 — DTCG 2025.10. 색은 테마(components/theme)가 만든다",
  density: {},
  radius: {},
  fixed: {},
  space: Object.fromEntries(SPACE.map((v, i) => [`space-${i + 1}`, dim(v)])),
  // 디스플레이 스케일 — 밀도와 상관없는 고정 값(Radix 7 · 8 · 9). 쓰는 곳은 패키지의 히어로 영역 · 배너 eyebrow · PageHead size="display"뿐
  display: Object.fromEntries(
    Object.entries(DISPLAY).flatMap(([n, v]) => [
      [`display-${n}`, dim(v[0])],
      [`display-${n}-lh`, dim(v[1])],
      [`display-${n}-ls`, dim(trackPx(v))],
    ])
  ),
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
  // S0에서 승인한 크기 단계 안의 값인가 — 글자 · 간격 · radius
  const s0 = JSON.parse(readFileSync("research/s0/토큰.json", "utf8"))
  const steps = new Set(
    ["글자크기", "줄높이", "간격", "radius"].flatMap((g) =>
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
  if (bad.length) {
    console.error(`토큰 검사 실패\n- ${bad.map((b) => b[0]).join("\n- ")}`)
    process.exit(1)
  }
  console.log(
    `토큰 검사 통과 — 만들어진 파일 같음 · 승인한 값과 같음(판정 예외 ${usedAfter.size}) · 단계 ${steps.size}`
  )
} else out.forEach(([f, s]) => writeFileSync(f, s))
