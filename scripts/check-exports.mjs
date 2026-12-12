// 하위 컴포넌트 이름 내보내기 검사(D6 설치 테스트 결함 · 명세 00-공통 2) — "use client" 파일이 내보낸 컴포넌트의 점 붙은 하위 컴포넌트
// (Object.assign(루트, { Root }) · 루트.Root = … 형식의 SideNav.Root)마다 같은 진입점에 이름 내보내기 <컴포넌트><하위>(SideNavRoot)가 있는가.
//   이유: "use client" 파일의 내보낸 값은 서버 컴포넌트에서 클라이언트 참조 하나라 속성이 없다 — 서버에서 SideNav.Root는 undefined
//   (prerender 「Element type is invalid」). React 문서 「'use client'」 — 직렬화되는 것은 내보낸 이름뿐
// 보는 것: package.json exports의 JS 진입점마다(contract-kui.mjs와 같은 짝) 내보낸 값 → 선언한 파일 머리에 "use client"가 있으면
//   그 값의 타입에서 대문자로 시작하고 부를 수 있는 속성(계약의 parts와 같은 기준)마다 속성 값의 선언을 찾아
//   같은 진입점이 이름 <컴포넌트><하위>로 같은 선언을 내보내는지 본다. 이름이 다르거나 · 없거나 · 이름 없는 함수(속성 위치에 바로 쓴 화살표)면 실패
// 서버 파일(Prose — "use client" 없음)의 점 붙은 이름은 서버에서도 열리므로 보지 않는다
import { readFileSync } from "node:fs"
import path from "node:path"

import ts from "typescript"
import { relPath } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")
const rel = (p) => relPath(root, p)
const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"))
const entries = []
for (const [key, val] of Object.entries(pkg.exports)) {
  if (typeof val !== "object" || !val.types) continue
  const base = val.types
    .replace(/^\.\/dist\//, "components/")
    .replace(/\.d\.ts$/, "")
  const src = [`${base}.ts`, `${base}.tsx`].find((p) => {
    try {
      readFileSync(path.join(root, p))
      return true
    } catch {
      return false
    }
  })
  if (src) entries.push({ key, src })
}

const cfg = ts.getParsedCommandLineOfConfigFile(
  path.join(root, "tsconfig.pkg.json"),
  { noEmit: true },
  { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} }
)
const program = ts.createProgram(
  entries.map((e) => path.join(root, e.src)),
  cfg.options
)
const checker = program.getTypeChecker()
const resolve = (s) =>
  s && s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s
const isClient = (sf) =>
  sf.statements.some(
    (st, i) =>
      i < 3 &&
      ts.isExpressionStatement(st) &&
      ts.isStringLiteral(st.expression) &&
      st.expression.text === "use client"
  )

// 속성 선언 → 그 값의 선언(이름 있는 함수 · 상수). 찾지 못하면 undefined
function valueOf(decl) {
  let node
  if (ts.isShorthandPropertyAssignment(decl))
    return resolve(checker.getShorthandAssignmentValueSymbol(decl))
      ?.valueDeclaration
  if (ts.isPropertyAssignment(decl)) node = decl.initializer
  // 루트.Root = 값(expando)
  else if (
    ts.isPropertyAccessExpression(decl) &&
    ts.isBinaryExpression(decl.parent)
  )
    node = decl.parent.right
  else if (ts.isBinaryExpression(decl)) node = decl.right
  while (
    node &&
    (ts.isAsExpression(node) || ts.isParenthesizedExpression(node))
  )
    node = node.expression
  if (!node || !ts.isIdentifier(node)) return undefined
  return resolve(checker.getSymbolAtLocation(node))?.valueDeclaration
}

const fail = []
const found = []
for (const { key, src } of entries) {
  const sf = program.getSourceFile(path.join(root, src))
  const mod = sf && checker.getSymbolAtLocation(sf)
  if (!mod) {
    fail.push(`진입점 ${key}(${src})을 읽지 못했다`)
    continue
  }
  const exported = checker.getExportsOfModule(mod)
  /** 선언 → 그 선언을 내보낸 이름들 */
  const names = new Map()
  for (const ex of exported) {
    const d = resolve(ex).valueDeclaration
    if (d) names.set(d, [...(names.get(d) ?? []), ex.name])
  }
  for (const ex of exported) {
    const sym = resolve(ex)
    const decl = sym.valueDeclaration
    if (!decl || !(sym.flags & ts.SymbolFlags.Value)) continue
    const file = decl.getSourceFile()
    if (file.fileName.includes("/node_modules/") || !isClient(file)) continue
    const type = checker.getTypeOfSymbolAtLocation(sym, decl)
    for (const p of checker.getPropertiesOfType(type)) {
      if (!/^[A-Z]/.test(p.name)) continue
      const pd = p.valueDeclaration ?? p.declarations?.[0]
      if (!pd || pd.getSourceFile().fileName.includes("/node_modules/"))
        continue
      if (!checker.getTypeOfSymbolAtLocation(p, pd).getCallSignatures().length)
        continue
      const want = `${ex.name}${p.name}`
      const at = `${key} ${ex.name}.${p.name}(${rel(file.fileName)})`
      const vd = valueOf(pd)
      if (!vd) {
        fail.push(
          `${at} — 값이 이름 있는 함수가 아니다(속성 위치에 바로 쓴 함수). 함수 ${want}로 따로 선언하고 내보낸다`
        )
        continue
      }
      const has = names.get(vd) ?? []
      if (has.includes(want)) found.push(`${ex.name}.${p.name} = ${want}`)
      else if (has.length)
        fail.push(`${at} — 이름 내보내기가 ${has.join(" · ")}다. ${want}로`)
      else
        fail.push(
          `${at} — 이름 내보내기 ${want}가 없다(서버 컴포넌트에서는 점 붙은 이름이 undefined)`
        )
    }
  }
}

if (fail.length) {
  console.error(`하위 컴포넌트 이름 내보내기 검사 실패 ${fail.length}건`)
  for (const f of fail) console.error(`- ${f}`)
  process.exit(1)
}
console.log(
  `하위 컴포넌트 이름 내보내기 검사 통과 — 진입점 ${entries.length} · "use client" 하위 컴포넌트 ${found.length}(${found.join(" · ")})`
)
