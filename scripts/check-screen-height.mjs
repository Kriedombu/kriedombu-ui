// 시스템 검사 7 — 화면 높이는 dvh(W1-첫일 3절 11 · 50:91 · 50:188 「HeroUI는 85vh — dvh로 바꿈」 · 50:222 「견본 35vh를 dvh로」 ·
//   70:206 · 70:275 「100dvh」 · 40:554 `--kui-screen-h`)
// 보는 것: components/ · app/의 CSS와 코드(주석 뺌 · 문자열 안은 봄)에서 vh · svh · lvh 단위(휴대폰 주소 막대에 따라 화면이 가려지거나 남음)와
//   Tailwind의 화면 높이 클래스(h-screen · min-h-screen · max-h-screen = 100vh, h-svh · h-lvh, 대괄호 값 안의 vh).
//   dvh · dvw는 통과. vw · vmin · vmax는 높이가 아니라 보지 않는다.
// 허용: 아래 ALLOW뿐(줄마다 근거).
// 환경: SCREEN_ROOTS(쉼표 — 위반 주입 시험용. 기본 components,app)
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
    /--kui-screen-h:\s*100vh;/,
    "40:554 `--kui-screen-h` 「100dvh(모르면 100vh)」 — 바로 아래 @supports (height: 100dvh)가 덮는 옛 브라우저 몫",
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
if (bad.length) {
  console.error(`화면 높이 검사 실패 ${bad.length}건 — dvh로`)
  for (const b of bad) console.error(`- ${b}`)
  process.exit(1)
}
console.log(
  `화면 높이 검사 통과 — ${ROOTS.join(" · ")} 파일 ${files.length} · 허용 ${allowed}(${ALLOW.map((a) => a[0]).join(" · ")})`
)
