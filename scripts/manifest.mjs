// 컴포넌트 매니페스트(액션플랜 D10 ⑤ 「에이전트 지식을 계약에서 생성」) — 계약 · 레지스트리 · 사용법 · 컴포지션 필드에서 컴포넌트(템플릿 포함)마다 JSON 하나를 만든다
//   나오는 곳: components/manifest/index.json(목차 · 그룹) + components/manifest/components/<이름>.json → 패키지 dist/manifest/…(pkg-build가 JSON을 그대로 옮김)
//   형식은 Storybook 컴포넌트 매니페스트(components.json — id · name · path · import · summary · description · jsDocTags · stories[{ id · name · snippet }])를 따르고,
//   속성은 react-docgen 속성 형식({ required · tsType: { name } · defaultValue: { value } · description })로 계약(contract/openapi.yaml x-kui)에서 옮긴다.
//   표준에 없는 컴포지션 필드(layer · allowedIn · mustNotContain · replaces · surface · template · examples)는 같은 이름으로 덧붙인다 — 직접 적는 곳은 components/lint/assembly-fields.ts 하나
//   읽는 곳(한 자료):
//     계약 x-kui components            이름 · 진입점 · 원본 · 속성(형 · 필수 · 기본 · 종류)
//     컴포넌트 목록 레지스트리 _registry          단계(layer) · 페이지(slug · 제목) — 레지스트리 항목이 없는 하위 컴포넌트는 같은 원본 파일의 레지스트리 항목
//     사용법 usage.ts(check:usage 출처) summary(언제) · avoid(사용하지 않을 때) · 속성 설명 · 첫 코드 예
//     원본 JSDoc                       description · jsDocTags
//     컴포지션 필드 assembly-fields.ts      replaces · allowedIn · mustNotContain · notSurface · template(린트 · 렌더 검사가 읽는 같은 데이터)
//     판정 데이터 kui-names.json          surface(서피스 컴포넌트 — 「@surface」를 mustNotContain에)
//     예제 페이지 examples/examples.json    템플릿마다 예제 페이지 파일(dist/examples/<slug>.tsx)
//   코드 토막 셋(stories — 이름은 개발자 글 용어(결정 112): 데모 앱 · 샘플 화면): 쓰는 법 코드 → 패키지 문서(README · docs/ 10) 울타리 → 황금 페이지 · 데모 앱 부품 페이지(_demos) · 샘플 화면 · 데모 앱 루트에서
//     그 컴포넌트가 그려진 JSX 조각(TS 구문 트리로 잘라 패키지 import만 다시 붙임 · data-testid · className · key를 제거하고 · 데모 앱 안쪽 컴포넌트가 든 조각은 버림 ·
//     30줄이 넘으면 깊은 자식을 「<>{/* … */}</>」로 접음) → 사용법 추가 코드 예(app/(kui)/parts/_usage/examples.ts) 순서로 모아
//     ① check:usage와 같은 compileSnippets(레포 밖 임시 폴더 · tsc)로 컴파일하고 ② 앱의 형태(scripts/fixtures/kit-app — eslint-config-next 뒤에 kuiLint)로
//     check:usage ⑭와 같은 lintSnippet(scripts/lib/lint-snippets.mjs)으로 린트해 오류 · 경고(next 규칙 포함 — D10 ⑥ 고침 1)가 없는 앞 셋을 쓴다(같은 글은 하나). 템플릿 안에서만 그리는 페이지 레이아웃(allowedIn @templates) · 후보가 템플릿 밖 페이지 레이아웃에 걸린 컴포넌트 · 주인이 페이지 레이아웃인 하위 컴포넌트는
//     그 페이지 레이아웃을 대신하는 템플릿의 코드 예(「대신 쓰는 템플릿 …」)로 채운다 — 앱 코드는 그 템플릿을 쓴다
// 사용: pnpm manifest(쓰기) · pnpm check:manifest(= node scripts/manifest.mjs --check — 다시 만든 것 = 커밋한 것 · 아래 대조)
//   대조: 계약 컴포넌트마다 매니페스트 · 매니페스트마다 계약 컴포넌트 · 코드 예 셋 · 컴포지션 필드의 이름(필드 키 · allowedIn · mustNotContain · skeleton)이 계약 컴포넌트 · 그룹 · 레이아웃 요소 ·
//     「@templates」를 쓰는 컴포넌트 = 템플릿의 skeleton에 적힌 컴포넌트 · 예제 페이지 레지스트리 ↔ examples/*.tsx ↔ 샘플 화면 레지스트리 ↔ 경로 지도(app/examples/[slug]) ·
//     앱 AGENTS.md 샘플(components/manifest/AGENTS.md)의 경로가 패키지 위치에 있음 · 패키지 문서가 그 데모를 가리킴
// 환경: MANIFEST_DIR(쓰는 · 읽는 위치 — 위반 주입 테스트용 · 기본 components/manifest)
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

import * as prettier from "prettier"
import ts from "typescript"

import {
  ASSEMBLY_FIELDS,
  GROUPS,
  NESTING_ALLOWED_PAIRS,
} from "../components/lint/assembly-fields.ts"

import { compileSnippets } from "./lib/compile-snippets.mjs"
import { lintSnippet } from "./lib/lint-snippets.mjs"
import { layers, parts, screens } from "./lib/paths.mjs"
import { DOC_FILES, readDocs } from "./lib/docs.mjs"
import { relPath } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")
const CHECK = process.argv.includes("--check")
const OUT = path.resolve(
  root,
  process.env.MANIFEST_DIR ?? "components/manifest"
)
const CONTRACT = path.join(root, "contract/openapi.yaml")
const NAMES = path.join(root, "components/lint/kui-names.json")
const EXAMPLE_PAGES = path.join(root, "examples/examples.json")
const AGENTS = path.join(OUT, "AGENTS.md")
const SNIPPET_LINES = 30
const STORIES = 3
const failures = []
const fail = (m) => failures.push(m)
const read = (f) => readFileSync(path.resolve(root, f), "utf8")
const load = async (f) => import(pathToFileURL(path.resolve(root, f)).href)
const kebab = (s) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase()
const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
        .flatMap((d) =>
          d.isDirectory()
            ? walk(path.join(dir, d.name))
            : [path.join(dir, d.name)]
        )
    : []

// ── 계약 x-kui components — 속성의 형 · 필수 · 기본 · 종류(only) · 출처(from)까지 ──
function contractComponents() {
  const L = readFileSync(CONTRACT, "utf8").split("\n")
  const start = L.indexOf("x-kui:")
  const at = L.findIndex((l, k) => k > start && l === "  components:")
  if (start < 0 || at < 0)
    throw new Error("계약에서 x-kui.components를 찾지 못했다")
  const unq = (s) =>
    JSON.parse(s.trim().startsWith('"') ? s.trim() : JSON.stringify(s.trim()))
  const field = (body, key) => {
    const m = body.match(
      new RegExp(`(?:^|[{,])\\s*${key}:\\s*("(?:[^"\\\\]|\\\\.)*"|[^,}]+)`)
    )
    return m ? unq(m[1]) : undefined
  }
  const out = {}
  let name = null
  let inAttrs = false
  for (let k = at + 1; k < L.length; k++) {
    const l = L[k]
    if (l.trim() && !l.startsWith("    ")) break
    const head = l.match(/^ {4}([\w$]+):$/)
    if (head) {
      name = head[1]
      out[name] = { attributes: {}, passthrough: [] }
      inAttrs = false
      continue
    }
    const f = l.match(/^ {6}(\w+):\s*(.*)$/)
    if (f && name) {
      inAttrs = f[1] === "attributes"
      if (f[1] === "entry" || f[1] === "source" || f[1] === "props")
        out[name][f[1]] = unq(f[2])
      if (f[1] === "passthrough")
        out[name].passthrough = JSON.parse(f[2] || "[]")
      continue
    }
    const a = l.match(/^ {8}([\w$-]+):\s*\{(.*)\}\s*$/)
    if (a && name && inAttrs)
      out[name].attributes[a[1]] = {
        type: field(a[2], "type"),
        required: field(a[2], "required") === "true",
        default: field(a[2], "default"),
        only: field(a[2], "only"),
        from: field(a[2], "from"),
      }
  }
  if (Object.keys(out).length < 10)
    throw new Error("계약에서 컴포넌트를 읽지 못했다 — 형식이 바뀌었는가")
  return out
}

// ── 원본 JSDoc — export function 이름 · export const 이름의 설명 · 태그 ──
const docCache = new Map()
function jsDocOf(source, name) {
  if (!docCache.has(source)) {
    const text = read(source)
    const sf = ts.createSourceFile(source, text, ts.ScriptTarget.Latest, true)
    const docs = new Map()
    const take = (node, n) => {
      const all = (node.jsDoc ?? []).at(-1)
      if (!all) return
      const description = ts.getTextOfJSDocComment(all.comment)?.trim() ?? ""
      const tags = {}
      for (const t of all.tags ?? []) {
        const k = t.tagName.text
        ;(tags[k] ??= []).push(
          ts.getTextOfJSDocComment(t.comment)?.trim() ?? ""
        )
      }
      docs.set(n, { description, tags })
    }
    for (const st of sf.statements) {
      if (ts.isFunctionDeclaration(st) && st.name) take(st, st.name.text)
      if (ts.isVariableStatement(st))
        for (const d of st.declarationList.declarations)
          if (ts.isIdentifier(d.name)) take(st, d.name.text)
    }
    docCache.set(source, docs)
  }
  return docCache.get(source).get(name) ?? { description: "", tags: {} }
}

// ── 속성 JSDoc — 컴포넌트 첫 인자 형의 속성마다, 이 레포 원본(node_modules 밖)에 선언된 JSDoc 설명(결정 213).
//    react-aria · React에서 물려받은 속성의 영어 설명은 넣지 않는다. 사용법 노트(_usage props)가 있으면 그것이 먼저 ──
let propProgram = null
const propDocCache = new Map()
function propDocsOf(sources, source, name) {
  propProgram ??= ts.createProgram(
    [...new Set(sources)].map((s) => path.resolve(root, s)),
    {
      noEmit: true,
      skipLibCheck: true,
      jsx: ts.JsxEmit.ReactJSX,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      allowImportingTsExtensions: true,
    }
  )
  const key = `${source}#${name}`
  if (propDocCache.has(key)) return propDocCache.get(key)
  const checker = propProgram.getTypeChecker()
  const sf = propProgram.getSourceFile(path.resolve(root, source))
  const docs = new Map()
  const mod = sf && checker.getSymbolAtLocation(sf)
  const exp =
    mod && checker.getExportsOfModule(mod).find((s) => s.name === name)
  if (exp) {
    const sym =
      exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp
    const p0 = checker
      .getTypeOfSymbolAtLocation(sym, sf)
      .getCallSignatures()[0]
      ?.getParameters()[0]
    // 유니언(예: kind로 갈리는 props)은 갈래마다 속성을 읽는다 — getProperties()는 모든 갈래에 같이 있는 것만 준다
    const pt = p0 && checker.getTypeOfSymbolAtLocation(p0, sf)
    const parts = pt ? (pt.isUnion() ? [pt, ...pt.types] : [pt]) : []
    for (const t of parts)
      for (const pr of t.getProperties()) {
        if (docs.has(pr.name)) continue
        const own = (pr.declarations ?? []).some(
          (d) => !d.getSourceFile().fileName.includes("/node_modules/")
        )
        const d = ts
          .displayPartsToString(pr.getDocumentationComment(checker))
          .trim()
        if (own && d) docs.set(pr.name, d)
      }
  }
  propDocCache.set(key, docs)
  return docs
}

// ── JSX 조각 — 파일에서 그 컴포넌트가 그려진 요소를 잘라 패키지 import만 다시 붙인다 ──
const PKG_MODULE = (m) =>
  m === "kriedombu-ui" ||
  m.startsWith("kriedombu-ui/") ||
  m === "react" ||
  m === "lucide-react" ||
  /^next\//.test(m)
const fileCache = new Map()
function parsed(file) {
  if (!fileCache.has(file)) {
    const text = read(file)
    const sf = ts.createSourceFile(
      file,
      text,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    )
    const imports = new Map() // 이름 → 모듈
    for (const st of sf.statements)
      if (
        ts.isImportDeclaration(st) &&
        st.importClause &&
        !st.importClause.isTypeOnly
      ) {
        const mod = st.moduleSpecifier.text
        const c = st.importClause
        if (c.name) imports.set(c.name.text, { mod, def: true })
        if (c.namedBindings && ts.isNamedImports(c.namedBindings))
          for (const e of c.namedBindings.elements)
            if (!e.isTypeOnly)
              imports.set(e.name.text, {
                mod,
                def: false,
                orig: e.propertyName?.text,
              })
      }
    const elements = []
    const visit = (node, parents) => {
      if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = (
          ts.isJsxElement(node) ? node.openingElement : node
        ).tagName.getText(sf)
        elements.push({ node, tag, parents })
        parents = [...parents, node]
      }
      ts.forEachChild(node, (c) => visit(c, parents))
    }
    visit(sf, [])
    fileCache.set(file, { sf, text, imports, elements })
  }
  return fileCache.get(file)
}
const tagRoot = (tag) => tag.split(".")[0]
// 요소의 글 — data-testid(JSX 속성 · 데이터 객체의 키) · className을 제거하고, fold가 있으면 깊이 fold-1 요소의 자식을 「<>{/* … */}</>」 하나로 접는다
//  (빈 주석 「{/* … */}」만 두면 자식이 없는 것이 되어 children이 필수인 컴포넌트가 컴파일되지 않는다 — 조각 요소로 둔다)
function elementText(node, sf, fold) {
  const edits = []
  const visit = (n, depth, inAttr) => {
    if (ts.isJsxAttribute(n)) {
      const nm = n.name.getText(sf)
      if (nm === "data-testid" || nm === "className")
        edits.push([n.getFullStart(), n.getEnd(), ""])
      else if (n.initializer) visit(n.initializer, depth, true)
      return
    }
    // 데이터 속성(헤더 · 액션 데이터 객체)의 "data-testid"도 — 뒤 쉼표까지 지운다(prettier가 다시 맞춤)
    if (
      ts.isPropertyAssignment(n) &&
      ts.isStringLiteral(n.name) &&
      n.name.text === "data-testid"
    ) {
      const after = sf.text.slice(n.getEnd()).match(/^\s*,/)
      edits.push([
        n.getFullStart(),
        n.getEnd() + (after ? after[0].length : 0),
        "",
      ])
      return
    }
    if (ts.isJsxElement(n) && fold !== null && !inAttr && depth === fold - 1) {
      const kids = n.children.filter(
        (c) => !(ts.isJsxText(c) && !c.text.trim())
      )
      if (kids.length) {
        visit(n.openingElement, depth, inAttr)
        edits.push([
          n.openingElement.getEnd(),
          n.closingElement.getStart(sf),
          "<>{/* … */}</>",
        ])
        return
      }
    }
    // depth = 가장 가까운 요소의 깊이(루트 0) — 자식 요소는 하나 더
    ts.forEachChild(n, (c) =>
      visit(
        c,
        ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c) ? depth + 1 : depth,
        inAttr
      )
    )
  }
  visit(node, 0, false)
  const base = node.getStart(sf)
  let text = sf.text.slice(base, node.getEnd())
  for (const [s, e, r] of edits.sort((a, b) => b[0] - a[0]))
    text = text.slice(0, s - base) + r + text.slice(e - base)
  return text
}
const IDENT = /[A-Za-z_$][\w$]*/g
async function format(code) {
  const out = await prettier.format(code, {
    parser: "typescript",
    filepath: "x.tsx",
    semi: false,
    trailingComma: "es5",
    printWidth: 80,
    plugins: [],
  })
  return out.replace(/^;</gm, "<").replace(/\n+$/, "")
}
/** 조각 → 코드 예(import 줄 + JSX). 데모 앱 안쪽 컴포넌트(패키지 밖 대문자 태그)가 든 조각은 null */
async function fragment(file, el) {
  const { sf, imports } = parsed(file)
  // 접지 않음 → 깊은 자식부터 접음: 30줄 안 · 대문자 태그가 모두 패키지 모듈에서 온 것(데모 앱 안쪽 컴포넌트는 접혀야 남는다)
  const pkgTags = (b) =>
    [...b.matchAll(/<([A-Z][\w$]*)/g)].every((m) => {
      const i = imports.get(m[1])
      return i && PKG_MODULE(i.mod)
    })
  let body = null
  for (const fold of [null, 4, 3, 2, 1]) {
    const t = elementText(el.node, sf, fold)
    const out = await format(t).catch(() => null)
    if (out && out.split("\n").length <= SNIPPET_LINES && pkgTags(out)) {
      body = out
      break
    }
  }
  if (!body) return null
  const used = new Set(body.match(IDENT) ?? [])
  const byMod = new Map()
  const defaults = []
  for (const n of [...used].sort()) {
    const i = imports.get(n)
    if (!i || !PKG_MODULE(i.mod)) continue
    if (i.def) defaults.push(`import ${n} from "${i.mod}"`)
    else {
      if (!byMod.has(i.mod)) byMod.set(i.mod, [])
      byMod.get(i.mod).push(i.orig ? `${i.orig} as ${n}` : n)
    }
  }
  const lines = [
    ...defaults,
    ...[...byMod.entries()]
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([mod, ns]) => `import { ${ns.join(", ")} } from "${mod}"`),
  ]
  if (!lines.some((l) => /"kriedombu-ui(\/[\w/-]+)?"/.test(l))) return null
  return format(`${lines.join("\n")}\n\n${body}`)
}

// ── 데이터 읽기 ──
const C = contractComponents()
const KUI = JSON.parse(readFileSync(NAMES, "utf8"))
const P = parts()
const LAYERS = layers()
const S = screens()
const { USAGE, EXAMPLES } = await load("app/(kui)/parts/usage.ts")
const GOLD = JSON.parse(readFileSync(EXAMPLE_PAGES, "utf8"))
const README = readDocs(root)
const comps = Object.keys(C).sort()
const rowNames = (p) => p.name.split(" · ").map((s) => s.trim())
const rowOfName = new Map()
for (const p of P)
  for (const n of rowNames(p)) if (!rowOfName.has(n)) rowOfName.set(n, p)
/** 레지스트리 항목 — ① 이름이 레지스트리 항목에 있음 ② 「Cell*」 패턴 ③ 레지스트리 이름으로 시작하는 하위 컴포넌트(가장 긴 이름 — AlertActions → Alert · Toaster → Toast)
 *  ④ 같은 원본 파일의 컴포넌트가 ①-③으로 얻은 항목. 그래도 없으면 null(단계 없음 — 공급자 · 라우터처럼 그리지 않는 기반 컴포넌트) */
const ROW_CACHE = new Map()
function rowOf(name, seen = new Set()) {
  if (ROW_CACHE.has(name)) return ROW_CACHE.get(name)
  let r = { row: null, own: false }
  if (rowOfName.has(name)) r = { row: rowOfName.get(name), own: true }
  else {
    const star = P.find((p) =>
      rowNames(p).some(
        (n) => n.endsWith("*") && name.startsWith(n.slice(0, -1))
      )
    )
    const prefix = [...rowOfName.keys()]
      .filter(
        (n) =>
          !n.endsWith("*") &&
          /^[A-Z]\w+$/.test(n) &&
          name.startsWith(n) &&
          (/^[A-Z]/.test(name.slice(n.length)) || !C[n])
      )
      .sort((a, b) => b.length - a.length)[0]
    if (star) r = { row: star, own: false }
    else if (prefix)
      r = { row: rowOfName.get(prefix), own: false, parent: prefix }
    else {
      seen.add(name)
      const sib = comps.find(
        (n) =>
          !seen.has(n) && C[n].source === C[name].source && rowOf(n, seen).row
      )
      if (sib) r = { row: rowOf(sib, seen).row, own: false, parent: sib }
    }
  }
  ROW_CACHE.set(name, r)
  return r
}
const layerEn = (ko) => LAYERS.find((l) => l.name === ko)?.en

// ── 그룹 · 컴포지션 필드 ──
const SURFACES = new Set(Object.keys(KUI.surfaces))
const FRAMES = Object.keys(ASSEMBLY_FIELDS).filter(
  (n) => ASSEMBLY_FIELDS[n].template === "frame"
)
const PAGES = Object.keys(ASSEMBLY_FIELDS).filter(
  (n) => ASSEMBLY_FIELDS[n].template === "page"
)
const TEMPLATES_ONLY = Object.keys(ASSEMBLY_FIELDS).filter((n) =>
  (ASSEMBLY_FIELDS[n].allowedIn ?? []).includes("@templates")
)
const GROUP_MEMBERS = {
  "@surface": [...SURFACES].sort(),
  "@frame": FRAMES,
  "@page": PAGES,
  "@templates": [...FRAMES, ...PAGES],
}
const SKELETON_HTML = new Set(["main"])

// 겹침 허용 짝 — 안쪽은 계약의 서피스 컴포넌트 · 바깥은 서피스이거나 겹침 서피스(OVERLAY_SURFACES — 바깥으로만 세는 대화상자 · 드로어)
const OVERLAYS = new Set(Object.keys(KUI.overlays ?? {}))
for (const [outer, inner] of NESTING_ALLOWED_PAIRS)
  for (const n of [outer, inner])
    if (!SURFACES.has(n) && !(n === outer && OVERLAYS.has(n)))
      fail(
        `겹침 허용 짝 ${outer} › ${inner} — 「${n}」가 계약의 서피스 컴포넌트${n === outer ? "도 겹침 서피스도" : ""} 아니다(components/lint/assembly-fields.ts NESTING_ALLOWED_PAIRS)`
      )
// 컴포지션 필드 대조 — 이름이 계약 컴포넌트 · 그룹 · 레이아웃 요소에 있는가
for (const [name, f] of Object.entries(ASSEMBLY_FIELDS)) {
  if (!C[name])
    fail(
      `컴포지션 필드 ${name} — 계약 컴포넌트에 없는 이름(components/lint/assembly-fields.ts)`
    )
  for (const key of ["allowedIn", "mustNotContain"])
    for (const v of f[key] ?? [])
      if (v.startsWith("@") ? !(v in GROUPS) : !C[v])
        fail(
          `컴포지션 필드 ${name}.${key} — 「${v}」가 계약 컴포넌트 · 그룹(${Object.keys(GROUPS).join(" · ")})에 없다`
        )
  for (const v of f.replaces?.skeleton ?? []) {
    const [base] = v.split(".")
    if (!SKELETON_HTML.has(v) && !C[base])
      fail(
        `컴포지션 필드 ${name}.replaces.skeleton — 「${v}」가 계약 컴포넌트 · 페이지 레이아웃 요소(main)에 없다`
      )
    if (
      v.includes(".") &&
      !new RegExp(`\\b${base}\\.${v.split(".")[1]}\\b`).test(
        read(C[base].source).concat(read("components/index.ts"))
      )
    )
      fail(
        `컴포지션 필드 ${name}.replaces.skeleton — 점 이름 「${v}」를 원본에서 찾지 못했다`
      )
  }
}
for (const g of Object.keys(GROUPS))
  if (!(g in GROUP_MEMBERS))
    fail(
      `그룹 ${g} — 매니페스트가 펴는 법을 모른다(scripts/manifest.mjs GROUP_MEMBERS)`
    )
// 「@templates」를 쓰는 컴포넌트 = 템플릿의 skeleton에 적힌 계약 컴포넌트(점 이름은 앞)
const skeletonParts = new Set(
  Object.values(ASSEMBLY_FIELDS)
    .flatMap((f) => f.replaces?.skeleton ?? [])
    .map((v) => v.split(".")[0])
    .filter((v) => C[v])
)
for (const n of TEMPLATES_ONLY)
  if (!skeletonParts.has(n))
    fail(
      `컴포지션 필드 ${n} — allowedIn @templates인데 어느 템플릿의 replaces.skeleton에도 없다`
    )
for (const n of skeletonParts)
  if (!TEMPLATES_ONLY.includes(n))
    fail(
      `컴포지션 필드 ${n} — 템플릿의 replaces.skeleton에 있는데 allowedIn @templates가 없다`
    )

// ── 예제 페이지 대조 — 레지스트리 ↔ 파일 ↔ 샘플 화면 레지스트리 ↔ 경로 지도 ──
const exampleSlugs = [
  ...GOLD.pages.map((p) => p.slug),
  ...GOLD.frames.map((f) => f.slug),
  // 오류 화면 셋(결정 198 ④ E2) — 앱 루트의 Next 파일 · file이 app/<slug>.tsx
  ...(GOLD.errors ?? []).map((e) => e.slug),
  // 페이지 옆 도우미(결정 198 ④ E5) — 그 페이지(beside)와 같은 폴더 · 페이지가 ./<slug>로 import
  ...(GOLD.helpers ?? []).map((h) => h.slug),
]
for (const h of GOLD.helpers ?? []) {
  if (!GOLD.pages.some((p) => p.slug === h.beside))
    fail(`예제 도우미 ${h.slug} — beside ${h.beside}가 레지스트리 pages에 없다`)
  else if (!read(`examples/${h.beside}.tsx`).includes(`from "./${h.slug}"`))
    fail(
      `예제 도우미 ${h.slug} — examples/${h.beside}.tsx가 ./${h.slug}를 부르지 않는다`
    )
}
for (const e of GOLD.errors ?? [])
  if (e.file !== `app/${e.slug}.tsx`)
    fail(
      `예제 오류 화면 ${e.slug} — file이 app/${e.slug}.tsx가 아니다(${e.file})`
    )
const exampleFiles = readdirSync(path.join(root, "examples"))
  .filter((f) => f.endsWith(".tsx"))
  .map((f) => f.replace(/\.tsx$/, ""))
  .sort()
for (const s of exampleSlugs)
  if (!exampleFiles.includes(s))
    fail(`예제 페이지 레지스트리 ${s} — examples/${s}.tsx가 없다`)
for (const f of exampleFiles)
  if (!exampleSlugs.includes(f))
    fail(
      `예제 페이지 파일 examples/${f}.tsx — 레지스트리(examples/examples.json)에 항목이 없다`
    )
for (const t of [...FRAMES, ...PAGES]) {
  const hits = [...GOLD.pages, ...GOLD.frames].filter((x) => x.template === t)
  if (hits.length !== 1)
    fail(
      `예제 페이지 — 템플릿 ${t}의 레지스트리 항목이 ${hits.length}개(하나여야)`
    )
}
const ROUTE = read("app/examples/[slug]/page.tsx")
for (const p of GOLD.pages) {
  if (
    !S.some(
      (s) => s.slug === `example-${p.slug}` && s.path === `/examples/${p.slug}`
    )
  )
    fail(
      `예제 페이지 ${p.slug} — 샘플 화면 레지스트리에 example-${p.slug}(/examples/${p.slug}) 항목이 없다`
    )
  if (!new RegExp(`"${p.slug}":\\s*\\[\\s*\\w+,\\s*\\w+\\s*\\]`).test(ROUTE))
    fail(
      `예제 페이지 ${p.slug} — 경로 지도(app/examples/[slug]/page.tsx PAGES)에 항목이 없다`
    )
  if (!FRAMES.includes(p.frame))
    fail(`예제 페이지 ${p.slug} — frame ${p.frame}이 셸 템플릿이 아니다`)
  const src = read(`examples/${p.slug}.tsx`)
  if (!new RegExp(`<${p.template}\\b`).test(src))
    fail(
      `예제 페이지 ${p.slug} — examples/${p.slug}.tsx가 ${p.template}을 그리지 않는다`
    )
}
for (const f of GOLD.frames)
  if (!new RegExp(`<${f.template}\\b`).test(read(`examples/${f.slug}.tsx`)))
    fail(
      `예제 페이지 ${f.slug} — examples/${f.slug}.tsx가 ${f.template}을 그리지 않는다`
    )
const exampleOf = (name) => {
  const page = GOLD.pages.find((p) => p.template === name)
  if (page)
    return {
      page: `dist/examples/${page.slug}.tsx`,
      frame: `dist/examples/${GOLD.frames.find((f) => f.template === page.frame).slug}.tsx`,
    }
  const frame = GOLD.frames.find((f) => f.template === name)
  if (frame)
    return {
      frame: `dist/examples/${frame.slug}.tsx`,
      pages: GOLD.pages
        .filter((p) => p.frame === name)
        .map((p) => `dist/examples/${p.slug}.tsx`),
    }
  return undefined
}

// ── 코드 예 후보 ──
const readmeFences = DOC_FILES.flatMap((f) =>
  [...read(f).matchAll(/```(tsx|ts)\n([\s\S]*?)\n```/g)].map((m, i) => ({
    name: `${f} 코드 예 ${i + 1}`,
    code: m[2],
  }))
)
const usesName = (code, n) =>
  new RegExp(`(^|[^\\w.$])${n.replace(/\$/g, "\\$")}\\b`).test(
    code
      .split("\n")
      .filter((l) => !/^import\s/.test(l))
      .join("\n")
  )
const FRAG_FILES = [
  ...walk(path.join(root, "examples")).filter((f) => f.endsWith(".tsx")),
  ...walk(path.join(root, "app/(kui)/parts/_demos")).filter((f) =>
    f.endsWith(".tsx")
  ),
  ...walk(path.join(root, "app/(sample)/screens")).filter((f) =>
    f.endsWith(".tsx")
  ),
  ...walk(path.join(root, "app/(sample)/_sample")).filter((f) =>
    f.endsWith(".tsx")
  ),
  ...walk(path.join(root, "app/frame-demo")).filter((f) => f.endsWith(".tsx")),
  ...[
    "app/layout.tsx",
    "app/providers.tsx",
    "app/not-found.tsx",
    "app/error.tsx",
    "app/global-error.tsx",
  ]
    .map((f) => path.join(root, f))
    .filter(existsSync),
].map((f) => relPath(root, f))
const fragLabel = (f) =>
  f.startsWith("examples/")
    ? `예제 페이지 ${path.basename(f, ".tsx")}`
    : f.includes("_demos/")
      ? `데모 앱 /parts/${path.basename(f, ".tsx").replace(/^_/, "")}`
      : f.includes("/_sample/")
        ? `샘플 셸 ${path.basename(f, ".tsx")}`
        : f.startsWith("app/frame-demo/")
          ? `데모 앱 /${path.dirname(f).replace(/^app\/?/, "")}`
          : /^app\/[\w-]+\.tsx$/.test(f)
            ? `데모 앱 루트 ${path.basename(f, ".tsx")}`
            : `샘플 화면 ${path.dirname(f).replace("app/(sample)/screens/", "")}`
/** 그 컴포넌트의 후보 — 앞이 먼저 */
async function candidates(name, row, own) {
  const out = []
  // 템플릿 안에서만 그리는 페이지 레이아웃(allowedIn @templates) — 앱 코드는 그 페이지 레이아웃을 대신하는 템플릿을 쓴다: 코드 예도 그 템플릿의 것
  if ((ASSEMBLY_FIELDS[name]?.allowedIn ?? []).includes("@templates")) {
    for (const t of Object.keys(ASSEMBLY_FIELDS).filter((t) =>
      (ASSEMBLY_FIELDS[t].replaces?.skeleton ?? []).some(
        (v) => v.split(".")[0] === name
      )
    ))
      for (const c of await candidates(t, rowOf(t).row, true))
        out.push({ name: `대신 쓰는 템플릿 ${t} — ${c.name}`, code: c.code })
    return out
  }
  const u = row ? USAGE[row.slug] : undefined
  if (u?.code && usesName(u.code, name))
    out.push({ name: "사용법", code: u.code })
  for (const r of readmeFences) if (usesName(r.code, name)) out.push(r)
  // 조각 — 레지스트리 줄이 없는 하위 컴포넌트는 감싼 kui 요소 하나 위까지(맥락)
  const ownDemo = row ? `app/(kui)/parts/_demos/${row.slug}.tsx` : null
  const files = [
    ...FRAG_FILES.filter((f) => f.startsWith("examples/")),
    ...(ownDemo && FRAG_FILES.includes(ownDemo) ? [ownDemo] : []),
    ...FRAG_FILES.filter((f) => !f.startsWith("examples/") && f !== ownDemo),
  ]
  for (const f of files) {
    const { elements, imports } = parsed(f)
    for (const el of elements) {
      if (tagRoot(el.tag) !== name && el.tag !== name) continue
      const i = imports.get(tagRoot(el.tag))
      if (!i || !PKG_MODULE(i.mod)) continue
      const up = own ? null : el.parents.at(-1)
      const code =
        (up ? await fragment(f, { node: up }) : null) ?? (await fragment(f, el))
      if (code) out.push({ name: fragLabel(f), code })
      if (out.length >= 10) break
    }
    if (out.length >= 10) break
  }
  for (const [k, code] of (EXAMPLES[name] ?? []).entries())
    out.push({ name: `사용법 추가 코드 예 ${k + 1}`, code })
  // 같은 글은 하나
  const seen = new Set()
  return out.filter((c) => {
    const key = c.code.replace(/\s+/g, " ").trim()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

// ── 만들기 ──
const manifests = {}
const pending = []
for (const name of comps) {
  const c = C[name]
  const f = ASSEMBLY_FIELDS[name] ?? {}
  const { row, own, parent } = rowOf(name)
  const doc0 = jsDocOf(c.source, name)
  if (!row && !doc0.description)
    fail(
      `${name} — 컴포넌트 목록 레지스트리 항목이 없고(단계 없음) 원본 JSDoc 설명도 없다 — 매니페스트 summary가 빈다`
    )
  const u = row ? USAGE[row.slug] : undefined
  const doc = jsDocOf(c.source, name)
  const entry =
    c.entry === "." ? "kriedombu-ui" : `kriedombu-ui/${c.entry.slice(2)}`
  const notes = Object.fromEntries(
    (u?.props ?? []).filter((p) => p.of === name).map((p) => [p.name, p.note])
  )
  const srcDocs = propDocsOf(
    comps.map((n) => C[n].source),
    c.source,
    name
  )
  for (const [k, d] of srcDocs) if (!notes[k] && c.attributes[k]) notes[k] = d
  const props = Object.fromEntries(
    Object.entries(c.attributes).map(([k, a]) => [
      k,
      {
        required: a.required,
        tsType: { name: a.type },
        ...(a.default !== undefined
          ? { defaultValue: { value: a.default } }
          : {}),
        ...(notes[k] ? { description: notes[k] } : {}),
        ...(a.only ? { only: a.only } : {}),
        ...(a.from ? { from: a.from } : {}),
      },
    ])
  )
  const surface = SURFACES.has(name)
  const mustNotContain = [...(f.mustNotContain ?? [])]
  if (surface && !mustNotContain.includes("@surface"))
    mustNotContain.unshift("@surface")
  const types = c.source
    .replace(/^components\//, "dist/")
    .replace(/\.tsx?$/, ".d.ts")
  const m = {
    id: kebab(name),
    name,
    path: types,
    import: `import { ${name} } from "${entry}"`,
    summary: u?.when ?? doc.description.split(/(?<=[.다])\s/)[0],
    ...(u?.avoid ? { avoid: u.avoid } : {}),
    description: doc.description,
    jsDocTags: doc.tags,
    layer: row?.layer ?? null,
    layerEn: row ? (layerEn(row.layer) ?? null) : null,
    part: row
      ? {
          slug: row.slug,
          title: row.title,
          ...(own ? {} : { of: parent ?? rowNames(row)[0] }),
        }
      : null,
    props,
    passthrough: c.passthrough,
    // 겹침 허용 짝(NESTING_ALLOWED_PAIRS — 렌더 검사 · 측정기와 같은 목록)의 바깥을 안쪽 컴포넌트의 놓일 위치에
    allowedIn: [
      ...(f.allowedIn ?? []),
      ...NESTING_ALLOWED_PAIRS.filter(([, inner]) => inner === name).map(
        ([outer]) => outer
      ),
    ],
    mustNotContain,
    replaces: {
      heroui: [...(f.replaces?.heroui ?? [])],
      hand: [...(f.replaces?.hand ?? [])],
      skeleton: [...(f.replaces?.skeleton ?? [])],
    },
    surface,
    ...(f.notSurface ? { notSurface: f.notSurface } : {}),
    ...(f.plain ? { plain: true } : {}),
    ...(f.template ? { template: f.template, examples: exampleOf(name) } : {}),
    stories: [],
  }
  manifests[name] = m
  const cands = await candidates(name, row, own)
  pending.push({ name, cands })
}
// 컴파일 — 후보 전부를 한 번에(같은 tsc 프로그램)
const all = pending.flatMap((p) =>
  p.cands.map((c, k) => ({ where: `${p.name}#${k}`, code: c.code }))
)
// TS7006 — 데모에서 잘라 낸 조각의 정의 안 한 이름(setRows …)에 전달한 되부름 인자는 형을 받지 못한다(정의 안 한 이름과 같은 종류)
const compiled = compileSnippets(all, { ignore: [7006] })
const bad = new Set(compiled.errors.map((e) => e.where))
if (process.env.MANIFEST_DEBUG)
  for (const e of compiled.errors) {
    const [n, k] = e.where.split("#")
    const c = pending.find((p) => p.name === n).cands[k]
    console.error(`${e.where} ${c.name}:${e.line} TS${e.code} ${e.text}`)
  }
// 앱 린트 — 컴파일한 후보를 앱의 형태(scripts/fixtures/kit-app — eslint-config-next 뒤에 kuiLint)로 린트해 오류 · 경고가 있으면 버린다
// (코드 예가 린트가 막는 컴포지션 · next 린트가 경고하는 패턴을 가르치지 않게 — 에이전트가 옮겨 쓰는 글). 코드 예이라 생기는 것만 뺌 — check:usage ⑭와 같은 lintSnippet
const linted = new Set()
const skeletonHit = new Map() // 컴포넌트 → 후보가 템플릿 밖에서 그린 페이지 레이아웃 이름(no-page-skeleton)
for (const p of pending)
  for (const [k, c] of p.cands.entries()) {
    const where = `${p.name}#${k}`
    if (bad.has(where)) continue
    const hits = await lintSnippet({ code: c.code })
    if (hits.length) {
      linted.add(where)
      for (const m of hits) {
        const sk =
          m.ruleId === "kui/no-page-skeleton" &&
          m.message.match(/페이지 레이아웃 ([\w.]+?)(?:를|을) /)?.[1]
        if (sk)
          skeletonHit.set(
            p.name,
            new Set([...(skeletonHit.get(p.name) ?? []), sk.split(".")[0]])
          )
      }
      if (process.env.MANIFEST_DEBUG)
        for (const m of hits)
          console.error(`${where} ${c.name}:${m.line} ${m.ruleId} ${m.message}`)
    }
  }
const goodOf = new Map(
  pending.map((p) => [
    p.name,
    p.cands.filter(
      (c, k) => !bad.has(`${p.name}#${k}`) && !linted.has(`${p.name}#${k}`)
    ),
  ])
)
for (const p of pending) {
  // 후보가 템플릿 밖 페이지 레이아웃(no-page-skeleton)에 걸려 모자라거나 주인 컴포넌트(하위 컴포넌트의 레지스트리 이름)가 템플릿 안에서만 그리는 페이지 레이아웃이면
  // 그 페이지 레이아웃을 대신하는 템플릿의 코드 예로 채운다(앱 코드는 그 템플릿을 쓴다)
  const good = [...goodOf.get(p.name)]
  const owner = rowOf(p.name).parent
  const skeletons = new Set([
    ...(skeletonHit.get(p.name) ?? []),
    ...(owner && TEMPLATES_ONLY.includes(owner) ? [owner] : []),
  ])
  if (good.length < STORIES)
    for (const sk of skeletons)
      for (const t of Object.keys(ASSEMBLY_FIELDS).filter((t) =>
        (ASSEMBLY_FIELDS[t].replaces?.skeleton ?? []).some(
          (v) => v.split(".")[0] === sk
        )
      ))
        for (const c of goodOf.get(t) ?? [])
          if (!good.some((g) => g.code === c.code))
            good.push({
              name: `대신 쓰는 템플릿 ${t} — ${c.name}`,
              code: c.code,
            })
  const ok = good.slice(0, STORIES)
  manifests[p.name].stories = ok.map((c, k) => ({
    id: `${manifests[p.name].id}--${k + 1}`,
    name: c.name,
    snippet: c.code,
  }))
  if (ok.length < STORIES) {
    const nb = p.cands.filter((c, k) => bad.has(`${p.name}#${k}`)).length
    const nl = p.cands.filter((c, k) => linted.has(`${p.name}#${k}`)).length
    fail(
      `${p.name} — 컴파일 · 린트를 통과한 코드 예 ${ok.length}/${STORIES}(후보 ${p.cands.length} · 컴파일 실패 ${nb} · 컴포지션 린트 위반 ${nl}) — 사용법 추가 코드 예(app/(kui)/parts/_usage/examples.ts)에 적는다`
    )
  }
}

const index = {
  $comment:
    "만들어진 파일 — pnpm manifest(scripts/manifest.mjs). 손으로 고치지 않는다. 형식: Storybook 컴포넌트 매니페스트 + 컴포지션 필드(layer · allowedIn · mustNotContain · replaces). 컴포넌트마다 components/<이름>.json",
  v: 0,
  package: "kriedombu-ui",
  groups: Object.fromEntries(
    Object.entries(GROUPS).map(([g, d]) => [
      g,
      { description: d, members: GROUP_MEMBERS[g] ?? [] },
    ])
  ),
  layers: LAYERS.map((l) => ({ name: l.name, en: l.en, meaning: l.meaning })),
  examples: {
    pages: GOLD.pages.map((p) => ({
      ...p,
      file: `dist/examples/${p.slug}.tsx`,
    })),
    frames: GOLD.frames.map((f) => ({
      ...f,
      file: `dist/examples/${f.slug}.tsx`,
    })),
  },
  components: Object.fromEntries(
    comps.map((n) => [
      manifests[n].id,
      {
        id: manifests[n].id,
        name: n,
        import: manifests[n].import,
        summary: manifests[n].summary,
        layer: manifests[n].layer,
        manifest: `dist/manifest/components/${n}.json`,
      },
    ])
  ),
}

const files = new Map([["index.json", index]])
for (const n of comps) files.set(`components/${n}.json`, manifests[n])
const text = (v) => `${JSON.stringify(v, null, 2)}\n`

if (CHECK) {
  for (const [rel, v] of files) {
    const p = path.join(OUT, rel)
    if (!existsSync(p))
      fail(`매니페스트가 없다 — ${relPath(root, p)}(pnpm manifest)`)
    else if (readFileSync(p, "utf8") !== text(v))
      fail(
        `매니페스트가 다시 만든 것과 다르다 — ${relPath(root, p)}(손으로 고쳤거나 원료가 바뀜 — pnpm manifest)`
      )
  }
  for (const f of walk(path.join(OUT, "components")).map((f) =>
    relPath(OUT, f)
  ))
    if (!files.has(f))
      fail(
        `계약에 없는 컴포넌트의 매니페스트 — ${relPath(root, path.join(OUT, f))}`
      )
} else {
  rmSync(path.join(OUT, "components"), { recursive: true, force: true })
  mkdirSync(path.join(OUT, "components"), { recursive: true })
  for (const [rel, v] of files) writeFileSync(path.join(OUT, rel), text(v))
}

// ── 앱 AGENTS.md 샘플 — 경로가 패키지 위치(dist · bin · 패키지 문서)에 있고 패키지 문서가 가리킨다 ──
if (!existsSync(AGENTS))
  fail(`앱 AGENTS.md 샘플이 없다 — ${relPath(root, AGENTS)}`)
else {
  const md = readFileSync(AGENTS, "utf8")
  const paths = [...md.matchAll(/node_modules\/kriedombu-ui\/([^\s`)]+)/g)].map(
    (m) => m[1]
  )
  if (paths.length < 3)
    fail(
      `앱 AGENTS.md 샘플 — 패키지 경로(node_modules/kriedombu-ui/…)가 ${paths.length}개`
    )
  const shipped = (p) => {
    if (DOC_FILES.includes(p) || p === "package.json")
      return existsSync(path.join(root, p))
    if (p.startsWith("bin/")) return existsSync(path.join(root, p))
    if (p.startsWith("dist/manifest/")) {
      const rel = p.slice("dist/manifest/".length)
      return (
        rel === "AGENTS.md" ||
        files.has(rel) ||
        (rel.includes("<") && rel.startsWith("components/"))
      )
    }
    if (p.startsWith("dist/examples/")) {
      const rel = p.slice("dist/examples/".length)
      return rel.includes("<") || existsSync(path.join(root, "examples", rel))
    }
    if (p.startsWith("dist/")) {
      const src = p.replace(/^dist\//, "components/")
      return [
        src,
        src.replace(/\.js$/, ".ts"),
        src.replace(/\.js$/, ".tsx"),
        src.replace(/\.d\.ts$/, ".ts"),
      ].some((x) => existsSync(path.join(root, x)))
    }
    return false
  }
  for (const p of paths)
    if (!shipped(p))
      fail(
        `앱 AGENTS.md 샘플 — node_modules/kriedombu-ui/${p}가 패키지 파일에 없다`
      )
  for (const cmd of ["kriedombu-ui check", "eslint", "checkRender"])
    if (!md.includes(cmd))
      fail(`앱 AGENTS.md 샘플 — 검사 명령 「${cmd}」가 없다`)
  if (!README.includes("dist/manifest/AGENTS.md"))
    fail(
      "패키지 문서(README · docs/) — 앱 AGENTS.md 샘플(dist/manifest/AGENTS.md)을 가리키지 않는다"
    )
}

const stories = Object.values(manifests).reduce(
  (n, m) => n + m.stories.length,
  0
)
if (failures.length) {
  console.error(
    `매니페스트 ${CHECK ? "검사" : "만들기"} 실패 ${failures.length}건`
  )
  for (const f of failures) console.error(`- ${f}`)
  process.exit(1)
}
console.log(
  `매니페스트 ${CHECK ? "검사 통과" : "만듦"} — 컴포넌트 ${comps.length}(계약 컴포넌트 모두 · 템플릿 ${FRAMES.length + PAGES.length}) · 코드 예 ${stories}(후보 ${all.length} — 컴파일 실패 ${bad.size} · 컴포지션 린트 위반 ${linted.size}) · 컴포지션 필드 ${Object.keys(ASSEMBLY_FIELDS).length} · 그룹 ${Object.keys(GROUPS).length} · 예제 페이지 ${exampleSlugs.length} · ${relPath(root, OUT)}`
)
