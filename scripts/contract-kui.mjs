// 계약의 x-kui · x-planned 절(W1 첫 일 여쭐 것 9 · 원문 :94 · :101) — 손으로 쓰지 않고 코드에서 만든다
//   x-kui.entries    package.json exports의 진입점마다 내보낸 이름(부품 · 훅 · 함수 · 값 · 타입) — TypeScript 컴파일러 API
//   x-kui.components 부품마다 공개 속성(이름 · 타입 · 기본값 · 필수) — *Props 타입 + 함수 인자의 기본값
//   x-kui.hooks · functions  부르는 꼴(시그니처)
//   x-kui.tokens     tokens.json의 --kui-* 이름(밀도 · 모서리 · 고정) + 토큰 층(styles/tokens.css)에만 있는 런타임 이름
//   x-kui.roles      색 역할 이름(01-테마 2 — 뽑은 테마 · 굳힌 테마의 라이트 · 다크 합)
//   x-planned        만들지 않는 부품 — 자리만(부품 목록 「해당 없음」). 근거 줄은 명세 파일에서 찾아 적는다
// 사용: pnpm contract:kui(다시 씀) · pnpm check:contract-kui(어긋나면 1 — check:contract에 묶임)
// 다시 쓰는 곳은 표시 줄 BEGIN ~ END 사이뿐이다. 그 밖(openapi · info · paths · components)은 바이트 그대로 둔다
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import ts from "typescript"

const root = path.resolve(import.meta.dirname, "..")
const rel = (p) => path.relative(root, p).split(path.sep).join("/")
const CONTRACT = path.join(root, "contract/openapi.yaml")
const BEGIN =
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
    // dist의 자리 → 원본 자리(pkg-build.mjs와 같은 짝: themes는 components/themes)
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

// 함수 꼴의 선언 찾기 — function · 화살표 · Object.assign(뿌리, {…}) · memo(뿌리)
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
  const pType = checker.getTypeOfSymbolAtLocation(param, decl)
  const defaults = defaultsOf(fn)
  const attributes = {}
  for (const prop of checker.getPropertiesOfType(pType)) {
    const d = prop.declarations?.[0]
    const optional = (prop.flags & ts.SymbolFlags.Optional) !== 0
    let t
    if (d && !inNodeModules(d) && d.type) t = flat(d.type.getText())
    else {
      t = flat(
        checker.typeToString(
          checker.getTypeOfSymbolAtLocation(prop, decl),
          decl,
          FMT
        )
      )
      if (optional) t = t.replace(/ \| undefined$/, "")
    }
    const a = { type: t, required: !optional }
    if (defaults.has(prop.name)) a.default = defaults.get(prop.name)
    if (d && inNodeModules(d)) {
      const m = d
        .getSourceFile()
        .fileName.match(
          /node_modules\/((?:@[^/]+\/)?[^/]+)\/(?!.*node_modules)/
        )
      if (m) a.from = m[1]
    }
    attributes[prop.name] = a
  }
  // id · data-* · aria-* 같은 이름 틀(DomProps)
  const pass = checker
    .getIndexInfosOfType(pType)
    .map((i) => flat(checker.typeToString(i.keyType, decl, FMT)))
    .map((k) => k.replace(/^`(.*)\$\{string\}`$/, "$1*"))
  if (pass.length) out.passthrough = pass.sort()
  // 붙은 부품(Object.assign) — Card.Header 같은 이름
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
    } else if (/^[A-Z][a-z]/.test(name) && callable) {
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
    "색 역할 이름이 테마마다 다르다(굳힌 테마 · 뽑은 테마 · 라이트 · 다크)"
  )
const roles = {
  source: "components/theme/generate.ts · components/theme/darren.ts",
  spec: "docs/명세/01-테마.md 2",
  names: roleSets[0].split(" "),
}

// ── 만들지 않는 부품 — 자리만 ────────────────────────────────────
const PLANNED = [
  ["47", "Tree", "트리", "docs/명세/30-표와-목록.md"],
  ["111", "ContextMenu", "오른쪽 누름 메뉴", "docs/명세/60-이동-글.md"],
  ["113", "ProgressCircle", "진행 원", "docs/명세/50-창-알림-상태.md"],
]
const LIST = "docs/부품-목록.md"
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
    fail.push(`${LIST}의 ${no} ${name} 줄에 「해당 없음」이 없다`)
  planned[name] = {
    number: Number(no),
    name: ko,
    status: "만들지 않음 · 자리만",
    reason: why ? why.text.replace(/^만들지 않음 — /, "") : "?",
    // 줄 번호는 적지 않는다(문서가 늘면 계약이 흔들린다) — 절 머리와 표 줄로 가리킨다
    evidence: [
      `${spec} 「${head?.text.replace(/^### /, "") ?? "?"}」`,
      `${LIST} 「${no} ${name}」 줄 — 해당 없음`,
      "docs/W1-첫일.md 3절 「부품은 번호 120 가운데 만들지 않음 셋(47 · 111 · 113)을 뺀 117」 — 2026-11-26 00:04 사용자 「권고대로」로 확인",
      "docs/명세/05-정한-것.md — 이 셋을 다룬 줄 없음(정한 곳은 부품 목록)",
    ],
  }
}

const xkui = {
  description:
    "부품의 공개 API와 토큰 · 역할 이름. 원본은 코드(components/)이고 이 절은 pnpm contract:kui가 만든다. 어긋나면 pnpm check:contract가 실패한다",
  package: pkg.name,
  entries,
  components: sortKeys(components),
  hooks: sortKeys(hooks),
  functions: sortKeys(functions),
  tokens,
  roles,
}

// ── YAML(이 절만 — 문자열은 모두 큰따옴표) ────────────────────────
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
const section = `${BEGIN}\nx-kui:${yaml(xkui, 2)}\nx-planned:${yaml(
  {
    description:
      "만들지 않는 부품 — 자리만 둔다(내보내지 않음). 만들게 되면 여기서 빼고 x-kui에 나온다",
    components: planned,
  },
  2
)}\n${END}\n`

// ── 쓰기 · 대조 ─────────────────────────────────────────────────
const text = readFileSync(CONTRACT, "utf8")
const b = text.indexOf(`${BEGIN}\n`)
const e = text.indexOf(`${END}\n`)
const before =
  b < 0 ? text + (text.endsWith("\n") ? "" : "\n") : text.slice(0, b)
const after = b < 0 ? "" : text.slice(e + END.length + 1)
const now = b < 0 ? "" : text.slice(b, e + END.length + 1)
if (b >= 0 && e < b)
  fail.push(`계약의 표시 줄이 어긋났다(BEGIN ${b} · END ${e})`)

const size = Object.entries(entries)
  .map(([k, v]) => `${k} ${KINDS.reduce((n, x) => n + (v[x]?.length ?? 0), 0)}`)
  .join(" · ")
const attrs = Object.values(components).reduce(
  (n, c) => n + Object.keys(c.attributes).length,
  0
)
const summary = `진입점 ${Object.keys(entries).length}(${size}) · 부품 ${Object.keys(components).length} · 속성 ${attrs} · 훅 ${Object.keys(hooks).length} · 함수 ${Object.keys(functions).length} · 토큰 ${named.size + runtime.length} · 역할 ${roles.names.length} · 만들지 않음 ${Object.keys(planned).length}`

if (process.argv.includes("--check")) {
  if (b < 0) fail.push("계약에 x-kui 절이 없다 — pnpm contract:kui")
  else if (now !== section) {
    const have = new Set(now.split("\n"))
    const want = new Set(section.split("\n"))
    const onlyContract = [...have].filter((l) => !want.has(l))
    const onlyCode = [...want].filter((l) => !have.has(l))
    fail.push(
      `계약의 x-kui · x-planned가 코드와 다르다 — 코드가 맞으면 pnpm contract:kui\n  계약에만:\n${onlyContract
        .slice(0, 20)
        .map((l) => `    ${l}`)
        .join("\n")}\n  코드에만:\n${onlyCode
        .slice(0, 20)
        .map((l) => `    ${l}`)
        .join("\n")}`
    )
  }
  if (fail.length) {
    console.error(`계약(x-kui) 검사 실패\n- ${fail.join("\n- ")}`)
    process.exit(1)
  }
  console.log(`계약(x-kui) 검사 통과 — ${summary}`)
} else {
  if (fail.length) {
    console.error(`x-kui를 만들지 못했다\n- ${fail.join("\n- ")}`)
    process.exit(1)
  }
  writeFileSync(CONTRACT, before + section + after)
  console.log(`계약 x-kui · x-planned를 다시 씀 — ${summary}`)
}
