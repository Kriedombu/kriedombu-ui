// 계약의 x-kui · x-kui-tokens · x-planned 섹션(W1 첫 일 여쭐 것 9 · 원문 :94 · :101 · 액션플랜 120 「공개 API와 토큰 이름」) — 직접 쓰지 않고 코드에서 만든다
//   x-kui.entries    package.json exports의 진입점마다 내보낸 이름(컴포넌트 · 훅 · 함수 · 값 · 타입) — TypeScript 컴파일러 API
//   x-kui.components 컴포넌트마다 공개 속성(이름 · 타입 · 기본값 · 필수) — *Props 타입 + 함수 인자의 기본값
//   x-kui.hooks · functions  호출 형식(시그니처)
//   x-kui-tokens     토큰 이름 — tokens.json(DTCG)의 --kui-*(밀도 · radius · 고정 · 간격) + 토큰 레이어(styles/tokens.css)에만 있는 런타임 이름 +
//                    컴포넌트 안 변수(컴포넌트 CSS가 읽는 --kui-* 가운데 토큰이 아닌 것 — 컴포넌트가 style로 넣거나 CSS가 기본값을 둠) +
//                    색 역할 이름(01-테마 2 — 테마가 이름 그대로 CSS 변수로 쓴다. 뽑은 테마 · 프리셋 테마의 라이트 · 다크 · 프리셋 테마 CSS가 모두 같아야 한다)
//   x-planned        만들지 않는 컴포넌트 — 자리 표시자만(컴포넌트 목록 「해당 없음」). 근거 줄은 명세 파일에서 찾아 적는다
// 사용: pnpm contract:kui(다시 씀) · pnpm check:contract(어긋나면 1 — check:contract-kui와 같다)
// 다시 쓰는 곳은 표시 줄 BEGIN ~ END 사이뿐이다. 그 밖(openapi · info · paths)은 바이트 그대로 둔다
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import ts from "typescript"

import { parts } from "./lib/paths.mjs"
import { relPath } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")
const rel = (p) => relPath(root, p)
const CONTRACT = path.join(root, "contract/openapi.yaml")
const BEGIN =
  "# ── x-kui · x-kui-tokens · x-planned: 만들어진 절 — pnpm contract:kui가 쓴다(손으로 고치지 않는다 · 검사 pnpm check:contract) ──"
// 이전 버전의 표시 줄 — 이 버전으로 다시 쓸 때 찾는다(대조는 새 표시 줄만 받는다)
const OLD_BEGIN =
  "# ── x-kui · x-planned: 만들어진 절 — pnpm contract:kui가 쓴다(손으로 고치지 않는다 · 검사 pnpm check:contract-kui) ──"
const END = "# ── 만들어진 절 끝 ──"
const fail = []

// ── 진입점: package.json exports → components/ 원본 ─────────────────
const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"))
const fromDist = (p) => p.replace(/^\.\/dist\//, "components/")
const exists = (p) => {
  try {
    readFileSync(path.join(root, p))
    return true
  } catch {
    return false
  }
}
const jsEntries = []
const assetEntries = []
for (const [key, val] of Object.entries(pkg.exports)) {
  if (key === "./package.json") continue
  if (typeof val === "object") {
    const base = fromDist(val.types).replace(/\.d\.ts$/, "")
    const src = [`${base}.ts`, `${base}.tsx`].find(exists)
    if (!src) fail.push(`진입점 ${key}의 원본(${base}.ts · .tsx)이 없다`)
    else jsEntries.push({ key, src })
  } else {
    // dist의 위치 → 원본 위치(pkg-build.mjs와 같은 짝: themes는 components/themes)
    const src = fromDist(val)
    if (src.includes("*")) {
      const [dir, pat] = [path.dirname(src), path.basename(src)]
      const re = new RegExp(`^${pat.replace(".", "\\.").replace("*", ".+")}$`)
      const files = readdirSync(path.join(root, dir))
        .filter((f) => re.test(f))
        .sort()
      if (!files.length) fail.push(`진입점 ${key}에 맞는 파일이 없다(${src})`)
      assetEntries.push({ key, src, files })
    } else {
      if (!exists(src)) fail.push(`진입점 ${key}의 원본(${src})이 없다`)
      assetEntries.push({ key, src })
    }
  }
}

// ── TypeScript 프로그램(패키지 빌드와 같은 설정) ──────────────────────
const cfg = ts.getParsedCommandLineOfConfigFile(
  path.join(root, "tsconfig.pkg.json"),
  { noEmit: true },
  { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} }
)
const program = ts.createProgram(
  jsEntries.map((e) => path.join(root, e.src)),
  cfg.options
)
const checker = program.getTypeChecker()
const F = ts.TypeFormatFlags
const FMT =
  F.NoTruncation |
  F.UseAliasDefinedOutsideCurrentScope |
  F.WriteArrowStyleSignature
const flat = (s) => s.replace(/\s+/g, " ").replace(/^\| /, "").trim()
const inNodeModules = (d) =>
  d.getSourceFile().fileName.includes("/node_modules/")
const resolve = (s) =>
  s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s

// 함수 형태의 선언 찾기 — function · 화살표 · Object.assign(루트, {…}) · memo(루트)
function fnOf(node, seen = new Set()) {
  if (!node || seen.has(node)) return undefined
  seen.add(node)
  if (
    ts.isFunctionDeclaration(node) ||
    ts.isArrowFunction(node) ||
    ts.isFunctionExpression(node)
  )
    return node
  if (ts.isVariableDeclaration(node)) return fnOf(node.initializer, seen)
  if (ts.isCallExpression(node)) return fnOf(node.arguments[0], seen)
  if (ts.isIdentifier(node)) {
    const s = checker.getSymbolAtLocation(node)
    const d = s && resolve(s).valueDeclaration
    return fnOf(d, seen)
  }
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node))
    return fnOf(node.expression, seen)
  return undefined
}

// 첫 인자의 구조 분해 기본값 — { size = "md" } → size: "md"
function defaultsOf(fn) {
  const out = new Map()
  const p = fn?.parameters[0]
  if (!p || !ts.isObjectBindingPattern(p.name)) return out
  for (const el of p.name.elements) {
    if (!el.initializer || el.dotDotDotToken) continue
    const name = (el.propertyName ?? el.name).getText()
    out.set(name.replace(/^["']|["']$/g, ""), flat(el.initializer.getText()))
  }
  return out
}

function propsOf(sym, decl) {
  const type = checker.getTypeOfSymbolAtLocation(sym, decl)
  const sig = type.getCallSignatures()[0]
  const param = sig?.getParameters()[0]
  const fn = fnOf(decl)
  const out = {}
  if (fn?.parameters[0]?.type) out.props = flat(fn.parameters[0].type.getText())
  if (!param) return { ...out, attributes: {} }
  const pType = checker.getNonNullableType(
    checker.getTypeOfSymbolAtLocation(param, decl)
  )
  const defaults = defaultsOf(fn)
  // 갈래형(A | B — 공통 & (갈래 | 갈래)도 TS가 갈래의 합으로 편다) — getPropertiesOfType은 모든 갈래에 있는 속성만 준다(D5 찾은 것 3).
  //   갈래마다 속성을 모은다: 타입 = 갈래마다 적힌 타입의 합 · 필수 = 있는 갈래에서 모두 필수 · 일부 갈래에만 있으면 only(그 갈래 이름).
  //   갈래 이름 = 모든 갈래에 있고 갈래마다 리터럴 하나인 속성(판별 속성 — variant · kind · type · isIconOnly 꼴) = 값. 없으면 「갈래 n」
  //   (react-docgen-typescript도 union 속성은 공통만 주는 것이 알려진 한계 — 그래서 갈래를 직접 편다)
  const branches = pType.isUnion() ? pType.types : [pType]
  const propsIn = branches.map((t) => checker.getPropertiesOfType(t))
  const literal = (s) => {
    const t = checker.getTypeOfSymbolAtLocation(s, decl)
    const u = checker.getNonNullableType(t)
    return u.isLiteral() || u.flags & ts.TypeFlags.BooleanLiteral
      ? checker.typeToString(u, decl, FMT)
      : null
  }
  const disc =
    branches.length > 1
      ? propsIn[0]
          .map((p) => p.name)
          .find((n) => {
            const vals = propsIn.map((ps) => {
              const s = ps.find((p) => p.name === n)
              return s ? literal(s) : null
            })
            return vals.every(Boolean) && new Set(vals).size === vals.length
          })
      : undefined
  const branchName = (i) => {
    if (!disc) return `유니언 멤버 ${i + 1}`
    const s = propsIn[i].find((p) => p.name === disc)
    return `${disc}=${literal(s).replace(/^"(.*)"$/, "$1")}`
  }
  const typeText = (prop) => {
    const d = prop.declarations?.[0]
    const optional = (prop.flags & ts.SymbolFlags.Optional) !== 0
    if (d && !inNodeModules(d) && d.type) return flat(d.type.getText())
    const t = flat(
      checker.typeToString(
        checker.getTypeOfSymbolAtLocation(prop, decl),
        decl,
        FMT
      )
    )
    return optional ? t.replace(/ \| undefined$/, "") : t
  }
  const seen = new Map() // 이름 → { types: [], optional, in: [] }
  propsIn.forEach((ps, i) => {
    for (const prop of ps) {
      // 「x?: undefined」는 그 갈래에서 못 쓴다는 뜻 — 없는 것으로 센다(ToggleButton 글 갈래의 label)
      if (
        branches.length > 1 &&
        checker.getTypeOfSymbolAtLocation(prop, decl).flags &
          ts.TypeFlags.Undefined
      )
        continue
      const s =
        seen.get(prop.name) ??
        seen
          .set(prop.name, { prop, types: [], optional: false, in: [] })
          .get(prop.name)
      const t = typeText(prop)
      if (!s.types.includes(t)) s.types.push(t)
      // 합칠 때 함수 타입은 괄호로 — 「(a) => void | (b) => void」가 갈래의 합으로 읽히게
      if (prop.flags & ts.SymbolFlags.Optional) s.optional = true
      s.in.push(i)
    }
  })
  const attributes = {}
  for (const [name, s] of seen) {
    const d = s.prop.declarations?.[0]
    const all = s.in.length === branches.length
    const a = {
      type:
        s.types.length > 1
          ? s.types.map((t) => (t.includes("=>") ? `(${t})` : t)).join(" | ")
          : s.types[0],
      required: !s.optional, // only가 있으면 「그 갈래에서」 필수
    }
    if (!all) a.only = s.in.map(branchName).join(" · ")
    if (defaults.has(name)) a.default = defaults.get(name)
    if (d && inNodeModules(d)) {
      const m = d
        .getSourceFile()
        .fileName.match(
          /node_modules\/((?:@[^/]+\/)?[^/]+)\/(?!.*node_modules)/
        )
      if (m) a.from = m[1]
    }
    attributes[name] = a
  }
  if (disc) out.variants = branches.map((_, i) => branchName(i)).join(" · ")
  // id · data-* · aria-* 같은 이름 템플릿(DomProps) — 갈래마다의 합
  const pass = [
    ...new Set(
      branches.flatMap((t) =>
        checker
          .getIndexInfosOfType(t)
          .map((i) => flat(checker.typeToString(i.keyType, decl, FMT)))
          .map((k) => k.replace(/^`(.*)\$\{string\}`$/, "$1*"))
      )
    ),
  ]
  if (pass.length) out.passthrough = pass.sort()
  // 컴파운드 컴포넌트(Object.assign) — Card.Header 같은 이름
  const parts = checker
    .getPropertiesOfType(type)
    .filter(
      (p) =>
        /^[A-Z]/.test(p.name) &&
        checker.getTypeOfSymbolAtLocation(p, decl).getCallSignatures().length
    )
    .map((p) => p.name)
  if (parts.length) out.parts = parts
  return { ...out, attributes }
}

const signatures = (sym, decl) =>
  checker
    .getTypeOfSymbolAtLocation(sym, decl)
    .getCallSignatures()
    .map((s) => flat(checker.signatureToString(s, decl, FMT)))

// 컴포넌트 = 대문자로 시작하고 JSX(React 요소 · 노드 · 아무것도 안 그리면 null)를 돌려주는 것 — 이름 형태만 보면 OTPField(대문자 둘)를 함수로 셌다(D5 찾은 것 4)
const rendersJsx = (sym, decl) =>
  checker
    .getTypeOfSymbolAtLocation(sym, decl)
    .getCallSignatures()
    .some((s) =>
      /^(?:JSX\.Element|Element|ReactElement|ReactNode|ReactPortal|null)\b/.test(
        checker.typeToString(s.getReturnType(), decl, FMT)
      )
    )

const KINDS = ["components", "hooks", "functions", "values", "types"]
const entries = {}
const components = {}
const hooks = {}
const functions = {}
const owner = new Map()
for (const { key, src } of jsEntries) {
  const sf = program.getSourceFile(path.join(root, src))
  const mod = sf && checker.getSymbolAtLocation(sf)
  if (!mod) {
    fail.push(`진입점 ${key}(${src})을 읽지 못했다`)
    continue
  }
  const e = { source: src }
  for (const k of KINDS) e[k] = []
  for (const ex of checker.getExportsOfModule(mod)) {
    const sym = resolve(ex)
    const name = ex.name
    const decl = sym.valueDeclaration ?? sym.declarations?.[0]
    const file = decl ? rel(decl.getSourceFile().fileName) : "?"
    if (owner.has(name))
      fail.push(`이름 ${name}이 진입점 ${owner.get(name)} · ${key}에 겹친다`)
    owner.set(name, key)
    if (!(sym.flags & ts.SymbolFlags.Value)) {
      e.types.push(name)
      continue
    }
    const callable = checker
      .getTypeOfSymbolAtLocation(sym, decl)
      .getCallSignatures().length
    if (/^use[A-Z]/.test(name) && callable) {
      e.hooks.push(name)
      hooks[name] = {
        entry: key,
        source: file,
        signature: signatures(sym, decl),
      }
    } else if (/^[A-Z]/.test(name) && callable && rendersJsx(sym, decl)) {
      e.components.push(name)
      components[name] = { entry: key, source: file, ...propsOf(sym, decl) }
    } else if (callable) {
      e.functions.push(name)
      functions[name] = {
        entry: key,
        source: file,
        signature: signatures(sym, decl),
      }
    } else e.values.push(name)
  }
  for (const k of KINDS) {
    e[k].sort()
    if (!e[k].length) delete e[k]
  }
  entries[key] = e
}
for (const a of assetEntries)
  entries[a.key] = { source: a.src, ...(a.files ? { files: a.files } : {}) }

// 컴포넌트 목록 레지스트리의 진입점 표시(결정 104 ②) — 레지스트리 항목의 entry(앱 공용)와 이름이 실제로 나가는 진입점이 맞는가.
//   entry가 있으면 이름(name의 「 · 」 사이 첫 낱말)은 그 진입점에서만, 없으면 앱 공용(./app · ./app/next)에서 나가지 않는다
const APP_KEYS = new Set(["./app", "./app/next"])
for (const p of parts()) {
  const want = p.entry
    ? p.entry.split(" · ").map((e) => `.${e.slice("kriedombu-ui".length)}`)
    : null
  // 이름 조각 — 「Cell*」은 앞이 같은 공개 이름 모두(CellText · CellLink …)
  const idents = (s) =>
    (s ?? "")
      .split(" · ")
      .map((x) => x.match(/^[A-Za-z_$][\w$]*\*?/)?.[0])
      .filter(Boolean)
      .flatMap((x) => {
        if (!x.endsWith("*")) return [x]
        const hit = [...owner.keys()].filter((k) =>
          k.startsWith(x.slice(0, -1))
        )
        return hit.length ? hit : [x]
      })
  // 레지스트리 이름이 공개 이름이 아니면(CharacterCount → TextArea showCount 형태) 항목의 reach(닿는 이름)로 닿아야 한다 — 소리 없이 넘기지 않는다(D5 찾은 것 13)
  const names = idents(p.name)
  const hidden = names.filter((n) => !owner.has(n))
  if (hidden.length && !p.reach)
    fail.push(
      `컴포넌트 목록 ${p.no} ${p.slug}의 ${hidden.join(" · ")}은 공개 이름이 아니다 — 내보내거나 레지스트리 항목에 reach(닿는 공개 이름)를 적는다`
    )
  if (!hidden.length && p.reach)
    fail.push(
      `컴포넌트 목록 ${p.no} ${p.slug} — 이름이 모두 공개 이름인데 reach(${p.reach})가 있다(지운다)`
    )
  for (const n of idents(p.reach))
    if (!owner.has(n))
      fail.push(
        `컴포넌트 목록 ${p.no} ${p.slug}의 reach ${n}이 공개 이름이 아니다(계약 entries)`
      )
  for (const n of [...names, ...idents(p.reach)]) {
    const at = owner.get(n)
    if (!at) continue
    if (want && !want.includes(at))
      fail.push(
        `컴포넌트 목록 ${p.no} ${p.slug}의 ${n}은 ${at}에서 나간다 — 레지스트리 entry(${p.entry})와 다르다`
      )
    if (!want && APP_KEYS.has(at))
      fail.push(
        `컴포넌트 목록 ${p.no} ${p.slug}의 ${n}은 앱 공용(${at})에서 나가는데 레지스트리 항목에 entry가 없다`
      )
  }
}
const sortKeys = (o) =>
  Object.fromEntries(
    Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  )

// ── 토큰 이름 ─────────────────────────────────────────────────────
const TOKENS = "components/tokens/tokens.json"
const TOKENS_CSS = "components/styles/tokens.css"
const tj = JSON.parse(readFileSync(path.join(root, TOKENS), "utf8"))
const leaves = (o) =>
  Object.entries(o).flatMap(([k, v]) =>
    k.startsWith("$") || !v || typeof v !== "object"
      ? []
      : "$value" in v
        ? [k]
        : leaves(v)
  )
const tokens = { source: TOKENS }
const named = new Set()
for (const g of Object.keys(tj).filter((k) => !k.startsWith("$"))) {
  tokens[g] = [...new Set(leaves(tj[g]))].map((k) => `--kui-${k}`)
  tokens[g].forEach((n) => named.add(n))
}
const css = readFileSync(path.join(root, TOKENS_CSS), "utf8")
const runtime = [
  ...new Set(css.match(/--kui-[a-z0-9-]+(?=\s*:)/g) ?? []),
].filter((n) => !named.has(n))
if (runtime.length) tokens.runtime = { source: TOKENS_CSS, names: runtime }
for (const n of named)
  if (!css.includes(`${n}:`)) fail.push(`토큰 ${n}이 ${TOKENS_CSS}에 없다`)

// 컴포넌트 안 변수 — 컴포넌트 CSS · 코드가 읽는 --kui-* 가운데 토큰(위 둘)이 아닌 것. 컴포넌트가 style로 값을 넣거나(setBy) CSS가 기본값을 두고 읽는다
const walk = (dir) =>
  readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((d) =>
    d.isDirectory()
      ? walk(`${dir}/${d.name}`)
      : /\.(css|tsx?)$/.test(d.name)
        ? [`${dir}/${d.name}`]
        : []
  )
const SRC = walk("components").sort()
const tokenNames = new Set([...named, ...runtime])
const local = new Map()
for (const f of SRC) {
  const text = readFileSync(path.join(root, f), "utf8")
  for (const m of text.matchAll(/var\(\s*(--kui-[a-z0-9-]+)/g))
    if (!tokenNames.has(m[1]))
      (
        local.get(m[1]) ??
        local.set(m[1], { readBy: new Set(), setBy: new Set() }).get(m[1])
      ).readBy.add(f)
  for (const m of text.matchAll(/["'](--kui-[a-z0-9-]+)["']\s*:/g))
    if (!tokenNames.has(m[1]))
      (
        local.get(m[1]) ??
        local.set(m[1], { readBy: new Set(), setBy: new Set() }).get(m[1])
      ).setBy.add(f)
  // 토큰 레이어 밖 CSS가 --kui-* 이름을 새로 정의하면 토큰 이름이 계약 밖에서 생긴다
  if (f.endsWith(".css") && f !== TOKENS_CSS)
    for (const m of text.matchAll(/(--kui-[a-z0-9-]+)\s*:/g))
      if (!tokenNames.has(m[1]) && !local.has(m[1]))
        fail.push(
          `${f}가 토큰 레이어 밖에서 ${m[1]}을 정의한다 — 토큰이면 tokens.json, 컴포넌트 안 변수면 style로 넣는다`
        )
}
const localNames = Object.fromEntries(
  [...local.keys()].sort().map((n) => {
    const v = local.get(n)
    return [
      n,
      {
        readBy: [...v.readBy].sort(),
        setBy: v.setBy.size
          ? [...v.setBy].sort()
          : "없음 — CSS의 기본값으로 읽는다(호출하는 쪽이 넣을 수 있음)",
      },
    ]
  })
)

// ── 색 역할 이름 ──────────────────────────────────────────────────
const theme = await import("../components/theme/index.ts")
const roleSets = [
  theme.darrenWeb.light,
  theme.darrenWeb.dark,
  theme.darrenAdmin.light,
  theme.darrenAdmin.dark,
  ...theme.SEEDS.flatMap(([, s]) =>
    ["light", "dark"].map((m) => theme.generate(s, m).roles)
  ),
].map((r) => Object.keys(r).sort().join(" "))
if (new Set(roleSets).size !== 1)
  fail.push(
    "색 역할 이름이 테마마다 다르다(프리셋 테마 · 뽑은 테마 · 라이트 · 다크)"
  )
const roles = {
  source: "components/theme/generate.ts · components/theme/darren.ts",
  spec: "docs/명세/01-테마.md 2",
  css: "테마가 이름 그대로 CSS 변수로 쓴다(--accent 형식 · components/themes/*.css)",
  names: roleSets[0].split(" "),
}
// 프리셋 테마 CSS(pnpm themes:build가 만든 것)의 변수 이름 = 역할 이름
const THEMES_DIR = "components/themes"
for (const f of readdirSync(path.join(root, THEMES_DIR))
  .filter((x) => x.endsWith(".css"))
  .sort()) {
  const text = readFileSync(path.join(root, THEMES_DIR, f), "utf8")
  const have = [
    ...new Set(
      [...text.matchAll(/(?<![\w-])--([a-z][a-z0-9-]*)\s*:/g)].map((m) => m[1])
    ),
  ].sort()
  const want = [...roles.names].sort()
  const extra = have.filter((n) => !want.includes(n))
  const miss = want.filter((n) => !have.includes(n))
  if (extra.length || miss.length)
    fail.push(
      `${THEMES_DIR}/${f}의 변수가 역할 이름과 다르다 — 더 있음: ${extra.join(", ") || "없음"} · 빠짐: ${miss.join(", ") || "없음"}`
    )
}

// ── 만들지 않는 컴포넌트 — 자리 표시자만 ────────────────────────────────────
const PLANNED = [
  ["47", "Tree", "트리", "docs/명세/30-표와-목록.md"],
  ["111", "ContextMenu", "오른쪽 누름 메뉴", "docs/명세/60-이동-글.md"],
  ["113", "ProgressCircle", "진행 원", "docs/명세/50-창-알림-상태.md"],
]
const LIST = "docs/컴포넌트-목록.md"
const lineOf = (file, pred) => {
  const lines = readFileSync(path.join(root, file), "utf8").split("\n")
  const i = lines.findIndex(pred)
  return i < 0 ? null : { line: i + 1, text: lines[i] }
}
const planned = {}
for (const [no, name, ko, spec] of PLANNED) {
  if (owner.has(name))
    fail.push(`${name}(${no})을 내보낸다 — 만들었으면 x-planned에서 빼야 한다`)
  const head = lineOf(spec, (l) => l.startsWith(`### ${no} ${name}`))
  const why =
    head &&
    lineOf(
      spec,
      (l, i, all) =>
        i >= head.line &&
        l.trim() !== "" &&
        all.slice(head.line, i).every((x) => x.trim() === "")
    )
  const row = lineOf(
    LIST,
    (l) => l.startsWith(`| ${no} |`) && l.includes(`| ${name} |`)
  )
  if (!head || !why?.text.startsWith("만들지 않음"))
    fail.push(`${spec}에 「### ${no} ${name}」 아래 「만들지 않음」 줄이 없다`)
  if (!row || !row.text.includes("해당 없음"))
    fail.push(`${LIST}의 ${no} ${name} 행에 「해당 없음」이 없다`)
  planned[name] = {
    number: Number(no),
    name: ko,
    status: "만들지 않음 · 자리만",
    reason: why ? why.text.replace(/^만들지 않음 — /, "") : "?",
    // 줄 번호는 적지 않는다(문서가 늘면 계약이 흔들린다) — 섹션 제목과 표 행으로 가리킨다
    evidence: [
      `${spec} 「${head?.text.replace(/^### /, "") ?? "?"}」`,
      `${LIST} 「${no} ${name}」 행 — 해당 없음`,
      "docs/W1-첫일.md 3절 「컴포넌트는 번호 120 가운데 만들지 않음 셋(47 · 111 · 113)을 뺀 117」 — 2026-11-26 00:04 사용자 「권고대로」로 확인",
      "docs/명세/05-정한-것.md — 이 셋을 다룬 줄 없음(정한 곳은 컴포넌트 목록)",
    ],
  }
}

const xkui = {
  description:
    "컴포넌트의 공개 API — 진입점마다 내보내는 이름 · 컴포넌트 속성 · 훅 · 함수. 원본은 코드(components/)이고 이 섹션은 pnpm contract:kui가 만든다. 어긋나면 pnpm check:contract가 실패한다. 속성의 default는 함수 인자의 구조 분해 기본값만 적는다 — ?? 로 채우는 값 · 안쪽 컴포넌트가 정하는 값은 빈칸이고 사용법의 「기본」 설명이 맞춘다. 판별 유니언 속성은 분기마다 모으고 일부 분기에만 있으면 only(판별 속성=값)",
  package: pkg.name,
  entries,
  components: sortKeys(components),
  hooks: sortKeys(hooks),
  functions: sortKeys(functions),
}
const xtokens = {
  description:
    "토큰 이름 — 화면 · 사용하는 앱은 여기 있는 이름만 부른다. 원본은 tokens.json(DTCG) · 토큰 레이어 · 테마 생성기이고 이 섹션은 pnpm contract:kui가 만든다. 어긋나면 pnpm check:contract가 실패한다",
  ...tokens,
  local: {
    description:
      "컴포넌트 안 변수 — 토큰이 아니다. 컴포넌트가 style로 값을 넣거나(setBy) CSS가 기본값을 두고 읽는다(readBy). 화면이 값을 정하지 않는다",
    names: localNames,
  },
  roles,
}

// ── YAML(이 섹션만 — 문자열은 모두 큰따옴표) ────────────────────────
const key = (k) => (/^[A-Za-z_][A-Za-z0-9_-]*$/.test(k) ? k : JSON.stringify(k))
const scalar = (v) => (typeof v === "string" ? JSON.stringify(v) : String(v))
const isFlat = (a) => a.every((x) => x === null || typeof x !== "object")
// 값이 모두 낱값인 짧은 것은 한 줄(속성 하나 = 한 줄)
const flow = (v) =>
  Array.isArray(v)
    ? isFlat(v) && v.map(scalar).join(", ").length <= 60
    : v !== null &&
      typeof v === "object" &&
      isFlat(Object.values(v)) &&
      Object.keys(v).length > 0
const inline = (v) =>
  Array.isArray(v)
    ? `[${v.map(scalar).join(", ")}]`
    : `{ ${Object.entries(v)
        .map(([k, x]) => `${key(k)}: ${scalar(x)}`)
        .join(", ")} }`
function yaml(v, ind) {
  const pad = " ".repeat(ind)
  if (flow(v)) return ` ${inline(v)}`
  if (Array.isArray(v)) {
    return v
      .map((x) =>
        x !== null && typeof x === "object"
          ? `\n${pad}-${yaml(x, ind + 2).replace(/^\n {0,}/, " ")}`
          : `\n${pad}- ${scalar(x)}`
      )
      .join("")
  }
  if (v !== null && typeof v === "object") {
    const es = Object.entries(v)
    if (!es.length) return " {}"
    return es
      .map(([k, x]) =>
        x !== null && typeof x === "object"
          ? `\n${pad}${key(k)}:${yaml(x, ind + 2)}`
          : `\n${pad}${key(k)}: ${scalar(x)}`
      )
      .join("")
  }
  return ` ${scalar(v)}`
}
const section = `${BEGIN}\nx-kui:${yaml(xkui, 2)}\nx-kui-tokens:${yaml(xtokens, 2)}\nx-planned:${yaml(
  {
    description:
      "만들지 않는 컴포넌트 — 자리만 둔다(내보내지 않음). 만들게 되면 여기서 빼고 x-kui에 나온다",
    components: planned,
  },
  2
)}\n${END}\n`

// ── 쓰기 · 대조 ─────────────────────────────────────────────────
const text = readFileSync(CONTRACT, "utf8")
const write = !process.argv.includes("--check")
const b = [BEGIN, ...(write ? [OLD_BEGIN] : [])]
  .map((m) => text.indexOf(`${m}\n`))
  .reduce((a, x) => (a >= 0 ? a : x), -1)
const e = text.indexOf(`${END}\n`)
const before =
  b < 0 ? text + (text.endsWith("\n") ? "" : "\n") : text.slice(0, b)
const after = b < 0 ? "" : text.slice(e + END.length + 1)
const now = b < 0 ? "" : text.slice(b, e + END.length + 1)
if (b >= 0 && e < b)
  fail.push(`계약의 표시 줄이 어긋났다(BEGIN ${b} · END ${e})`)
// 계약 버전 = 패키지 버전(package.json version) — 두 곳이 갈라지지 않게 쓸 때 맞추고 검사에서 본다(D5 권고 16)
const VERSION_RE = /^(info:\n(?:  .*\n)*?  version: )(.*)$/m
const verAt = before.match(VERSION_RE)
if (!verAt) fail.push("계약 info에 version 줄이 없다")
else if (!write && verAt[2] !== pkg.version)
  fail.push(
    `계약 info.version ${verAt[2]} ≠ package.json version ${pkg.version} — pnpm contract:kui`
  )

const size = Object.entries(entries)
  .map(([k, v]) => `${k} ${KINDS.reduce((n, x) => n + (v[x]?.length ?? 0), 0)}`)
  .join(" · ")
const attrs = Object.values(components).reduce(
  (n, c) => n + Object.keys(c.attributes).length,
  0
)
const summary = `진입점 ${Object.keys(entries).length}(${size}) · 컴포넌트 ${Object.keys(components).length} · 속성 ${attrs} · 훅 ${Object.keys(hooks).length} · 함수 ${Object.keys(functions).length} · 토큰 ${named.size + runtime.length} · 컴포넌트 안 변수 ${local.size} · 역할 ${roles.names.length} · 만들지 않음 ${Object.keys(planned).length}`

if (process.argv.includes("--check")) {
  if (b < 0) fail.push("계약에 x-kui 절이 없다 — pnpm contract:kui")
  else if (now !== section) {
    // 줄 차례 diff — 앞뒤 같은 줄을 떼고 가운데를 LCS로 견준다. 줄마다 헤더(섹션 · 컴포넌트 이름)를 붙여 어느 컴포넌트인지 보인다(D5 찾은 것 17)
    const A = now.split("\n")
    const B = section.split("\n")
    let pre = 0
    while (pre < A.length && pre < B.length && A[pre] === B[pre]) pre++
    let suf = 0
    while (
      suf < A.length - pre &&
      suf < B.length - pre &&
      A[A.length - 1 - suf] === B[B.length - 1 - suf]
    )
      suf++
    const a = A.slice(pre, A.length - suf)
    const b = B.slice(pre, B.length - suf)
    const head = (L, i) => {
      const at = []
      for (let k = i; k >= 0 && at.length < 2; k--) {
        const l = L[k]
        if (!at.length && /^ {4}[^\s-][^:]*:\s*$/.test(l))
          at.push(l.trim().slice(0, -1))
        if (/^ {2}[^\s-][^:]*:/.test(l) || /^\S[^:]*:/.test(l)) {
          at.unshift(l.trim().replace(/:.*$/, ""))
          break
        }
      }
      return at.join(" > ")
    }
    const out = []
    if (a.length * b.length <= 4_000_000) {
      const n = a.length
      const m = b.length
      const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
      for (let i = n - 1; i >= 0; i--)
        for (let j = m - 1; j >= 0; j--)
          L[i][j] =
            a[i] === b[j]
              ? L[i + 1][j + 1] + 1
              : Math.max(L[i + 1][j], L[i][j + 1])
      let i = 0
      let j = 0
      while (i < n || j < m) {
        if (i < n && j < m && a[i] === b[j]) {
          i++
          j++
        } else if (j >= m || (i < n && L[i + 1][j] >= L[i][j + 1])) {
          out.push(`  - [${head(A, pre + i)}] ${a[i].trim()}`)
          i++
        } else {
          out.push(`  + [${head(B, pre + j)}] ${b[j].trim()}`)
          j++
        }
      }
    } else
      out.push(
        `  (바뀐 곳이 넓다 — 계약 ${pre + 1}줄부터: [${head(A, pre)}] ${A[pre]?.trim()} ↔ ${B[pre]?.trim()})`
      )
    fail.push(
      `계약의 x-kui · x-kui-tokens · x-planned가 코드와 다르다 — 코드가 맞으면 pnpm contract:kui\n  (- 계약에만 · + 코드에만 · [절 > 컴포넌트])\n${out.slice(0, 30).join("\n")}${out.length > 30 ? `\n  … ${out.length - 30}줄 더` : ""}`
    )
  }
  if (fail.length) {
    console.error(
      `계약(x-kui · x-kui-tokens) 검사 실패\n- ${fail.join("\n- ")}`
    )
    process.exit(1)
  }
  console.log(`계약(x-kui · x-kui-tokens) 검사 통과 — ${summary}`)
} else {
  if (fail.length) {
    console.error(`x-kui를 만들지 못했다\n- ${fail.join("\n- ")}`)
    process.exit(1)
  }
  writeFileSync(
    CONTRACT,
    before.replace(VERSION_RE, `$1${pkg.version}`) + section + after
  )
  console.log(`계약 x-kui · x-kui-tokens · x-planned를 다시 씀 — ${summary}`)
}
