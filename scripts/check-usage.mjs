// 사용법 · 가이드 검사(액션플랜-디자인시스템 D4 「문서 쪽 · 검사(링크 · 빠진 컴포넌트) 0」) — 서버 없이 돈다
//  ① 컴포넌트 목차(app/(kui)/parts/_registry)의 모든 컴포넌트에 쓰는 법(app/(kui)/parts/usage.ts)이 있고, 레지스트리에 없는 slug의 사용법이 없다
//  ② 필드: 언제 · 사용하지 않을 때 · 코드가 빈 글이 아니고, 속성은 5개까지 — 셋보다 적으면 이유(propsNote)
//  ③ 속성 이름이 계약(contract/openapi.yaml x-kui)에 있다 — 컴포넌트는 공개 속성(갈래형도 갈래마다 계약에 있음 — 원본 파일 정규식 대조는 D5에서 제거),
//     훅 · 함수는 호출하는 형식 안의 이름, 「토큰」은 x-kui-tokens. 속성의 주인(of)은 그 컴포넌트 항목의 이름이거나 코드 예가 호출한 이름
//  ④ 코드 예(사용법 · 가이드의 js): import한 이름이 그 진입점(package.json exports = 계약 entries)에서 나간다 ·
//     import하는 모듈은 kriedombu-ui 진입점 · react · react-dom · next/* · lucide-react · pretendard/* · ./globals.css만 · kriedombu-ui를 하나 이상 import함 ·
//     JSX 태그(대문자)는 모두 import됨 · 계약에 있는 이름을 쓰면 import됨 ·
//     앱 공용 컴포넌트(레지스트리 entry)는 그 진입점에서 import함. 가이드의 css 코드 예는 @import "kriedombu-ui/…"가 exports에 있다
//  ⑤ 한 페이지 설명(app/(kui)/guide/data.ts)의 이름: 색 역할 · 토큰(--kui-*) · 단계 대표 데모 slug(단계도 같음) · 섹션 id 겹침 없음
//  ⑥ 패키지 문서(README.md + docs/ 영어 이름 문서 10 — scripts/lib/docs.mjs · 결정 196)에 가이드 ⑥(설치 · 사용법)의 코드 예가 글자 그대로 있다
//  ⑦ 코드 블록(121 CodeBlock): 사용법 lang(tsx · ts)이 코드 예와 맞음 · 가이드 lang = 문서 울타리 언어 · 문서 페이지 코드는 CodeBlock lang으로(<pre> 0)
//  ⑧ 가이드 7절(정한 기준 · 넓히는 법): 근거 줄(파일:줄)에 근거 낱말이 있음 · 따른 곳 = 원칙 2의 다섯 · 넓히는 법 코드 예 대조
//  ⑨ 코드 예를 컴파일(D5 찾은 것 1 · 2): 사용법 · 가이드(js · ts · tsx) · 패키지 문서의 ts · tsx · js 울타리 코드 예를 레포 밖 임시 폴더에 파일로 뽑아
//     kriedombu-ui 진입점을 레포 원본에 잇고 tsc — 정의 안 한 이름(TS2304 · TS2552 · TS18004 — 코드 예 밖 데이터 · 상태)만 거르고 나머지 오류는 실패(속성 · 필수 속성 · 형).
//     코드 예가 import하는 바깥 패키지(import · css @import)는 설치 줄(가이드 add · 문서에 같은 글)의 pnpm add에 있다
//  ⑩ 내보낸 이름(형 말고 — 컴포넌트 · 훅 · 함수 · 값)은 모두 문서 어딘가에 있다(D5 권고 12): 패키지 문서 · 가이드(data · page) · 사용법 · 컴포넌트 목록 레지스트리.
//     목차의 「Cell*」 형식은 앞이 같은 이름. 사용법에 없는 도우미는 docs/api.md 「Additional exports」에 적는다
//  ⑪ 앱 루트에 한 번 두는 컴포넌트(components의 내보낸 함수 중 JSDoc @root)는 루트 레이아웃 섹션(가이드 root · docs/getting-started.md 「## 5.」 섹션)에 이름이 있다(D8 후속)
//  ⑫ 템플릿 선택(D10 ④ · ⑤): 가이드 TEMPLATE_PICK = 내보낸 템플릿(…Page · …Frame) · 예제 페이지(example · file) = 예제 페이지 레지스트리 examples/examples.json
//     (페이지 템플릿은 /examples/<slug> · 셸 템플릿은 그 셸을 쓰는 첫 페이지) · 샘플 화면(samples) = 샘플 화면 레지스트리 경로 · docs/templates.md 종류 표에 템플릿 행 · 예제 페이지 표 행(경로 · 파일 · 샘플 화면)이 같은 값 · 린트 안내가 페이지 템플릿을 모두 부름
//  ⑭ 코드 예를 쓰는 앱의 린트 형식으로(D10 ⑥ 고침 1 — README 12절 예시가 next 린트 경고였음): ⑨의 코드 예 모두(사용법 · 가이드 · README · 추가 코드 예)를
//     scripts/fixtures/kit-app(eslint-config-next 뒤에 kuiLint)로 린트해 오류 · 경고 0(앱의 --max-warnings 0). 코드 예이라 생기는 것(쓰는 곳이 코드 예 밖인 값 ·
//     컴포넌트 몸통 없이 적은 훅)과 컴포넌트 자기 페이지 사용법의 자기 뼈대만 뺌(scripts/lib/lint-snippets.mjs)
//  ⑮ useSearchParams를 호출하는 코드 예는 Suspense 경계를 보인다(D10 ⑥ 고침 2 — 정적 경로의 next build 실패를 가르치지 않게)
//  ⑯ 설치 줄의 버전 태그(#v<버전>)가 package.json version과 같다 — 패키지 문서 · 가이드(결정 167) · CHANGELOG 맨 위 버전 섹션도 같다(결정 196)
//  ⑰ 컴포지션 린트 규칙 목록 = 원본 RULES(components/lint/rules.ts) — docs/checks.md 「### N rules」의 N · 표 행 이름 · 가이드 lint 안내의 「규칙 N」과 규칙 이름(결정 198 ③ — 직접 적은 수가 규칙을 더할 때마다 어긋났다) ·
//     패키지 문서 어디든 「N규칙」 · 「| 컴포지션 린트 규칙 | N |」(결정 208)
//  ⑲ 피어 = 설치 줄 — package.json peerDependencies마다 가이드 add · 문서 1절 설치 코드의 pnpm add 줄에 「이름@범위」 그대로 · 글의 「피어 의존성 N개」 = 피어 수
//     (쓰는 앱 요청 K-38 — 피어를 더해도 설치 줄 · 수가 따라오지 않으면 앱이 그 피어를 깔지 않는다)
//  ⑱ docs/intro.md Scale 표의 「데모 앱 컴포넌트 목록」 · 「템플릿 / 예제 페이지」 행 = 레지스트리 · examples/examples.json에서 센 수(결정 208)
// 환경: USAGE_FILE · GUIDE_FILE · DOCS_FILE(문서 세트 대신 파일 하나) · CODE_VIEW_FILES · TEMPLATES_INDEX · ASSEMBLY_FILE(위반 주입 테스트용 — 기본 app/(kui)/parts/usage.ts · app/(kui)/guide/data.ts · 사용법 블록 · 가이드 화면)
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

import ts from "typescript"

import { compileSnippets, packageOf } from "./lib/compile-snippets.mjs"
import { lintSnippets } from "./lib/lint-snippets.mjs"
import { entries, members, tokenNames } from "./lib/contract-read.mjs"
import { layers, parts, screens } from "./lib/paths.mjs"
import { DOC_FILES, readDocs, setupSection, SETUP_DOC } from "./lib/docs.mjs"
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

// 속성이 계약에 있는가 — 컴포넌트는 계약의 공개 속성(갈래형은 갈래마다) · aria-* · data-*, 훅 · 함수는 호출하는 형식 안의 이름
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

/** 코드 예 검사 — where: 「사용법 button」 형식 · wantEntry: 그 진입점에서 import해야 하는 것(앱 공용) */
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
    fail(`${where} — 앱 공용 컴포넌트는 ${wantEntry.join(" · ")}에서 부른다`)
  const body = code
    .split("\n")
    .filter((l) => !/^import\s/.test(l))
    .join("\n")
  // 코드 예 안에서 정의한 컴포넌트(function 이름 — 읽는 사용하는 앱을 Suspense로 감싸는 패턴 · ⑮)는 import가 아님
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
  if (!USAGE[p.slug]) fail(`사용법이 없다 — ${p.slug}(${p.file})`)
for (const s of Object.keys(USAGE))
  if (!slugs.has(s)) fail(`레지스트리에 없는 slug의 사용법 — ${s}`)

// ② ③ ④
for (const p of P) {
  const u = USAGE[p.slug]
  if (!u) continue
  const where = `사용법 ${p.slug}`
  for (const k of ["when", "avoid", "code"])
    if (typeof u[k] !== "string" || !u[k].trim())
      fail(`${where} — ${k}가 비었다`)
  if (!Array.isArray(u.props)) {
    fail(`${where} — props가 목록이 아니다`)
    continue
  }
  if (u.props.length > 5) fail(`${where} — 속성 ${u.props.length}개(5개까지)`)
  if (u.props.length < 3 && !u.propsNote?.trim())
    fail(`${where} — 속성 ${u.props.length}개 — 셋보다 적으면 propsNote에 이유`)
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
    if (!pr.note?.trim()) fail(`${where} — 속성 ${key}의 설명이 비었다`)
    if (pr.of === "토큰") {
      if (!TOKENS.has(pr.name)) fail(`${where} — 토큰 ${pr.name}이 계약에 없다`)
      continue
    }
    if (!M[pr.of]) {
      fail(
        `${where} — 속성의 주인 ${pr.of}이 계약(컴포넌트 · 훅 · 함수)에 없다`
      )
      continue
    }
    if (!own.has(pr.of) && !imported.has(pr.of))
      fail(
        `${where} — 속성의 주인 ${pr.of}이 이 컴포넌트 항목(${p.name})에도 코드 예의 import에도 없다`
      )
    if (!hasProp(pr.of, pr.name))
      fail(`${where} — ${pr.of}에 속성 ${pr.name}이 없다(계약)`)
  }
}

// ⑤ 가이드 — 섹션 id는 겹치지 않는다(목차 · 앵커가 섹션 id로 간다. 「누가 무엇을」 세 줄은 D4-1에서 제거)
const sectionIds = guide.SECTIONS.map((s) => s.id)
for (const id of new Set(sectionIds))
  if (sectionIds.filter((x) => x === id).length > 1)
    fail(`가이드 절 id ${id}가 두 번`)
const roles = new Set([...TOKENS].filter((n) => !n.startsWith("--kui-")))
for (const g of guide.ROLE_GROUPS)
  for (const r of g.roles)
    if (!roles.has(r))
      fail(`가이드 색 역할 ${g.title} — ${r}이 계약의 색 역할에 없다`)
const tokenRows = [
  ...guide.TYPE_STEPS.flatMap((t) => [t.size, t.lh]),
  ...guide.DENSITY_ROWS.map((r) => r.token),
  ...guide.RADIUS_ROWS.map((r) => r.token),
  ...guide.MOTION_ROWS.map((r) => r.token),
  ...guide.EASE_ROWS.map((r) => r.token),
]
for (const t of tokenRows)
  if (!TOKENS.has(`--kui-${t}`))
    fail(`가이드 토큰 ${t} — --kui-${t}이 계약에 없다`)
const layerNames = layers().map((l) => l.name)
const rows = [...P, ...S]
for (const [layer, list] of Object.entries(guide.LAYER_SAMPLES)) {
  if (!layerNames.includes(layer)) fail(`가이드 대표 데모 — 없는 단계 ${layer}`)
  for (const slug of list) {
    const r = rows.find((x) => x.slug === slug)
    if (!r) fail(`가이드 대표 데모 ${layer} — 레지스트리에 없는 ${slug}`)
    else if (r.layer !== layer)
      fail(
        `가이드 대표 데모 ${slug} — 레지스트리의 단계는 ${r.layer}(적은 단계 ${layer})`
      )
  }
}
for (const l of layerNames)
  if (!guide.LAYER_SAMPLES[l]?.length)
    fail(`가이드 대표 데모 — 단계 ${l}에 데모가 없다`)
for (const c of guide.INSTALL) {
  const where = `가이드 사용법 ${c.id}`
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

// ⑥ 패키지 문서(README + docs/ 10 — 패키지에 포함됨)에 가이드 ⑥의 코드 예가 글자 그대로 — 두 곳이 갈라지지 않게
const README = readDocs(root)
for (const c of guide.INSTALL)
  if (!README.includes(c.code))
    fail(
      `패키지 문서(README · docs/) — 가이드 사용법 ${c.id}(${c.title})의 코드 예가 없다(글자 그대로)`
    )

// ⑯ 설치 줄의 버전 태그(github:…#v<버전>) = package.json version — 패키지 문서 · 가이드 모두(2026-12-09 결정 167:
//    README · 가이드가 v0.1.0을 v0.6.1까지 그대로 가르쳤음). 버전을 올리는 커밋(changeset version)에서 함께 고치게 한다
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
    "패키지 문서(README · docs/)에 설치 줄(kriedombu-ui@github:…#v<버전>)이 없다"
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
        `${where} 설치 줄의 버전 태그 #v${v}가 package.json version ${PKG_VERSION}과 다르다 — #v${PKG_VERSION}로`
      )
// ⑯ 덧: CHANGELOG.md 맨 위 버전 섹션 = package.json version — Changesets는 버전 번호만 올리고 CHANGELOG는 직접 쓴다(결정 196)
const topLog = /^## \[(\d+\.\d+\.\d+[^\]]*)\]/m.exec(
  readFileSync(
    path.resolve(root, process.env.CHANGELOG_FILE ?? "CHANGELOG.md"),
    "utf8"
  )
)?.[1]
if (topLog !== PKG_VERSION)
  fail(
    `CHANGELOG.md 맨 위 버전 섹션이 ${topLog ?? "(없음)"} — package.json version ${PKG_VERSION}의 섹션(「## [${PKG_VERSION}](…) — 날짜」)을 맨 위에 쓴다`
  )

// ⑦ 코드 블록(121 CodeBlock — D4 사용자 말 2026-12-01)
//   사용법의 lang은 tsx(기본) · ts뿐이고, JSX가 없는 코드 예는 ts · 있는 코드 예는 tsx — 보이는 언어가 코드와 어긋나지 않는다
//   가이드 ⑥의 lang은 패키지 문서의 같은 코드 예 울타리(```lang)와 같다 · 문서 페이지 코드는 모두 CodeBlock(<pre>를 직접 그리지 않는다)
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
    fail(`사용법 ${p.slug} — lang 「${u.lang}」(tsx · ts만)`)
  const lang = u.lang ?? "tsx"
  if (hasJsx(u.code) && lang !== "tsx")
    fail(`사용법 ${p.slug} — JSX가 있는 코드 예인데 lang ${lang}(tsx)`)
  if (!hasJsx(u.code) && lang !== "ts")
    fail(`사용법 ${p.slug} — JSX가 없는 코드 예인데 lang ${lang}(ts로 적는다)`)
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
      `가이드 사용법 ${c.id} — lang 「${c.lang}」이 kind ${c.kind}와 어긋난다(${KIND_LANGS[c.kind]?.join(" · ")})`
    )
  if (!README.includes("```" + c.lang + "\n" + c.code + "\n```"))
    fail(
      `패키지 문서 — 가이드 사용법 ${c.id}의 울타리 언어가 ${c.lang}이 아니다(\`\`\`${c.lang})`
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

// ⑧ 정한 기준 · 넓히는 법(D4 사용자 말 2026-12-01) — 글을 지어내지 않게
//   근거 줄(CRITERIA_REFS)마다 파일이 있고 · 줄이 파일 안이며 · 그 줄(범위)에 근거 낱말이 있다 · 따른 곳 다섯 = 원칙 2의 다섯 ·
//   넓히는 법 코드 예는 ④와 같은 대조(진입점 · 이름)
const refLines = (r) => {
  const p = path.resolve(root, r.file)
  if (!existsSync(p)) return null
  const all = readFileSync(p, "utf8").split("\n")
  const [a, b = a] = r.line.split("-").map(Number)
  if (!(a >= 1 && b >= a && b <= all.length)) return []
  return all.slice(a - 1, b)
}
for (const r of guide.CRITERIA_REFS ?? []) {
  const where = `가이드 근거 줄 ${r.file}:${r.line}`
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
    fail(`가이드 정한 기준 — 원칙 2의 「${n}」이 따른 곳에 없다`)
if (guide.PALETTE_NEW_BRAND)
  checkCode("가이드 팔레트 넓히기 코드", guide.PALETTE_NEW_BRAND.code)

// ⑨ 코드 예 컴파일 · 설치 줄
const SNIPPETS = [
  ...P.filter((p) => USAGE[p.slug]?.code).map((p) => ({
    where: `사용법 ${p.slug}`,
    code: USAGE[p.slug].code,
    // ⑭ 컴포넌트 자기 페이지는 자기 뼈대를 보여도 된다(템플릿을 짜는 쪽의 참조 — 앱이 옮겨 쓰는 매니페스트는 대신 쓰는 템플릿의 코드 예)
    allowSkeleton: p.name.split(" · ").map((n) => n.replace(/\*$/, "")),
  })),
  ...guide.INSTALL.filter((c) => ["tsx", "ts", "js"].includes(c.lang)).map(
    (c) => ({
      where: `가이드 사용법 ${c.id}`,
      code: c.code,
      lang: c.lang,
    })
  ),
  ...(guide.PALETTE_NEW_BRAND
    ? [
        {
          where: "가이드 팔레트 넓히기 코드",
          code: guide.PALETTE_NEW_BRAND.code,
        },
      ]
    : []),
]
// ⑬ 사용법 추가 코드 예(D10 ⑤ — 컴포넌트 매니페스트의 코드 예 셋을 채움): 이름이 계약 컴포넌트 · 코드 예가 그 이름을 씀(import 줄 밖) · ④ import 대조 · ⑨ 컴파일
for (const [name, codes] of Object.entries(EXAMPLES)) {
  if (M[name]?.kind !== "components")
    fail(
      `사용법 추가 코드 예 ${name} — 계약 컴포넌트 이름이 아니다(app/(kui)/parts/_usage/examples.ts)`
    )
  for (const [k, code] of codes.entries()) {
    const where = `사용법 추가 코드 예 ${name} ${k + 1}`
    const body = code
      .split("\n")
      .filter((l) => !/^import\s/.test(l))
      .join("\n")
    if (!new RegExp(`(^|[^\\w.$])${name}\\b`).test(body))
      fail(`${where} — 코드 예가 ${name}을 쓰지 않는다`)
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
      where: `패키지 문서 ${m[1]} 코드 예 ${fence}`,
      code: m[2],
      lang: m[1],
    })
}
const compiled = compileSnippets(SNIPPETS)
for (const e of compiled.errors)
  fail(`${e.where}${e.line ? `:${e.line}` : ""} — 컴파일 TS${e.code} ${e.text}`)
// ⑭ 코드 예를 쓰는 앱의 린트 형식(scripts/fixtures/kit-app — eslint-config-next 뒤에 kuiLint)로 — 오류 · 경고 0(앱의 --max-warnings 0)
for (const h of await lintSnippets(SNIPPETS))
  fail(
    `${h.where}:${h.line} — 앱 린트 ${h.severity === 2 ? "오류" : "경고"} ${h.ruleId} ${h.message}`
  )
// ⑮ useSearchParams를 호출하는 코드 예는 읽는 사용하는 앱을 Suspense 경계로 감싼 패턴을 보인다(D10 ⑥ 고침 2 — Next: 정적으로 미리 그리는 경로에서 경계가 없으면
//     next build 실패 missing-suspense-with-csr-bailout. 코드 예는 앱 레이아웃 · 페이지에 그대로 옮겨진다)
for (const x of SNIPPETS)
  if (/\buseSearchParams\s*\(/.test(x.code) && !/<Suspense\b/.test(x.code))
    fail(
      `${x.where} — useSearchParams를 읽는데 Suspense 경계가 없다(정적 경로의 next build 실패 — 읽는 사용하는 앱만 <Suspense>로)`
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
if (!installed.size) fail("가이드 사용법 add — pnpm add 줄을 읽지 못했다")
// ⑲ 피어 = 설치 줄(이름@범위 그대로) · 「피어 의존성 N개」 = 피어 수
{
  const peers = Object.entries(
    JSON.parse(readFileSync(path.resolve(root, "package.json"), "utf8"))
      .peerDependencies ?? {}
  )
  const specsOf = (code) =>
    new Map(
      code
        .split("\n")
        .filter((l) => /^pnpm add\b/.test(l))
        .flatMap((l) => l.split(/\s+/).slice(2))
        .filter((t) => !t.startsWith("-"))
        .map((t) => {
          const i = t.lastIndexOf("@")
          return i > 0 ? [t.slice(0, i), t.slice(i + 1)] : [t, ""]
        })
    )
  const setupCode =
    setupSection(root, 1).match(/^```bash\n([\s\S]*?)^```/m)?.[1] ?? ""
  if (!setupCode) fail(`${SETUP_DOC} 「## 1.」 절에 bash 설치 코드가 없다`)
  for (const [where, code] of [
    ["가이드 사용법 add", addLine],
    [`${SETUP_DOC} 1절 설치 코드`, setupCode],
  ]) {
    const specs = specsOf(code)
    for (const [name, range] of peers)
      if (specs.get(name) !== range)
        fail(
          `${where} — 피어 ${name}@${range}가 pnpm add 줄에 없다(${specs.has(name) ? `${name}@${specs.get(name)}로 적힘` : "없음"})`
        )
  }
  const guideAdd = guide.INSTALL.find((c) => c.id === "add")
  for (const [where, text] of [
    ["가이드 사용법 add", `${guideAdd?.title ?? ""} ${guideAdd?.note ?? ""}`],
    ["패키지 문서", README],
  ])
    for (const m of text.matchAll(/피어 의존성 (\d+)개/g))
      if (Number(m[1]) !== peers.length)
        fail(
          `${where} — 「피어 의존성 ${m[1]}개」인데 package.json 피어는 ${peers.length}개`
        )
}
const uses = new Map(compiled.modules)
for (const c of guide.INSTALL.filter((x) => x.kind === "css"))
  for (const m of c.code.matchAll(/@import\s+"([^"]+)"/g)) {
    const pk = packageOf(m[1])
    if (pk)
      (uses.get(pk) ?? uses.set(pk, []).get(pk)).push(`가이드 사용법 ${c.id}`)
  }
for (const [pk, where] of uses)
  if (!installed.has(pk))
    fail(
      `${pk} — 코드 예가 부르는데 설치 줄(pnpm add)에 없다(${[...new Set(where)].slice(0, 3).join(" · ")})`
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
    `내보냈는데 문서(README · docs/ · 가이드 · 사용법 · 컴포넌트 목록)에 없는 이름 ${undocumented.length} — 사용법이나 docs/api.md 「Additional exports」에: ${undocumented.join(" · ")}`
  )

// ⑪ 앱 루트에 한 번 두는 컴포넌트(JSDoc @root)는 루트 레이아웃 섹션(가이드 root · docs/getting-started.md 「## 5.」 섹션)의 코드 예이나 설명에 이름이 있다
//    (D8 후속 — admin-web 보고 「README 5절에 LeaveGuard를 앱 루트에 한 번 두라는 자리가 없습니다. 없으면 useLeaveGuard만으로는 창이 뜨지 않습니다」.
//    원인 패턴: 훅이 기대는 루트 컴포넌트가 설치 안내에 없어 앱이 빠뜨리면 조용히 아무 일도 없음 — LeaveGuard · NavProgress가 같은 패턴)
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
if (!ROOT_PARTS.length) fail("루트 컴포넌트(@root)를 하나도 찾지 못했다")
if (!rootSection) fail("가이드에 루트 레이아웃 절(id root)이 없다")
if (!readmeRoot) fail(`${SETUP_DOC}에 「## 5.」 절이 없다`)
const named = (text, n) => new RegExp(`(^|[^\\w$])${n}(?![\\w$])`).test(text)
for (const n of ROOT_PARTS) {
  if (
    rootSection &&
    !named(`${rootSection.code}\n${rootSection.note ?? ""}`, n)
  )
    fail(
      `루트 컴포넌트 ${n}(@root)이 가이드 루트 레이아웃 절(root)의 코드 예 · 설명에 없다 — 앱이 빠뜨리면 조용히 아무 일도 없다`
    )
  if (readmeRoot && !named(readmeRoot, n))
    fail(`루트 컴포넌트 ${n}(@root)이 ${SETUP_DOC} 「## 5.」 절에 없다`)
}

// ⑫ 템플릿 선택(D10 ④): 가이드 TEMPLATE_PICK의 이름 = components/templates의 내보낸 템플릿(…Page · …Frame — 하위 컴포넌트 빼고) ·
//    예제 페이지는 샘플 화면 레지스트리 경로 · docs/templates.md 종류 표 · 예제 페이지 표 행(결정 196 — 글은 다시 써도 사실은 같게) · 컴포지션 린트 안내(TEMPLATE_GUIDE)가 페이지 템플릿을 모두 부름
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
  fail("components/templates에서 템플릿 이름을 하나도 찾지 못했다")
for (const n of tplExports)
  if (!pickNames.includes(n))
    fail(`템플릿 ${n}이 가이드 템플릿 선택(TEMPLATE_PICK)에 없다`)
for (const n of pickNames)
  if (!tplExports.includes(n))
    fail(`템플릿 선택의 ${n}은 components/templates가 내보낸 템플릿이 아니다`)
const screenPaths = new Set(screens().map((s) => s.path))
const EXAMPLE_PAGES = JSON.parse(
  readFileSync(path.join(root, "examples/examples.json"), "utf8")
)
/** 템플릿 이름 → 예제 페이지 주소 · 패키지 파일(examples.json에서) */
const exampleOf = (name) => {
  const page = EXAMPLE_PAGES.pages.find((p) => p.template === name)
  if (page)
    return {
      path: `/examples/${page.slug}`,
      file: `dist/examples/${page.slug}.tsx`,
    }
  const frame = EXAMPLE_PAGES.frames.find((f) => f.template === name)
  const first = EXAMPLE_PAGES.pages.find((p) => p.frame === name)
  if (frame && first)
    return {
      path: `/examples/${first.slug}`,
      file: `dist/examples/${frame.slug}.tsx`,
    }
  return null
}
// 템플릿 문서(docs/templates.md — 결정 196)는 글을 사람에게 맞춰 다시 쓴다. 갈라지면 안 되는 사실만 행마다 대조한다:
//   ① 종류 표(셸 템플릿 「## Shell frames」 · 페이지 템플릿 「## Page frames」)에 그 템플릿 행이 있다
//   ② 예제 페이지 표 행 = 예제 페이지 경로 · 패키지 파일 · 샘플 화면(가이드와 같은 값 · 같은 순서)
const TPL_DOC = process.env.DOCS_FILE
  ? README
  : readFileSync(path.resolve(root, "docs/templates.md"), "utf8")
const tplTable = (head) =>
  TPL_DOC.split(new RegExp(`^## ${head}$`, "m"))[1]?.split(/^## /m)[0] ?? ""
const exampleRow = (r) =>
  `| \`${r.name}\` | \`${r.example}\` | \`kriedombu-ui/${r.file}\` | ${(r.samples ?? []).map((p) => "`" + p + "`").join(", ")} |`
for (const r of pick) {
  const want = exampleOf(r.name)
  if (!want)
    fail(`템플릿 선택 ${r.name}의 예제 페이지가 examples/examples.json에 없다`)
  else if (r.example !== want.path || r.file !== want.file)
    fail(
      `템플릿 선택 ${r.name}의 예제 페이지 ${r.example} · ${r.file}가 examples/examples.json(${want.path} · ${want.file})과 다르다`
    )
  if (!screenPaths.has(r.example))
    fail(
      `템플릿 선택 ${r.name}의 예제 페이지 ${r.example}가 샘플 화면 레지스트리(app/(sample)/_sample/registry.ts — 예제 페이지 항목)에 없다`
    )
  if (!r.samples?.length) fail(`템플릿 선택 ${r.name}에 샘플 화면이 없다`)
  for (const p of r.samples ?? [])
    if (!screenPaths.has(p))
      fail(
        `템플릿 선택 ${r.name}의 샘플 화면 ${p}가 샘플 화면 레지스트리(app/(sample)/_sample/registry.ts) 경로가 아니다`
      )
  const kindHead = r.kind === "셸" ? "Shell frames" : "Page frames"
  if (!new RegExp(`^\\| \`${r.name}\` \\|`, "m").test(tplTable(kindHead)))
    fail(
      `docs/templates.md 「${kindHead}」 표에 ${r.name} 행이 없다(가이드 종류 ${r.kind})`
    )
  if (!TPL_DOC.includes(exampleRow(r)))
    fail(
      `docs/templates.md 예제 페이지 표의 ${r.name} 행이 가이드(예제 페이지 · 파일 · 샘플 화면)와 다르다 — 이 행으로: ${exampleRow(r)}`
    )
}
if (!/no-page-skeleton/.test(TPL_DOC))
  fail(
    "docs/templates.md에 템플릿 밖 페이지 레이아웃을 막는 린트(no-page-skeleton) 안내가 없다"
  )
const tplGuide =
  readFileSync(ASSEMBLY_FILE, "utf8").match(
    /export const TEMPLATE_GUIDE =\s*"([^"]*)"/
  )?.[1] ?? ""
if (!tplGuide) fail("컴포지션 린트 안내 TEMPLATE_GUIDE를 찾지 못했다")
for (const r of pick.filter((x) => x.kind === "페이지"))
  if (tplGuide && !named(tplGuide, r.name))
    fail(
      `컴포지션 린트 안내(TEMPLATE_GUIDE)가 페이지 템플릿 ${r.name}을 부르지 않는다`
    )

// ⑰ 컴포지션 린트 규칙 목록 = 원본 RULES — 문서 · 가이드가 직접 적은 수 · 이름이 규칙을 더할 때 어긋나지 않게(결정 198 ③)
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
  if (!ruleRows.has(r)) fail(`docs/checks.md 규칙 표에 ${r} 행이 없다`)
for (const r of ruleRows)
  if (!RULE_NAMES.includes(r))
    fail(`docs/checks.md 규칙 표의 ${r}는 원본 규칙(RULES)에 없다`)
const lintNote = guide.INSTALL.find((c) => c.id === "lint")?.note ?? ""
if (!lintNote) fail("가이드 INSTALL에 lint 안내가 없다")
else {
  const want = `규칙 ${KO_NUM(RULE_NAMES.length)}:`
  if (!lintNote.includes(want))
    fail(
      `가이드 lint 안내의 규칙 수가 원본과 다르다 — 「${want}」(RULES ${RULE_NAMES.length}개)`
    )
  for (const r of RULE_NAMES)
    if (!new RegExp(`\\(${r}\\b`).test(lintNote))
      fail(`가이드 lint 안내에 규칙 ${r}의 설명(「(${r} …」)이 없다`)
}
// ⑰ 이어서 — 패키지 문서(README · docs 10) 어디든 손으로 적은 규칙 수(「N규칙」 · 「| 컴포지션 린트 규칙 | N |」) = RULES 수
// (결정 208 — checks.md 제목만 보다가 intro.md · checks.md 표 · ai-agents.md에 16이 남았다)
let ruleCounts = 0
for (const doc of DOC_FILES) {
  const text = readDocs(root, doc)
  for (const m of text.matchAll(
    /(\d+)\s?규칙|컴포지션 린트 규칙 \| (\d+) \|/g
  )) {
    ruleCounts++
    if (Number(m[1] ?? m[2]) !== RULE_NAMES.length)
      fail(
        `${doc} 「${m[0]}」 — 원본 규칙은 ${RULE_NAMES.length}개(components/lint/rules.ts RULES)`
      )
  }
}
if (!process.env.DOCS_FILE && ruleCounts === 0)
  fail("패키지 문서에서 규칙 수 표기를 하나도 못 찾음 — 찾는 패턴이 낡았음")

// ⑱ docs/intro.md 「Scale」 표의 셀 수 있는 행 = 코드에서 센 수(결정 208 — 예제 페이지 10 ↔ 실제 7)
// 데모 앱 컴포넌트 목록(레지스트리 · 단계별 — 0인 단계는 뺌) · 템플릿 / 예제 페이지(examples/examples.json frames · pages)
{
  const intro = readDocs(root, process.env.INTRO_FILE ?? "docs/intro.md")
  const P = parts()
  const byLayer = layers()
    .map((l) => [l.name, P.filter((p) => p.layer === l.name).length])
    .filter(([, n]) => n > 0)
    .map(([name, n]) => `${name} ${n}`)
    .join(", ")
  const ex = JSON.parse(
    readFileSync(path.resolve(root, "examples/examples.json"), "utf8")
  )
  const pages = ex.pages.length
  const frames = ex.frames.length
  for (const want of [
    `| 데모 앱 컴포넌트 목록 | ${P.length} (${byLayer}) |`,
    `| 템플릿 / 예제 페이지 | ${pages + frames} (셸 ${frames}, 페이지 ${pages}) / ${pages} |`,
  ])
    if (!intro.includes(want))
      fail(
        `docs/intro.md Scale 표에 「${want}」가 없다 — 코드에서 센 수와 다름`
      )
}

if (failures.length) {
  console.error(
    `사용법 검사 실패 ${failures.length}\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `사용법 검사 통과 — 컴포넌트 ${P.length}(사용법 ${Object.keys(USAGE).length}) · 속성 ${P.reduce((n, p) => n + USAGE[p.slug].props.length, 0)} · 코드 예 ${P.length + guide.INSTALL.filter((c) => c.kind === "js").length}(컴파일 ${SNIPPETS.length}) · 설치 ${installed.size} · 문서에 있는 이름 ${[...KIND].filter(([, k]) => k !== "types").length} · 가이드 이름 ${tokenRows.length + guide.ROLE_GROUPS.flatMap((g) => g.roles).length}`
)
