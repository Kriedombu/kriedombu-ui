// 시스템 검사 2 — 덮기(W1-첫일 3절 11 · CLAUDE.md 원칙 1 「시스템이 정하고 화면이 따른다 — 잎은 부품 모양을 덮지 않는다」 ·
//   00-공통 1-4 「className으로 모양을 덮는 길을 열지 않는다」 · 부품-쓰는법 규칙 「className · style을 받지 않는다」 ·
//   W1-첫일 4절 :99 「견본 관례 0(견본 앱에만 있고 공개 API에 없는 동작 — 모양 덮기 · 안쪽 파일 부르기)」)
// 보는 것: 견본 앱(app/ — 잎은 OVERRIDE_ROOTS로 자기 앱을 준다)
//   가. CSS 선택자가 부품 클래스(.kui-*) · 부품 자리([data-slot]) · HeroUI 클래스(부품이 감싼 것)를 겨냥
//   나. kriedombu-ui에서 부른 부품에 className · style · UNSAFE_className · UNSAFE_style을 넘김
//   다. 앱 요소의 className에 부품 클래스(kui-…) — 부품의 모양을 빌려 씀 · Tailwind 임의 선택자([&_.kui-…])
//   라. 앱 코드 글자 속 `.kui-` · `[data-slot="부품 자리"]` 선택자(querySelector · <style> 글) — 부품 안쪽을 부름
//   마. 앱 요소에 부품의 data-slot(부품이 쓰는 이름)을 달아 부품 규칙(인쇄 · 초점 등)을 빌림
//   바. style 안에서 부품 토큰(--kui-*) · 역할 색(--accent …) · HeroUI 변수(--disabled-opacity …)를 다시 정함
// 허용: 데모 배치 클래스(demo-*) · 토큰을 읽기만 하는 것(var(--kui-…)) · 테마 · 밀도 · 모서리 문맥(data-kui-theme · data-density · data-radius) · 아래 ALLOW
// 환경: OVERRIDE_ROOTS(쉼표 — 기본 app)
import { existsSync } from "node:fs"

import {
  lineOf,
  mask,
  maskJsComments,
  read,
  selectors,
  walk,
} from "./lib/css-walk.mjs"

const ROOTS = (process.env.OVERRIDE_ROOTS ?? "app").split(",").filter(Boolean)
const PKG = /^kriedombu-ui(\/.*)?$/

// [파일 끝, 줄 글(정규식), 근거]
const ALLOW = [
  [
    "parts/_demos/save-form.tsx",
    /"--disabled-opacity": 1/,
    "05 「105」 「모양 그대로(aria-disabled)와 HeroUI .button[aria-disabled=true]의 0.5가 어긋남 — 견본은 그 자리만 --disabled-opacity: 1로 덮음」",
  ],
]

// 모양이 없는 부품 — 앱의 요소를 그대로 그리므로 className · style은 앱 요소의 것 [이름, 근거]
const PLAIN_PARTS = new Map([
  [
    "AppLink",
    "70:22 100 「견본 화면 없는 동작」 — 앱의 <a> · 링크 부품을 그대로 그림(kui 클래스 · data-slot 없음)",
  ],
])

// 부품 자리 이름 — components/의 data-slot="…"
const SLOTS = new Set()
for (const f of walk("components", /\.(tsx|ts)$/))
  for (const m of read(f).matchAll(/data-slot[=:]\s*\{?\s*["'`]([\w-]+)["'`]/g))
    SLOTS.add(m[1])
// HeroUI 클래스 목록(검사 6과 같은 곳)
const hero = new Set()
for (const d of ["components", "themes", "utilities", "variants"]) {
  const dir = `node_modules/@heroui/styles/dist/${d}`
  if (!existsSync(dir)) continue
  for (const f of walk(dir, /\.css$/, /\.next/))
    for (const m of mask(read(f)).matchAll(/\.(-?[_a-zA-Z][\w-]*)/g))
      hero.add(m[1])
}
// 테마 · 다크 같은 문맥 클래스 — HeroUI가 html에 거는 모드 이름은 겨냥이 아니다
for (const k of ["light", "dark"]) hero.delete(k)
// 역할 색 이름 — 01-테마 · 테마-값.json
const ROLES = new Set(
  Object.keys(
    JSON.parse(read("docs/명세/테마-값.json"))["web-light"] ?? {}
  ).map((k) => `--${k}`)
)

const bad = []
const allowedHits = []
const plainUsed = new Map()
const add = (file, line, kind, text) => {
  const src = read(file).split("\n")[line - 1] ?? ""
  const ok = ALLOW.find(([f, re]) => file.endsWith(f) && re.test(src))
  if (ok) allowedHits.push(`${file}:${line} ${ok[0]}`)
  else bad.push(`${kind} ${file}:${line} ${text}`)
}

const files = ROOTS.filter(existsSync).flatMap((r) =>
  walk(r, /\.(css|tsx|ts|jsx|js|mjs)$/)
)

/** <Tag … > 의 깊이 0 속성 이름들(중괄호 · 문자열 안은 건너뜀) */
function attrsAt(text, start) {
  const names = []
  let i = start
  let depth = 0
  let word = ""
  while (i < text.length) {
    const c = text[i]
    if (c === '"' || c === "'" || c === "`") {
      let j = i + 1
      while (j < text.length && text[j] !== c) j += text[j] === "\\" ? 2 : 1
      i = j + 1
      continue
    }
    if (c === "{") depth++
    else if (c === "}") depth--
    else if (depth === 0 && c === ">") break
    if (depth === 0 && /[\w-]/.test(c)) word += c
    else {
      if (word && depth === 0 && text[i] === "=") names.push(word)
      if (!/\s/.test(c) || c === "=") word = c === "=" ? word : ""
      if (c !== "=") word = ""
    }
    i++
  }
  return names
}

/** 문자열 · 템플릿 글자들과 시작 위치 */
const literalsWithIndex = (text) =>
  [
    ...text.matchAll(
      /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g
    ),
  ].map((m) => ({ index: m.index, s: m[1] ?? m[2] ?? m[3] ?? "" }))

for (const file of files) {
  const src = read(file)
  if (file.endsWith(".css")) {
    // 가.
    for (const s of selectors(src, file)) {
      const why = []
      if (/\.kui-/.test(s.text)) why.push("부품 클래스")
      if (/\[data-slot/.test(s.text)) why.push("부품 자리")
      const heroHit = [...s.text.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)]
        .map((m) => m[1])
        .filter((c) => hero.has(c) && !c.startsWith("demo-"))
      if (heroHit.length) why.push(`HeroUI ${heroHit.join(" ")}`)
      if (why.length)
        add(
          file,
          s.line,
          "가. CSS 겨냥",
          `${s.shown.slice(0, 90)} — ${why.join(" · ")}`
        )
    }
    continue
  }
  const text = maskJsComments(src)
  // 나. 부품에 className · style
  const names = new Set()
  for (const m of text.matchAll(
    /import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*["']([^"']+)["']/g
  ))
    if (PKG.test(m[2]))
      for (const part of m[1].split(",")) {
        const n = part
          .trim()
          .split(/\s+as\s+/)
          .pop()
        if (n && !/^type\s/.test(part.trim())) names.add(n)
      }
  for (const m of text.matchAll(/<([A-Z][\w]*)(\.[\w.]+)?(?=[\s/>])/g)) {
    if (!names.has(m[1])) continue
    if (PLAIN_PARTS.has(m[1])) {
      plainUsed.set(m[1], (plainUsed.get(m[1]) ?? 0) + 1)
      continue
    }
    const attrs = attrsAt(text, m.index + m[0].length)
    const hit = attrs.filter((a) =>
      /^(className|style|UNSAFE_className|UNSAFE_style)$/.test(a)
    )
    if (hit.length)
      add(
        file,
        lineOf(text, m.index),
        "나. 부품에 넘김",
        `<${m[1]}${m[2] ?? ""}> ${hit.join(" · ")}`
      )
  }
  for (const { index, s } of literalsWithIndex(text)) {
    const line = lineOf(text, index)
    // 다. className 글자 속 kui- 클래스 · 임의 선택자
    const before = text.slice(Math.max(0, index - 40), index)
    const inClass = /className\s*=\s*\{?[^}]*$|\bcx\(|\bcn\(/.test(before)
    if (inClass)
      for (const tok of s.split(/\s+/))
        if (/^kui-|\.kui-|\[data-slot/.test(tok))
          add(file, line, "다. 부품 클래스를 씀", tok)
    // 라. 선택자 글자
    if (!inClass) {
      if (/(^|[\s,>+~(])\.kui-[\w-]/.test(s))
        add(file, line, "라. 안쪽 부름", s.slice(0, 90))
      for (const m of s.matchAll(/\[data-slot\s*[~|^$*]?=\s*["']?([\w-]+)/g))
        if (SLOTS.has(m[1]))
          add(file, line, "라. 안쪽 부름", `[data-slot=${m[1]}]`)
    }
  }
  // 마. 앱 요소에 부품 data-slot
  for (const m of text.matchAll(
    /<([a-z][\w-]*)\b[^<>]*?\bdata-slot\s*=\s*["']([\w-]+)["']/g
  ))
    if (SLOTS.has(m[2]) && !m[2].startsWith("demo-"))
      add(
        file,
        lineOf(text, m.index),
        "마. 부품 자리를 빌림",
        `<${m[1]} data-slot="${m[2]}">`
      )
  // 바. style 안 변수 다시 정하기 — 객체 열쇠 "--이름": 또는 setProperty("--이름"
  for (const m of text.matchAll(
    /["'](--[\w-]+)["']\s*:|setProperty\(\s*["'](--[\w-]+)["']/g
  )) {
    const v = m[1] ?? m[2]
    const kind = v.startsWith("--kui-")
      ? "부품 토큰"
      : ROLES.has(v)
        ? "역할 색"
        : /^--(disabled|focus|radius|field|surface|overlay|accent|danger|success|warning|default|scroll)/.test(
              v
            )
          ? "HeroUI 변수"
          : null
    if (kind)
      add(file, lineOf(text, m.index), "바. 변수 다시 정함", `${v} — ${kind}`)
  }
}

for (const [n, c] of plainUsed) allowedHits.push(`모양 없는 부품 ${n} ×${c}`)
if (bad.length) {
  console.error(`덮기 검사 실패 ${bad.length}건`)
  for (const b of bad) console.error(`- ${b}`)
  if (allowedHits.length) console.error(`허용 — ${allowedHits.join(" · ")}`)
  process.exit(1)
}
console.log(
  `덮기 검사 통과 — ${ROOTS.join(" · ")} 파일 ${files.length} · 부품 자리 ${SLOTS.size} · HeroUI 클래스 ${hero.size}${allowedHits.length ? ` · 허용 — ${allowedHits.join(" · ")}` : ""}`
)
