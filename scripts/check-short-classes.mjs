// 시스템 검사 6 — 짧은 클래스(W1-첫일 3절 11 · 00-공통 8 「짧은 클래스 이름(.t .x .kv …)을 쓰지 않는다. 클래스는 kui- 접두사, 상태는 data-*」 ·
//   컴포넌트-사용법 규칙 3 「클래스는 kui- 접두사 · 짧은 클래스 금지」)
// 보는 것: 컴포넌트(components/)이 새로 만드는 클래스.
//   ① components/styles/*.css(그리고 components/ 아래 다른 CSS)의 선택자 속 클래스 ② components/의 TSX · TS에서 className=… 과 cx(…) 안의 글자.
//   kui-로 시작하면 통과. 아니면 HeroUI 클래스(node_modules/@heroui/styles/dist의 CSS 선택자에서 뽑은 목록)여야 한다 — HeroUI 컴포넌트를 감싸며
//   그 클래스를 쓰거나 오버라이드하는 것은 허용(00-공통 1-3 「HeroUI 3.2.6 컴포넌트를 감싼다」). Tailwind 유틸리티도 짧은 클래스로 본다(패키지가 앱의 Tailwind에 기댐).
// 허용 없음. 환경: CLASS_ROOT(위반 주입 테스트용 — 기본 components)
import { existsSync } from "node:fs"

import {
  lineOf,
  mask,
  maskJsComments,
  read,
  selectors,
  walk,
} from "./lib/css-walk.mjs"

const ROOT = process.env.CLASS_ROOT ?? "components"
const HERO_DIR = "node_modules/@heroui/styles/dist"
if (!existsSync(HERO_DIR)) {
  console.error(`${HERO_DIR}가 없다 — pnpm install`)
  process.exit(2)
}

// HeroUI 클래스 목록
const hero = new Set()
for (const d of ["components", "themes", "utilities", "variants", "base"]) {
  if (!existsSync(`${HERO_DIR}/${d}`)) continue
  for (const f of walk(`${HERO_DIR}/${d}`, /\.css$/, /\.next/))
    for (const m of mask(read(f)).matchAll(/\.(-?[_a-zA-Z][\w-]*)/g))
      hero.add(m[1])
}
if (hero.size < 100) {
  console.error(
    `HeroUI 클래스가 ${hero.size}개뿐 — ${HERO_DIR}의 꼴이 바뀌었는가`
  )
  process.exit(2)
}

const bad = []
let kui = 0
let heroUsed = 0
const judge = (name, where) => {
  if (name.startsWith("kui-")) return kui++
  if (hero.has(name)) return heroUsed++
  bad.push(`${where} .${name}`)
}

// ① CSS 선택자
const cssFiles = walk(ROOT, /\.css$/)
for (const f of cssFiles)
  for (const s of selectors(read(f), f))
    for (const m of s.text.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g))
      judge(m[1], `${f}:${s.line} ${s.text.slice(0, 80)} —`)

// ② 코드의 className · cx(…)
/** 열린 괄호 위치에서 짝이 맞는 닫는 괄호까지 */
const balanced = (text, open) => {
  const pair = { "{": "}", "(": ")" }[text[open]]
  let depth = 0
  for (let i = open; i < text.length; i++) {
    const c = text[i]
    if (c === '"' || c === "'" || c === "`") {
      let j = i + 1
      while (j < text.length && text[j] !== c) j += text[j] === "\\" ? 2 : 1
      i = j
    } else if (c === text[open]) depth++
    else if (c === pair && --depth === 0) return text.slice(open + 1, i)
  }
  return ""
}
/** 식 안의 글자 조각(따옴표 · 템플릿) — ${…}는 빈칸으로 */
const literals = (expr) =>
  [
    ...expr.matchAll(
      /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g
    ),
  ].map((m) => (m[1] ?? m[2] ?? m[3] ?? "").replace(/\$\{[^}]*\}/g, "\u0000"))
const codeFiles = walk(ROOT, /\.(tsx|ts|jsx|js|mjs)$/).filter(
  (f) => !f.endsWith(".d.ts")
)
for (const f of codeFiles) {
  const text = maskJsComments(read(f))
  const spots = []
  for (const m of text.matchAll(/\bclassName\s*=\s*/g)) {
    const at = m.index + m[0].length
    const c = text[at]
    if (c === '"' || c === "'") {
      const end = text.indexOf(c, at + 1)
      spots.push([m.index, [text.slice(at + 1, end)]])
    } else if (c === "{") spots.push([m.index, literals(balanced(text, at))])
  }
  for (const m of text.matchAll(/\b(?:cx|cn|clsx|classNames)\s*\(/g))
    spots.push([m.index, literals(balanced(text, m.index + m[0].length - 1))])
  // classList.add("…") · toggle · replace
  for (const m of text.matchAll(/\.classList\.(?:add|toggle|replace)\s*\(/g))
    spots.push([
      m.index,
      literals(balanced(text, m.index + m[0].length - 1)).slice(0, 2),
    ])
  // className: "…" (객체 속성 — HeroUI classNames 슬롯 등)
  for (const m of text.matchAll(/\bclassName\s*:\s*(["'`])/g)) {
    const at = m.index + m[0].length - 1
    const end = text.indexOf(m[1], at + 1)
    spots.push([m.index, [text.slice(at + 1, end)]])
  }
  const seen = new Set()
  for (const [index, strs] of spots)
    for (const s of strs)
      for (const tok of s.split(/\s+/).filter(Boolean)) {
        if (tok.includes("\u0000")) {
          // 템플릿 조각 — 앞이 kui-면 통과, 아니면 이름을 알 수 없어 적는다
          if (tok.startsWith("kui-")) kui++
          else
            bad.push(
              `${f}:${lineOf(text, index)} 만들어지는 이름 「${tok.replace(/\u0000/g, "${…}")}」 —`
            )
          continue
        }
        // 클래스가 아닌 글자(cx 안의 조건 글 등)는 클래스 형식이 아니면 넘긴다
        if (!/^-?[_a-zA-Z][\w:/[\].%-]*$/.test(tok)) continue
        const key = `${index}:${tok}`
        if (seen.has(key)) continue
        seen.add(key)
        judge(tok, `${f}:${lineOf(text, index)} —`)
      }
}

if (bad.length) {
  console.error(
    `짧은 클래스 검사 실패 ${bad.length}건 — kui- 접두사도 HeroUI 클래스도 아님`
  )
  for (const b of bad) console.error(`- ${b}`)
  console.error(`(kui- ${kui} · HeroUI ${heroUsed} · HeroUI 목록 ${hero.size})`)
  process.exit(1)
}
console.log(
  `짧은 클래스 검사 통과 — CSS ${cssFiles.length} · 코드 ${codeFiles.length} 파일 · kui- ${kui} · HeroUI 클래스 ${heroUsed}(목록 ${hero.size})`
)
