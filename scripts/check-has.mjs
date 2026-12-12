// 시스템 검사 5 — `:has()` 없음(W1-첫일 3절 11 · 00-공통 8 「:has()와 짧은 클래스 이름을 쓰지 않는다」 · 컴포넌트-사용법 규칙 「:has() 금지」)
// 보는 것: components/ · app/의 CSS와 TS · TSX · MJS. CSS는 주석을 뺀 글, 코드는 주석을 뺀 글(문자열 · 템플릿 · 정규식 글자 안은 본다 —
//   querySelector(":has(…)")나 CSS 문자열도 같은 규칙). 허용 없음.
// 환경: HAS_ROOTS(쉼표 — 위반 주입 테스트용. 기본 components,app)
import { existsSync } from "node:fs"

import { lineOf, mask, maskJsComments, read, walk } from "./lib/css-walk.mjs"

const ROOTS = (process.env.HAS_ROOTS ?? "components,app")
  .split(",")
  .filter(Boolean)
const files = ROOTS.filter(existsSync).flatMap((r) =>
  walk(r, /\.(css|ts|tsx|mjs|js|jsx)$/)
)
const bad = []
for (const file of files) {
  const src = read(file)
  const text = file.endsWith(".css")
    ? mask(src, { strings: false })
    : maskJsComments(src)
  for (const m of text.matchAll(/:has\(/g)) {
    const line = lineOf(text, m.index)
    bad.push(
      `${file}:${line} ${src.split("\n")[line - 1].trim().slice(0, 100)}`
    )
  }
}
if (bad.length) {
  console.error(`:has() 검사 실패 ${bad.length}건`)
  for (const b of bad) console.error(`- ${b}`)
  process.exit(1)
}
console.log(`:has() 검사 통과 — ${ROOTS.join(" · ")} 파일 ${files.length}`)
