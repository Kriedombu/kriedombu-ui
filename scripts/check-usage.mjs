// 쓰는 법 · 한 페이지 설명 검사(액션플랜-디자인시스템 D4 「문서 쪽 · 검사(링크 · 빠진 부품) 0」) — 서버 없이 돈다
//  ① 부품 목차(app/(kui)/parts/_registry)의 모든 부품에 쓰는 법(app/(kui)/parts/usage.ts)이 있고, 대장에 없는 slug의 쓰는 법이 없다
//  ② 칸: 언제 · 쓰지 말 것 · 코드가 빈 글이 아니고, 속성은 5개까지 — 셋보다 적으면 까닭(propsNote)
//  ③ 속성 이름이 계약(contract/openapi.yaml x-kui)에 있다 — 부품은 공개 속성(갈래형도 갈래마다 계약에 있음 — 원본 파일 정규식 대조는 D5에서 걷음),
//     훅 · 함수는 부르는 꼴 안의 이름, 「토큰」은 x-kui-tokens. 속성의 주인(of)은 그 부품 줄의 이름이거나 코드 토막이 부른 이름
//  ④ 코드 토막(쓰는 법 · 한 페이지 설명의 js): import한 이름이 그 진입점(package.json exports = 계약 entries)에서 나간다 ·
//     부르는 모듈은 kriedombu-ui 진입점 · react · react-dom · next/* · lucide-react · pretendard/* · ./globals.css만 · kriedombu-ui를 하나 이상 부름 ·
//     JSX 태그(대문자)는 모두 import됨 · 계약에 있는 이름을 쓰면 import됨 ·
//     앱 공용 부품(대장 entry)은 그 진입점에서 부름. 한 페이지 설명의 css 토막은 @import "kriedombu-ui/…"가 exports에 있다
//  ⑤ 한 페이지 설명(app/(kui)/guide/data.ts)의 이름: 색 역할 · 토큰(--kui-*) · 층 대표 견본 slug(층도 같음) · 절 id 겹침 없음
//  ⑥ 패키지 문서(README.md + docs/ 영어 이름 문서 10 — scripts/lib/docs.mjs · 결정 196)에 한 페이지 설명 ⑥(설치 · 쓰는 법)의 토막이 글자 그대로 있다
//  ⑦ 코드 블록(121 CodeBlock): 쓰는 법 lang(tsx · ts)이 토막과 맞음 · 한 페이지 설명 lang = 문서 울타리 언어 · 문서 쪽 코드는 CodeBlock lang으로(<pre> 0)
//  ⑧ 한 페이지 설명 7절(정한 기준 · 넓히는 법): 근거 줄(파일:줄)에 근거 낱말이 있음 · 따른 곳 = 원칙 2의 다섯 · 넓히는 법 코드 토막 대조
//  ⑨ 코드 토막을 컴파일(D5 찾은 것 1 · 2): 쓰는 법 · 한 페이지 설명(js · ts · tsx) · 패키지 문서의 ts · tsx · js 울타리 토막을 레포 밖 임시 폴더에 파일로 뽑아
//     kriedombu-ui 진입점을 레포 원본에 잇고 tsc — 정의 안 한 이름(TS2304 · TS2552 · TS18004 — 토막 밖 데이터 · 상태)만 거르고 나머지 오류는 빨강(속성 · 필수 속성 · 형).
//     토막이 부르는 바깥 패키지(import · css @import)는 설치 줄(한 페이지 설명 add · 문서에 같은 글)의 pnpm add에 있다
//  ⑩ 내보낸 이름(형 말고 — 부품 · 훅 · 함수 · 값)은 모두 문서 어딘가에 있다(D5 권고 12): 패키지 문서 · 한 페이지 설명(data · page) · 쓰는 법 · 부품 목차 대장.
//     목차의 「Cell*」 꼴은 앞이 같은 이름. 쓰는 법에 없는 도우미는 docs/api.md 「Additional exports」에 적는다
//  ⑪ 앱 뿌리에 한 번 두는 부품(components의 내보낸 함수 중 JSDoc @root)은 뿌리 레이아웃 절(한 페이지 설명 root · docs/getting-started.md 「## 5.」 절)에 이름이 있다(D8 후속)
//  ⑫ 템플릿 선택(D10 ④ · ⑤): 한 페이지 설명 TEMPLATE_PICK = 내보낸 틀(…Page · …Frame) · 황금 페이지(golden · file) = 황금 페이지 대장 golden/golden.json
//     (페이지 틀은 /golden/<slug> · 셸 틀은 그 셸을 쓰는 첫 페이지) · 견본 화면(samples) = 견본 화면 대장 경로 · docs/templates.md 갈래 표에 틀 줄 · 황금 페이지 표 줄(경로 · 파일 · 샘플 화면)이 같은 값 · 린트 안내가 페이지 틀을 모두 부름
//  ⑭ 코드 토막을 쓰는 앱의 린트 꼴로(D10 ⑥ 고침 1 — README 12절 예시가 next 린트 경고였음): ⑨의 토막 모두(쓰는 법 · 한 페이지 설명 · README · 덧토막)를
//     scripts/fixtures/kit-app(eslint-config-next 뒤에 kuiLint)로 린트해 오류 · 경고 0(앱의 --max-warnings 0). 토막이라 생기는 것(쓰는 곳이 토막 밖인 값 ·
//     컴포넌트 몸통 없이 적은 훅)과 부품 자기 쪽 쓰는 법의 자기 뼈대만 뺌(scripts/lib/lint-snippets.mjs)
//  ⑮ useSearchParams를 부르는 토막은 Suspense 경계를 보인다(D10 ⑥ 고침 2 — 정적 경로의 next build 실패를 가르치지 않게)
//  ⑯ 설치 줄의 판 태그(#v<판>)가 package.json version과 같다 — 패키지 문서 · 한 페이지 설명(결정 167) · CHANGELOG 맨 위 판 절도 같다(결정 196)
//  ⑰ 조립 린트 규칙 목록 = 원본 RULES(components/lint/rules.ts) — docs/checks.md 「### N rules」의 N · 표 줄 이름 · 한 페이지 설명 lint 안내의 「규칙 N」과 규칙 이름(결정 198 ③ — 손으로 적은 수가 규칙을 더할 때마다 어긋났다)
// 환경: USAGE_FILE · GUIDE_FILE · DOCS_FILE(문서 묶음 대신 파일 하나) · CODE_VIEW_FILES · TEMPLATES_INDEX · ASSEMBLY_FILE(위반 주입 시험용 — 기본 app/(kui)/parts/usage.ts · app/(kui)/guide/data.ts · 쓰는 법 블록 · 한 페이지 설명 화면)
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

import ts from "typescript"

import { compileSnippets, packageOf } from "./lib/compile-snippets.mjs"
import { lintSnippets } from "./lib/lint-snippets.mjs"
import { entries, members, tokenNames } from "./lib/contract-read.mjs"
import { layers, parts, screens } from "./lib/paths.mjs"
import { readDocs, setupSection, SETUP_DOC } from "./lib/docs.mjs"
import { RULES } from "../components/lint/rules.ts"

const root = path.resolve(import.meta.dirname, "..")
const USAGE_FILE = process.env.USAGE_FILE ?? "app/(kui)/parts/usage.ts"
const GUIDE_FILE = process.env.GUIDE_FILE ?? "app/(kui)/guide/data.ts"
const load = async (f) => import(pathToFileURL(path.resolve(root, f)).href)
const { USAGE, EXAMPLES = {} } = await load(USAGE_FILE)
const guide = await load(GUIDE_FILE)

const failures = []
const fail = (m) => failures.push(m)
const KIND = new Map()
const E = entries(KIND)
const M = members()
const TOKENS = tokenNames()
const P = parts()
const S = screens()
const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"))

// 속성이 계약에 있는가 — 부품은 계약의 공개 속성(갈래형은 갈래마다) · aria-* · data-*, 훅 · 함수는 부르는 꼴 안의 이름
const hasProp = (name, prop) => {
  const m = M[name]
  if (!m) return false
  if (m.kind === "components")
    return m.attributes.has(prop) || /^(aria|data)-/.test(prop)
  return new RegExp(`\\b${prop}\\b`).test(m.signature)
}
// 모든 진입점에서 나가는 이름(이름 → 진입점)
const exported = new Map()
for (const [mod, names] of Object.entries(E))
  for (const n of names) if (!exported.has(n)) exported.set(n, mod)
const EXTERNAL = (m) =>
  m === "react" ||
  m === "react-dom" ||
  m === "lucide-react" ||
  /^next\//.test(m) ||
  /^pretendard\//.test(m) ||
  m === "./globals.css"

/** JSX 태그 — 「<Name …>」(앞이 이름 글자 · 점이 아니면 JSX · 형 인자 Column<Order>는 뺌). 속성은 ⑨ 컴파일이 실제 형으로 본다 */
function jsxTags(code) {
  const out = []
  const re = /(^|[^\w.])<([A-Z][\w]*)/g
  let m
  while ((m = re.exec(code))) {
    const name = m[2]
    let i = m.index + m[0].length
    let depth = 0
    let quote = null
    let buf = ""
    const attrs = []
    for (; i < code.length; i++) {
      const c = code[i]
      if (quote) {
        if (c === quote) quote = null
        continue
      }
      if (depth === 0 && (c === '"' || c === "'" || c === "`")) {
        quote = c
        continue
      }
      if (c === "{") depth++
      else if (c === "}") depth--
      else if (depth === 0 && c === ">") break
      if (depth === 0) buf += c
      else buf += " "
    }
    for (const a of buf.matchAll(/(?:^|\s)([A-Za-z][\w-]*)(?==|\s|\/|$)/g))
      attrs.push(a[1])
    out.push({ name, attrs })
  }
  return out
}

/** 코드 토막 검사 — where: 「쓰는 법 button」 꼴 · wantEntry: 그 진입점에서 불러야 하는 것(앱 공용) */
function checkCode(where, code, { wantEntry } = {}) {
  const imported = new Map() // 이름 → 모듈
  const mods = []
  const importRe =
    /^import\s+(?:(type\s+)?\{([^}]*)\}\s+from\s+|([\w$]+)\s+from\s+)?"([^"]+)"/gm
  for (const m of code.matchAll(importRe)) {
    const mod = m[4]
    mods.push(mod)
    const isKui = mod === "kriedombu-ui" || mod.startsWith("kriedombu-ui/")
    if (isKui) {
      const entry = Object.keys(E).find(
        (k) =>
          k === mod ||
          (k.includes("*") &&
            new RegExp(
              `^${k.replace(/[.]/g, "\\.").replace("*", "[\\w-]+")}$`
            ).test(mod))
      )
      if (!entry) {
        fail(
          `${where} — 「${mod}」는 패키지 진입점이 아니다(package.json exports)`
        )
        continue
      }
      if (entry.includes("*")) {
        const file = mod.split("/").pop()
        const contractFiles = readFileSync(
          path.join(root, "contract/openapi.yaml"),
          "utf8"
        ).match(/files: \[([^\]]*)\]/)?.[1]
        if (!contractFiles?.includes(`"${file}"`))
          fail(`${where} — 「${mod}」의 파일 ${file}이 계약에 없다`)
      }
    } else if (!EXTERNAL(mod))
      fail(
        `${where} — 부르면 안 되는 모듈 「${mod}」(kriedombu-ui 진입점 · react · next/* · lucide-react)`
      )
    if (m[3]) imported.set(m[3], mod)
    for (const part of (m[2] ?? "").split(",")) {
      const t = part.trim().replace(/^type\s+/, "")
      if (!t) continue
      const [orig, alias] = t.split(/\s+as\s+/)
      imported.set(alias ?? orig, mod)
      if (isKui && E[mod] && !E[mod].has(orig))
        fail(
          `${where} — 「${orig}」는 ${mod}에서 나가지 않는다${exported.has(orig) ? `(${exported.get(orig)}에 있음)` : "(계약에 없는 이름)"}`
        )
    }
  }
  if (!mods.some((m) => m === "kriedombu-ui" || m.startsWith("kriedombu-ui/")))
    fail(`${where} — kriedombu-ui를 부르지 않는다`)
  if (wantEntry && !mods.some((m) => wantEntry.includes(m)))
    fail(`${where} — 앱 공용 부품은 ${wantEntry.join(" · ")}에서 부른다`)
  const body = code
    .split("\n")
    .filter((l) => !/^import\s/.test(l))
    .join("\n")
  // 토막 안에서 정의한 컴포넌트(function 이름 — 읽는 잎을 Suspense로 감싸는 꼴 · ⑮)는 import가 아님
  const local = new Set(
    [...body.matchAll(/(?:^|\n)(?:export\s+)?function\s+([A-Z]\w*)/g)].map(
      (m) => m[1]
    )
  )
  for (const { name } of jsxTags(body))
    if (!imported.has(name) && !local.has(name))
      fail(`${where} — <${name}>를 import하지 않았다`)
  const bare = body.replace(/"[^"\n]*"/g, '""')
  for (const [n, mod] of exported)
    if (
      n.length >= 4 &&
      !imported.has(n) &&
      new RegExp(`(^|[^\\w.$"])${n}\\b`).test(bare) &&
      (M[n] || /^[a-z]/.test(n))
    )
      fail(`${where} — ${n}(${mod})를 쓰는데 import하지 않았다`)
  return imported
}

// ①
const slugs = new Set(P.map((p) => p.slug))
for (const p of P)
  if (!USAGE[p.slug]) fail(`쓰는 법이 없다 — ${p.slug}(${p.file})`)
for (const s of Object.keys(USAGE))
  if (!slugs.has(s)) fail(`대장에 없는 slug의 쓰는 법 — ${s}`)

// ② ③ ④
for (const p of P) {
  const u = USAGE[p.slug]
  if (!u) continue
  const where = `쓰는 법 ${p.slug}`
  for (const k of ["when", "avoid", "code"])
    if (typeof u[k] !== "string" || !u[k].trim())
      fail(`${where} — ${k}가 비었다`)
  if (!Array.isArray(u.props)) {
    fail(`${where} — props가 목록이 아니다`)
    continue
  }
  if (u.props.length > 5) fail(`${where} — 속성 ${u.props.length}개(5개까지)`)
  if (u.props.length < 3 && !u.propsNote?.trim())
    fail(`${where} — 속성 ${u.props.length}개 — 셋보다 적으면 propsNote에 까닭`)
  if (u.props.length >= 3 && u.propsNote)
    fail(`${where} — 속성이 셋 이상인데 propsNote가 있다`)
  const imported = checkCode(where, u.code ?? "", {
    wantEntry: p.entry?.split(" · "),
  })
  const own = new Set(p.name.split(" · ").map((n) => n.trim()))
  const seen = new Set()
  for (const pr of u.props) {
    const key = `${pr.of}.${pr.name}`
    if (seen.has(key)) fail(`${where} — 속성 ${key}가 두 번`)
    seen.add(key)
    if (!pr.note?.trim()) fail(`${where} — 속성 ${key}의 풀이가 비었다`)
    if (pr.of === "토큰") {
      if (!TOKENS.has(pr.name)) fail(`${where} — 토큰 ${pr.name}이 계약에 없다`)
      continue
    }
    if (!M[pr.of]) {
      fail(`${where} — 속성의 주인 ${pr.of}이 계약(부품 · 훅 · 함수)에 없다`)
      continue
    }
    if (!own.has(pr.of) && !imported.has(pr.of))
      fail(
        `${where} — 속성의 주인 ${pr.of}이 이 부품 줄(${p.name})에도 코드 토막의 import에도 없다`
      )
    if (!hasProp(pr.of, pr.name))
      fail(`${where} — ${pr.of}에 속성 ${pr.name}이 없다(계약)`)
  }
}

// ⑤ 한 페이지 설명 — 절 id는 겹치지 않는다(목차 · 앵커가 절 id로 간다. 「누가 무엇을」 세 줄은 D4-1에서 걷음)
const sectionIds = guide.SECTIONS.map((s) => s.id)
for (const id of new Set(sectionIds))
  if (sectionIds.filter((x) => x === id).length > 1)
    fail(`한 페이지 설명 절 id ${id}가 두 번`)
const roles = new Set([...TOKENS].filter((n) => !n.startsWith("--kui-")))
for (const g of guide.ROLE_GROUPS)
  for (const r of g.roles)
    if (!roles.has(r))
      fail(`한 페이지 설명 색 역할 ${g.title} — ${r}이 계약의 색 역할에 없다`)
const tokenRows = [
  ...guide.TYPE_STEPS.flatMap((t) => [t.size, t.lh]),
  ...guide.DENSITY_ROWS.map((r) => r.token),
  ...guide.RADIUS_ROWS.map((r) => r.token),
  ...guide.MOTION_ROWS.map((r) => r.token),
  ...guide.EASE_ROWS.map((r) => r.token),
]
for (const t of tokenRows)
  if (!TOKENS.has(`--kui-${t}`))
    fail(`한 페이지 설명 토큰 ${t} — --kui-${t}이 계약에 없다`)
const layerNames = layers().map((l) => l.name)
const rows = [...P, ...S]
for (const [layer, list] of Object.entries(guide.LAYER_SAMPLES)) {
  if (!layerNames.includes(layer))
    fail(`한 페이지 설명 대표 견본 — 없는 층 ${layer}`)
  for (const slug of list) {
    const r = rows.find((x) => x.slug === slug)
    if (!r) fail(`한 페이지 설명 대표 견본 ${layer} — 대장에 없는 ${slug}`)
    else if (r.layer !== layer)
      fail(
        `한 페이지 설명 대표 견본 ${slug} — 대장의 층은 ${r.layer}(적은 층 ${layer})`
      )
  }
}
for (const l of layerNames)
  if (!guide.LAYER_SAMPLES[l]?.length)
    fail(`한 페이지 설명 대표 견본 — 층 ${l}에 견본이 없다`)
for (const c of guide.INSTALL) {
  const where = `한 페이지 설명 쓰는 법 ${c.id}`
  if (c.kind === "js") checkCode(where, c.code)
  if (c.kind === "css")
    for (const m of c.code.matchAll(/@import\s+"(kriedombu-ui[^"]*)"/g)) {
      const sub = `.${m[1].slice("kriedombu-ui".length)}`
      const ok = Object.keys(pkg.exports).some(
        (k) =>
          k === sub ||
          (k.includes("*") &&
            new RegExp(
              `^${k.replace(/[.]/g, "\\.").replace("*", "[\\w-]+")}$`
            ).test(sub) &&
            existsSync(
              path.join(root, "components/themes", sub.split("/").pop())
            ))
      )
      if (!ok) fail(`${where} — @import "${m[1]}"가 exports에 없다`)
    }
}

// ⑥ 패키지 문서(README + docs/ 10 — 묶음에 실림)에 한 페이지 설명 ⑥의 토막이 글자 그대로 — 두 곳이 갈라지지 않게
const README = readDocs(root)
for (const c of guide.INSTALL)
  if (!README.includes(c.code))
    fail(
      `패키지 문서(README · docs/) — 한 페이지 설명 쓰는 법 ${c.id}(${c.title})의 토막이 없다(글자 그대로)`
    )

// ⑯ 설치 줄의 판 태그(github:…#v<판>) = package.json version — 패키지 문서 · 한 페이지 설명 모두(2026-12-09 결정 167:
//    README · 가이드가 v0.1.0을 v0.6.1까지 그대로 가르쳤음). 판을 올리는 커밋(changeset version)에서 함께 고치게 한다
const PKG_VERSION = JSON.parse(
  readFileSync(path.resolve(root, "package.json"), "utf8")
).version
const pinsOf = (text) =>
  [
    ...text.matchAll(/kriedombu-ui@github:[\w.-]+\/kriedombu-ui#v([^\s`"']+)/g),
  ].map((m) => m[1])
const readmePins = pinsOf(README)
if (!readmePins.length)
  fail(
    "패키지 문서(README · docs/)에 설치 줄(kriedombu-ui@github:…#v<판>)이 없다"
  )
for (const [where, pins] of [
  ["패키지 문서(README · docs/)", readmePins],
  [
    "한 페이지 설명(app/(kui)/guide/data.ts INSTALL)",
    guide.INSTALL.flatMap((c) => pinsOf(c.code)),
  ],
])
  for (const v of pins)
    if (v !== PKG_VERSION)
      fail(
        `${where} 설치 줄의 판 태그 #v${v}가 package.json version ${PKG_VERSION}과 다르다 — #v${PKG_VERSION}로`
      )
// ⑯ 덧: CHANGELOG.md 맨 위 판 절 = package.json version — Changesets는 판 번호만 올리고 CHANGELOG는 손으로 쓴다(결정 196)
const topLog = /^## \[(\d+\.\d+\.\d+[^\]]*)\]/m.exec(
  readFileSync(
    path.resolve(root, process.env.CHANGELOG_FILE ?? "CHANGELOG.md"),
    "utf8"
  )
)?.[1]
if (topLog !== PKG_VERSION)
  fail(
    `CHANGELOG.md 맨 위 판 절이 ${topLog ?? "(없음)"} — package.json version ${PKG_VERSION}의 절(「## [${PKG_VERSION}](…) — 날짜」)을 맨 위에 쓴다`
  )

// ⑦ 코드 블록(121 CodeBlock — D4 사용자 말 2026-12-01 「복사 버튼 우측 상단」 · 「어떤 언어인지 좌측 상단」)
//   쓰는 법의 lang은 tsx(기본) · ts뿐이고, JSX가 없는 토막은 ts · 있는 토막은 tsx — 보이는 언어가 코드와 어긋나지 않는다
//   한 페이지 설명 ⑥의 lang은 패키지 문서의 같은 토막 울타리(```lang)와 같다 · 문서 쪽 코드는 모두 CodeBlock(<pre>를 손으로 그리지 않는다)
const hasJsx = (code) =>
  /(^|[^\w.])<[A-Za-z]/.test(
    code
      .split("\n")
      .filter((l) => !/^import\s/.test(l))
      .join("\n")
  )
for (const p of P) {
  const u = USAGE[p.slug]
  if (!u) continue
  if (u.lang !== undefined && !["tsx", "ts"].includes(u.lang))
    fail(`쓰는 법 ${p.slug} — lang 「${u.lang}」(tsx · ts만)`)
  const lang = u.lang ?? "tsx"
  if (hasJsx(u.code) && lang !== "tsx")
    fail(`쓰는 법 ${p.slug} — JSX가 있는 토막인데 lang ${lang}(tsx)`)
  if (!hasJsx(u.code) && lang !== "ts")
    fail(`쓰는 법 ${p.slug} — JSX가 없는 토막인데 lang ${lang}(ts로 적는다)`)
}
const KIND_LANGS = {
  js: ["tsx", "js"],
  css: ["css"],
  sh: ["bash"],
  text: ["js", "yaml", "json"],
}
for (const c of guide.INSTALL) {
  if (!KIND_LANGS[c.kind]?.includes(c.lang))
    fail(
      `한 페이지 설명 쓰는 법 ${c.id} — lang 「${c.lang}」이 kind ${c.kind}와 어긋난다(${KIND_LANGS[c.kind]?.join(" · ")})`
    )
  if (!README.includes("```" + c.lang + "\n" + c.code + "\n```"))
    fail(
      `패키지 문서 — 한 페이지 설명 쓰는 법 ${c.id}의 울타리 언어가 ${c.lang}이 아니다(\`\`\`${c.lang})`
    )
}
for (const f of (
  process.env.CODE_VIEW_FILES ??
  "app/(kui)/parts/[slug]/usage-block.tsx,app/(kui)/guide/page.tsx"
).split(",")) {
  const src = readFileSync(path.resolve(root, f), "utf8")
  if (/<pre\b/.test(src))
    fail(`${f} — 코드를 <pre>로 그린다(121 CodeBlock으로 — 언어 · 복사)`)
  if (!/<CodeBlock\b[^>]*\blang=/.test(src))
    fail(`${f} — 코드를 CodeBlock lang으로 그리지 않는다`)
}

// ⑧ 정한 기준 · 넓히는 법(D4 사용자 말 2026-12-01 「컴포넌트나 팔레트를 설정한 기준, 확장하는 기준」) — 글을 지어내지 않게
//   근거 줄(CRITERIA_REFS)마다 파일이 있고 · 줄이 파일 안이며 · 그 줄(범위)에 근거 낱말이 있다 · 따른 곳 다섯 = 원칙 2의 다섯 ·
//   넓히는 법 코드 토막은 ④와 같은 대조(진입점 · 이름)
const refLines = (r) => {
  const p = path.resolve(root, r.file)
  if (!existsSync(p)) return null
  const all = readFileSync(p, "utf8").split("\n")
  const [a, b = a] = r.line.split("-").map(Number)
  if (!(a >= 1 && b >= a && b <= all.length)) return []
  return all.slice(a - 1, b)
}
for (const r of guide.CRITERIA_REFS ?? []) {
  const where = `한 페이지 설명 근거 줄 ${r.file}:${r.line}`
  const lines = refLines(r)
  if (lines === null) fail(`${where} — 파일이 없다`)
  else if (!lines.length) fail(`${where} — 줄이 파일 밖`)
  else if (!lines.join("\n").includes(r.word))
    fail(`${where} — 그 줄에 「${r.word}」가 없다(줄이 밀렸거나 지어낸 근거)`)
}
const P2 = ["Radix Themes", "Carbon", "WAI-ARIA APG", "WCAG 2.2 AA", "DTCG"]
const fromList = (guide.PART_SOURCES ?? []).map((s) => s.from)
for (const n of P2)
  if (!fromList.some((f) => f.startsWith(n)))
    fail(`한 페이지 설명 정한 기준 — 원칙 2의 「${n}」이 따른 곳에 없다`)
if (guide.PALETTE_NEW_BRAND)
  checkCode("한 페이지 설명 팔레트 넓히기 코드", guide.PALETTE_NEW_BRAND.code)

// ⑨ 코드 토막 컴파일 · 설치 줄
const SNIPPETS = [
  ...P.filter((p) => USAGE[p.slug]?.code).map((p) => ({
    where: `쓰는 법 ${p.slug}`,
    code: USAGE[p.slug].code,
    // ⑭ 부품 자기 쪽은 자기 뼈대를 보여도 된다(틀을 짜는 쪽의 참조 — 앱이 옮겨 쓰는 매니페스트는 대신 쓰는 틀의 토막)
    allowSkeleton: p.name.split(" · ").map((n) => n.replace(/\*$/, "")),
  })),
  ...guide.INSTALL.filter((c) => ["tsx", "ts", "js"].includes(c.lang)).map(
    (c) => ({
      where: `한 페이지 설명 쓰는 법 ${c.id}`,
      code: c.code,
      lang: c.lang,
    })
  ),
  ...(guide.PALETTE_NEW_BRAND
    ? [
        {
          where: "한 페이지 설명 팔레트 넓히기 코드",
          code: guide.PALETTE_NEW_BRAND.code,
        },
      ]
    : []),
]
// ⑬ 쓰는 법 덧토막(D10 ⑤ — 부품 매니페스트의 코드 토막 셋을 채움): 이름이 계약 부품 · 토막이 그 이름을 씀(import 줄 밖) · ④ import 대조 · ⑨ 컴파일
for (const [name, codes] of Object.entries(EXAMPLES)) {
  if (M[name]?.kind !== "components")
    fail(
      `쓰는 법 덧토막 ${name} — 계약 부품 이름이 아니다(app/(kui)/parts/_usage/examples.ts)`
    )
  for (const [k, code] of codes.entries()) {
    const where = `쓰는 법 덧토막 ${name} ${k + 1}`
    const body = code
      .split("\n")
      .filter((l) => !/^import\s/.test(l))
      .join("\n")
    if (!new RegExp(`(^|[^\\w.$])${name}\\b`).test(body))
      fail(`${where} — 토막이 ${name}을 쓰지 않는다`)
    checkCode(where, code)
    SNIPPETS.push({ where, code })
  }
}
const known = new Set(SNIPPETS.map((x) => x.code))
let fence = 0
for (const m of README.matchAll(/```(tsx|ts|js)\n([\s\S]*?)\n```/g)) {
  fence++
  if (!known.has(m[2]))
    SNIPPETS.push({
      where: `패키지 문서 ${m[1]} 토막 ${fence}`,
      code: m[2],
      lang: m[1],
    })
}
const compiled = compileSnippets(SNIPPETS)
for (const e of compiled.errors)
  fail(`${e.where}${e.line ? `:${e.line}` : ""} — 컴파일 TS${e.code} ${e.text}`)
// ⑭ 코드 토막을 쓰는 앱의 린트 꼴(scripts/fixtures/kit-app — eslint-config-next 뒤에 kuiLint)로 — 오류 · 경고 0(앱의 --max-warnings 0)
for (const h of await lintSnippets(SNIPPETS))
  fail(
    `${h.where}:${h.line} — 앱 린트 ${h.severity === 2 ? "오류" : "경고"} ${h.ruleId} ${h.message}`
  )
// ⑮ useSearchParams를 부르는 토막은 읽는 잎을 Suspense 경계로 감싼 꼴을 보인다(D10 ⑥ 고침 2 — Next: 정적으로 미리 그리는 경로에서 경계가 없으면
//     next build 실패 missing-suspense-with-csr-bailout. 토막은 앱 레이아웃 · 페이지에 그대로 옮겨진다)
for (const x of SNIPPETS)
  if (/\buseSearchParams\s*\(/.test(x.code) && !/<Suspense\b/.test(x.code))
    fail(
      `${x.where} — useSearchParams를 읽는데 Suspense 경계가 없다(정적 경로의 next build 실패 — 읽는 잎만 <Suspense>로)`
    )
const addLine = guide.INSTALL.find((c) => c.id === "add")?.code ?? ""
const installed = new Set(
  addLine
    .split("\n")
    .filter((l) => /^pnpm add\b/.test(l))
    .flatMap((l) => l.split(/\s+/).slice(2))
    .filter((t) => !t.startsWith("-"))
    .map((t) => t.replace(/(.)@[^@/]*$/, "$1"))
)
if (!installed.size)
  fail("한 페이지 설명 쓰는 법 add — pnpm add 줄을 읽지 못했다")
const uses = new Map(compiled.modules)
for (const c of guide.INSTALL.filter((x) => x.kind === "css"))
  for (const m of c.code.matchAll(/@import\s+"([^"]+)"/g)) {
    const pk = packageOf(m[1])
    if (pk)
      (uses.get(pk) ?? uses.set(pk, []).get(pk)).push(
        `한 페이지 설명 쓰는 법 ${c.id}`
      )
  }
for (const [pk, where] of uses)
  if (!installed.has(pk))
    fail(
      `${pk} — 코드 토막이 부르는데 설치 줄(pnpm add)에 없다(${[...new Set(where)].slice(0, 3).join(" · ")})`
    )

// ⑩ 내보낸 이름이 문서에 있다
const DOC_TEXT = [
  README,
  readFileSync(path.resolve(root, GUIDE_FILE), "utf8"),
  readFileSync(path.resolve(root, "app/(kui)/guide/page.tsx"), "utf8"),
  ...Object.values(USAGE).map((u) => JSON.stringify(u)),
  ...P.map((p) => `${p.name} ${p.reach ?? ""}`),
].join("\n")
const PREFIX = P.flatMap((p) =>
  `${p.name} · ${p.reach ?? ""}`
    .split(" · ")
    .map((x) => x.match(/^([A-Za-z]\w*)\*$/)?.[1])
    .filter(Boolean)
)
const undocumented = [...KIND]
  .filter(
    ([n, k]) =>
      k !== "types" &&
      !new RegExp(`(^|[^\\w$])${n.replace(/[$]/g, "\\$&")}(?![\\w$])`).test(
        DOC_TEXT
      ) &&
      !PREFIX.some((x) => n.startsWith(x))
  )
  .map(([n]) => `${n}(${exported.get(n)})`)
if (undocumented.length)
  fail(
    `내보냈는데 문서(README · docs/ · 한 페이지 설명 · 쓰는 법 · 부품 목차)에 없는 이름 ${undocumented.length} — 쓰는 법이나 docs/api.md 「Additional exports」에: ${undocumented.join(" · ")}`
  )

// ⑪ 앱 뿌리에 한 번 두는 부품(JSDoc @root)은 뿌리 레이아웃 절(한 페이지 설명 root · docs/getting-started.md 「## 5.」 절)의 토막이나 풀이에 이름이 있다
//    (D8 후속 — admin-web 보고 「README 5절에 LeaveGuard를 앱 뿌리에 한 번 두라는 자리가 없습니다. 없으면 useLeaveGuard만으로는 창이 뜨지 않습니다」.
//    원인 꼴: 훅이 기대는 뿌리 부품이 설치 안내에 없어 앱이 빠뜨리면 조용히 아무 일도 없음 — LeaveGuard · NavProgress가 같은 꼴)
const ROOT_PARTS = []
{
  const walkTsx = (d) =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory()
        ? walkTsx(path.join(d, e.name))
        : e.name.endsWith(".tsx")
          ? [path.join(d, e.name)]
          : []
    )
  for (const file of walkTsx(path.join(root, "components"))) {
    const sf = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    )
    for (const st of sf.statements)
      if (
        ts.isFunctionDeclaration(st) &&
        st.name &&
        st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) &&
        ts.getJSDocTags(st).some((t) => t.tagName.text === "root")
      )
        ROOT_PARTS.push(st.name.text)
  }
}
const rootSection = guide.INSTALL.find((c) => c.id === "root")
const readmeRoot = process.env.DOCS_FILE ? README : setupSection(root, 5)
if (!ROOT_PARTS.length) fail("뿌리 부품(@root)을 하나도 찾지 못했다")
if (!rootSection) fail("한 페이지 설명에 뿌리 레이아웃 절(id root)이 없다")
if (!readmeRoot) fail(`${SETUP_DOC}에 「## 5.」 절이 없다`)
const named = (text, n) => new RegExp(`(^|[^\\w$])${n}(?![\\w$])`).test(text)
for (const n of ROOT_PARTS) {
  if (
    rootSection &&
    !named(`${rootSection.code}\n${rootSection.note ?? ""}`, n)
  )
    fail(
      `뿌리 부품 ${n}(@root)이 한 페이지 설명 뿌리 레이아웃 절(root)의 토막 · 풀이에 없다 — 앱이 빠뜨리면 조용히 아무 일도 없다`
    )
  if (readmeRoot && !named(readmeRoot, n))
    fail(`뿌리 부품 ${n}(@root)이 ${SETUP_DOC} 「## 5.」 절에 없다`)
}

// ⑫ 템플릿 선택(D10 ④): 한 페이지 설명 TEMPLATE_PICK의 이름 = components/templates의 내보낸 틀(…Page · …Frame — 하위 부품 빼고) ·
//    황금 페이지는 견본 화면 대장 경로 · docs/templates.md 갈래 표 · 황금 페이지 표 줄(결정 196 — 글은 다시 써도 사실은 같게) · 조립 린트 안내(TEMPLATE_GUIDE)가 페이지 틀을 모두 부름
const TEMPLATES_INDEX = path.resolve(
  root,
  process.env.TEMPLATES_INDEX ?? "components/templates/index.ts"
)
const ASSEMBLY_FILE = path.resolve(
  root,
  process.env.ASSEMBLY_FILE ?? "components/lint/assembly.ts"
)
const tplExports = [
  ...readFileSync(TEMPLATES_INDEX, "utf8").matchAll(
    /export\s*\{([^}]*)\}\s*from/g
  ),
]
  .flatMap((m) => m[1].split(","))
  .map((x) => x.trim())
  .filter((x) => x && !x.startsWith("type "))
  .map((x) => x.split(/\s+as\s+/).pop())
  .filter((x) => /(Page|Frame)$/.test(x))
const pick = guide.TEMPLATE_PICK ?? []
const pickNames = pick.map((r) => r.name)
if (!tplExports.length)
  fail("components/templates에서 틀 이름을 하나도 찾지 못했다")
for (const n of tplExports)
  if (!pickNames.includes(n))
    fail(`틀 ${n}이 한 페이지 설명 템플릿 선택(TEMPLATE_PICK)에 없다`)
for (const n of pickNames)
  if (!tplExports.includes(n))
    fail(`템플릿 선택의 ${n}은 components/templates가 내보낸 틀이 아니다`)
const screenPaths = new Set(screens().map((s) => s.path))
const GOLDEN = JSON.parse(
  readFileSync(path.join(root, "golden/golden.json"), "utf8")
)
/** 틀 이름 → 황금 페이지 주소 · 패키지 파일(golden.json에서) */
const goldenOf = (name) => {
  const page = GOLDEN.pages.find((p) => p.template === name)
  if (page)
    return {
      path: `/golden/${page.slug}`,
      file: `dist/golden/${page.slug}.tsx`,
    }
  const frame = GOLDEN.frames.find((f) => f.template === name)
  const first = GOLDEN.pages.find((p) => p.frame === name)
  if (frame && first)
    return {
      path: `/golden/${first.slug}`,
      file: `dist/golden/${frame.slug}.tsx`,
    }
  return null
}
// 템플릿 문서(docs/templates.md — 결정 196)는 글을 사람에게 맞춰 다시 쓴다. 갈라지면 안 되는 사실만 줄마다 대조한다:
//   ① 갈래 표(셸 틀 「## Shell frames」 · 페이지 틀 「## Page frames」)에 그 틀 줄이 있다
//   ② 황금 페이지 표 줄 = 황금 페이지 경로 · 패키지 파일 · 샘플 화면(한 페이지 설명과 같은 값 · 같은 순서)
const TPL_DOC = process.env.DOCS_FILE
  ? README
  : readFileSync(path.resolve(root, "docs/templates.md"), "utf8")
const tplTable = (head) =>
  TPL_DOC.split(new RegExp(`^## ${head}$`, "m"))[1]?.split(/^## /m)[0] ?? ""
const goldenRow = (r) =>
  `| \`${r.name}\` | \`${r.golden}\` | \`kriedombu-ui/${r.file}\` | ${(r.samples ?? []).map((p) => "`" + p + "`").join(", ")} |`
for (const r of pick) {
  const want = goldenOf(r.name)
  if (!want)
    fail(`템플릿 선택 ${r.name}의 황금 페이지가 golden/golden.json에 없다`)
  else if (r.golden !== want.path || r.file !== want.file)
    fail(
      `템플릿 선택 ${r.name}의 황금 페이지 ${r.golden} · ${r.file}가 golden/golden.json(${want.path} · ${want.file})과 다르다`
    )
  if (!screenPaths.has(r.golden))
    fail(
      `템플릿 선택 ${r.name}의 황금 페이지 ${r.golden}가 견본 화면 대장(app/(sample)/_sample/registry.ts — 황금 페이지 줄)에 없다`
    )
  if (!r.samples?.length) fail(`템플릿 선택 ${r.name}에 견본 화면이 없다`)
  for (const p of r.samples ?? [])
    if (!screenPaths.has(p))
      fail(
        `템플릿 선택 ${r.name}의 견본 화면 ${p}가 견본 화면 대장(app/(sample)/_sample/registry.ts) 경로가 아니다`
      )
  const kindHead = r.kind === "셸" ? "Shell frames" : "Page frames"
  if (!new RegExp(`^\\| \`${r.name}\` \\|`, "m").test(tplTable(kindHead)))
    fail(
      `docs/templates.md 「${kindHead}」 표에 ${r.name} 줄이 없다(한 페이지 설명 갈래 ${r.kind})`
    )
  if (!TPL_DOC.includes(goldenRow(r)))
    fail(
      `docs/templates.md 황금 페이지 표의 ${r.name} 줄이 한 페이지 설명(황금 페이지 · 파일 · 샘플 화면)과 다르다 — 이 줄로: ${goldenRow(r)}`
    )
}
if (!/no-page-skeleton/.test(TPL_DOC))
  fail(
    "docs/templates.md에 틀 밖 뼈대를 막는 린트(no-page-skeleton) 안내가 없다"
  )
const tplGuide =
  readFileSync(ASSEMBLY_FILE, "utf8").match(
    /export const TEMPLATE_GUIDE =\s*"([^"]*)"/
  )?.[1] ?? ""
if (!tplGuide) fail("조립 린트 안내 TEMPLATE_GUIDE를 찾지 못했다")
for (const r of pick.filter((x) => x.kind === "페이지"))
  if (tplGuide && !named(tplGuide, r.name))
    fail(`조립 린트 안내(TEMPLATE_GUIDE)가 페이지 틀 ${r.name}을 부르지 않는다`)

// ⑰ 조립 린트 규칙 목록 = 원본 RULES — 문서 · 한 페이지 설명이 손으로 적은 수 · 이름이 규칙을 더할 때 어긋나지 않게(결정 198 ③)
const RULE_NAMES = Object.keys(RULES)
const KO_NUM = (n) =>
  (n >= 20 ? ["", "", "스물"][Math.floor(n / 10)] : n >= 10 ? "열" : "") +
  ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"][n % 10]
const CHECKS_DOC = readFileSync(
  path.resolve(root, process.env.CHECKS_DOC ?? "docs/checks.md"),
  "utf8"
)
const ruleHead = /^### (\d+) rules$/m.exec(CHECKS_DOC)
if (!ruleHead) fail("docs/checks.md에 「### N rules」 제목이 없다")
else if (Number(ruleHead[1]) !== RULE_NAMES.length)
  fail(
    `docs/checks.md 「### ${ruleHead[1]} rules」 — 원본 규칙은 ${RULE_NAMES.length}개(components/lint/rules.ts RULES)`
  )
const ruleRows = new Set(
  [...CHECKS_DOC.matchAll(/^\| `(no-[a-z-]+)` \|/gm)].map((m) => m[1])
)
for (const r of RULE_NAMES)
  if (!ruleRows.has(r)) fail(`docs/checks.md 규칙 표에 ${r} 줄이 없다`)
for (const r of ruleRows)
  if (!RULE_NAMES.includes(r))
    fail(`docs/checks.md 규칙 표의 ${r}는 원본 규칙(RULES)에 없다`)
const lintNote = guide.INSTALL.find((c) => c.id === "lint")?.note ?? ""
if (!lintNote) fail("한 페이지 설명 INSTALL에 lint 안내가 없다")
else {
  const want = `규칙 ${KO_NUM(RULE_NAMES.length)}:`
  if (!lintNote.includes(want))
    fail(
      `한 페이지 설명 lint 안내의 규칙 수가 원본과 다르다 — 「${want}」(RULES ${RULE_NAMES.length}개)`
    )
  for (const r of RULE_NAMES)
    if (!new RegExp(`\\(${r}\\b`).test(lintNote))
      fail(`한 페이지 설명 lint 안내에 규칙 ${r}의 설명(「(${r} …」)이 없다`)
}

if (failures.length) {
  console.error(
    `쓰는 법 검사 실패 ${failures.length}\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `쓰는 법 검사 통과 — 부품 ${P.length}(쓰는 법 ${Object.keys(USAGE).length}) · 속성 ${P.reduce((n, p) => n + USAGE[p.slug].props.length, 0)} · 코드 토막 ${P.length + guide.INSTALL.filter((c) => c.kind === "js").length}(컴파일 ${SNIPPETS.length}) · 설치 ${installed.size} · 문서에 있는 이름 ${[...KIND].filter(([, k]) => k !== "types").length} · 한 페이지 설명 이름 ${tokenRows.length + guide.ROLE_GROUPS.flatMap((g) => g.roles).length}`
)
