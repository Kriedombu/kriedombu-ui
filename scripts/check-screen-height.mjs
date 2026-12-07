// 시스템 검사 7 — 화면 높이는 dvh(W1-첫일 3절 11 · 50:91 · 50:188 「HeroUI는 85vh — dvh로 바꿈」 · 50:222 「견본 35vh를 dvh로」 ·
//   70:206 · 70:275 「100dvh」 · 40:554 `--kui-screen-h`)
// 보는 것: components/ · app/의 CSS와 코드(주석 뺌 · 문자열 안은 봄)에서 vh · svh · lvh 단위(휴대폰 주소 막대에 따라 화면이 가려지거나 남음)와
//   Tailwind의 화면 높이 클래스(h-screen · min-h-screen · max-h-screen = 100vh, h-svh · h-lvh, 대괄호 값 안의 vh).
//   dvh · dvw는 통과. vw · vmin · vmax는 높이가 아니라 보지 않는다.
// 허용: 아래 ALLOW뿐(줄마다 근거).
// ② 아래 고정 막대 몫(결정 161 G14 · WCAG C43): tokens.css의 `--kui-screen-h` 정의마다 `var(--kui-bottom-h)`를 빼고, base.css의 html이
//    `padding-bottom: var(--kui-bottom-h)` — 화면 높이와 문서 끝 여백이 같은 변수를 한 곳에서. 하나라도 빠지면 짧은 쪽에서 막대 높이만큼 헛 스크롤
//    (브라우저 검사는 check:layout 10). StickyBar 자리 div(`sticky-bar-space`)가 다시 생겨도 빨강(여백이 두 번 셈)
// 환경: SCREEN_ROOTS(쉼표 — 위반 주입 시험용. 기본 components,app) · SCREEN_TOKENS · SCREEN_BASE(② 대상 파일 — 위반 주입 시험용)
import { existsSync } from "node:fs"
import path from "node:path"

import { lineOf, mask, maskJsComments, read, walk } from "./lib/css-walk.mjs"

const ROOTS = (process.env.SCREEN_ROOTS ?? "components,app")
  .split(",")
  .filter(Boolean)

// [파일 끝 경로, 줄 글(정규식), 근거]
const ALLOW = [
  [
    "components/styles/tokens.css",
    /--kui-screen-h:\s*calc\(100vh - var\(--kui-bottom-h\)\);/,
    "40:554 `--kui-screen-h` 「100dvh(모르면 100vh)」 — 바로 아래 @supports (height: 100dvh)가 덮는 옛 브라우저 몫. 아래 고정 막대 몫(--kui-bottom-h)을 뺀다(결정 161 G14)",
  ],
]

const UNIT = /(?<![\w.-])-?(?:\d+\.?\d*|\.\d+)(vh|svh|lvh)(?![\w-])/g
const TW =
  /(?<![\w-])(?:[a-z]+:)*(?:min-|max-)?h-(?:screen|svh|lvh)(?![\w-])|(?<![\w-])(?:[a-z]+:)*[\w-]+-\[[^\]]*\d(?:vh|svh|lvh)\b[^\]]*\]/g

const files = ROOTS.filter(existsSync).flatMap((r) =>
  walk(r, /\.(css|ts|tsx|mjs|js|jsx)$/)
)
const bad = []
let allowed = 0
for (const file of files) {
  const src = read(file)
  const isCss = file.endsWith(".css")
  const text = isCss ? mask(src, { strings: false }) : maskJsComments(src)
  const lines = src.split("\n")
  const hits = [...text.matchAll(UNIT)]
  if (!isCss) hits.push(...text.matchAll(TW))
  for (const m of hits) {
    const line = lineOf(text, m.index)
    const textLine = lines[line - 1]
    // @supports (height: 100dvh) 같은 머리는 dvh라 UNIT에 걸리지 않는다
    const ok = ALLOW.find(
      ([f, re]) =>
        path.normalize(file).endsWith(path.normalize(f)) && re.test(textLine)
    )
    if (ok) {
      allowed++
      continue
    }
    bad.push(`${file}:${line} ${m[0]} — ${textLine.trim().slice(0, 100)}`)
  }
}
// ② 아래 고정 막대 몫
const TOKENS = process.env.SCREEN_TOKENS ?? "components/styles/tokens.css"
const BASE = process.env.SCREEN_BASE ?? "components/styles/base.css"
const defs = [
  ...mask(read(TOKENS), { strings: false }).matchAll(
    /--kui-screen-h:\s*([^;]*);/g
  ),
]
if (!defs.length) bad.push(`${TOKENS}: --kui-screen-h 정의가 없다`)
for (const d of defs)
  if (!/var\(\s*--kui-bottom-h\s*\)/.test(d[1]))
    bad.push(
      `${TOKENS}: --kui-screen-h: ${d[1].trim()} — 아래 고정 막대 몫(- var(--kui-bottom-h))을 빼야(G14)`
    )
const html = mask(read(BASE), { strings: false }).match(
  /(?:^|[\s}])html\s*\{([^}]*)\}/
)?.[1]
if (!html || !/padding-bottom:\s*var\(\s*--kui-bottom-h\s*\)/.test(html))
  bad.push(
    `${BASE}: html { padding-bottom: var(--kui-bottom-h) }가 없다 — 문서 끝 여백은 이 한 곳(G14 · WCAG C43)`
  )
// 판정 쪽(app/gap — 결정 160 · 후보 흉내)은 막대 자리 div를 감추는 흉내라 이름이 남는다 — 판정 쪽을 걷는 단계에서 함께 빠진다
const GAP_DEMO = path.normalize("app/gap/")
for (const file of files) {
  if (path.normalize(file).includes(GAP_DEMO)) continue
  const src = read(file)
  const text = file.endsWith(".css")
    ? mask(src, { strings: false })
    : maskJsComments(src)
  const at = text.indexOf("sticky-bar-space")
  if (at >= 0)
    bad.push(
      `${file}:${lineOf(text, at)} sticky-bar-space — 막대 자리 div는 걷었다(문서 끝 여백은 html 한 곳 · G14)`
    )
}

if (bad.length) {
  console.error(
    `화면 높이 검사 실패 ${bad.length}건 — dvh로 · 아래 막대 몫은 tokens.css · base.css 한 곳`
  )
  for (const b of bad) console.error(`- ${b}`)
  process.exit(1)
}
console.log(
  `화면 높이 검사 통과 — ${ROOTS.join(" · ")} 파일 ${files.length} · 허용 ${allowed}(${ALLOW.map((a) => a[0]).join(" · ")}) · 아래 막대 몫 ${defs.length}곳 + html 여백`
)
