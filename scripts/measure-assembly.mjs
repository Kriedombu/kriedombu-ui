// 컴포지션 지표 측정기(액션플랜 D10 ⑥ 「효과 재기」의 기준선) — 앱 폴더의 TSX · TS · CSS를 정적으로 읽어
// 에이전트 · 사람이 화면을 「시스템 컴포넌트로 구성했는가」를 수로 낸다. react-scanner 형식(JSX 요소를 import 출처별로 센다)에
// React Doctor no-nested-card-surface(rounded + border + p 조합 = 직접 만든 카드) · no-raw-colors · no-arbitrary-values(출처 docs/권고-기록.md D10 ②) ·
// eslint-plugin-react forbid-component-props(className · style)를 한 번에 센다 — 근거: reports/에이전트 화면 컴포지션 안정화.md 「지키게 하는 장치」 · 「6단계」
//
//   node scripts/measure-assembly.mjs <앱 폴더> [--only <하위 폴더>]… [--contract <openapi.yaml>] [--json] [--evidence <n>]
//     --only     검사할 하위 폴더(여러 번). 없으면 app · components · lib · hooks · src 가운데 있는 것. `@/` 별칭은 언제나 <앱 폴더> 기준
//     --contract kriedombu-ui 계약(x-kui 컴포넌트 이름 · x-kui-tokens 색 역할). 없으면 KUI_CONTRACT → 이 레포의 contract/openapi.yaml
//     --json     결과 전체(근거 목록 포함)를 JSON으로. 없으면 표 + 지표마다 근거 n개(기본 5)
//
// 지표 정의는 METRICS(아래)가 글로 들고 있고, 기준선 문서도 그 글을 그대로 쓴다. 모두 정적 근사다 — 렌더 뒤 DOM 측정은 D10 ②의 담당
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"
import ts from "typescript"

// ── 판정 데이터 — 린트(kriedombu-ui/eslint) · 렌더 검사(kriedombu-ui/testing) · bin check와 같은 곳(components/lint/assembly.ts · D10 ②) ──
// 계약 읽기는 scripts/lib/contract-read.mjs(경로를 받아 이전 버전 · 테스트 계약도 읽는다)
import {
  CONTROL_TAGS as CONTROL_LIST,
  HEROUI_COUNTERPART as COUNTERPART_LIST,
  HEROUI_SURFACE as HEROUI_SURFACE_LIST,
  NAMED_COLORS,
  PART_CATEGORIES,
  RAW_COLOR_IN,
  STYLE_COLOR_PROPS,
  SVG_COLOR_ATTRS as SVG_COLOR_LIST,
  arbitraryWidthOf,
  isSurfacePart,
  OVERLAY_SURFACES,
  offThemeClass,
  radiusOf,
  surfaceOf,
  surfacesOf,
  tokensOf,
  utilityOf,
} from "../components/lint/assembly.ts"
import { NESTING_ALLOWED_PAIRS } from "../components/lint/assembly-fields.ts"
import { KUI_SHADOWS } from "../components/lint/data.ts"
import { entries, roles as contractRoles } from "./lib/contract-read.mjs"

export {
  arbitraryWidthOf,
  offThemeClass,
  radiusOf,
  surfaceOf,
  utilityOf,
  PART_CATEGORIES,
}
export const CONTROL_TAGS = new Set(CONTROL_LIST)
export /** 겹침 허용 짝(kui 바깥 > kui 안쪽 — 측정기 짝 이름 꼴) — 렌더 검사와 같은 목록(assembly-fields.ts) */
const ALLOWED_PAIRS = new Set(
  NESTING_ALLOWED_PAIRS.map(([outer, inner]) => `${outer} > ${inner}`)
)
const HEROUI_SURFACE = new Set(HEROUI_SURFACE_LIST)
export const HEROUI_COUNTERPART = new Set(COUNTERPART_LIST)
const SVG_COLOR_ATTRS = new Set(SVG_COLOR_LIST)

/** 계약 파일 → { components: Set(진입점이 내보내는 컴포넌트 이름), roles: Set(색 역할 이름), surfaces: Set(서피스 컴포넌트), shadows: Set(테마 그림자 이름 — 계약 밖 · kui-names.json) } */
export function readContract(file) {
  const kinds = new Map()
  entries(kinds, file)
  const components = new Set(
    [...kinds].filter(([, k]) => k === "components").map(([n]) => n)
  )
  const roles = contractRoles(file)
  return {
    components,
    roles,
    surfaces: new Set(surfacesOf(components)),
    shadows: KUI_SHADOWS,
  }
}

// ── 파일 모으기 ──
const SKIP_DIR = new Set([
  "node_modules",
  ".next",
  "dist",
  "out",
  "coverage",
  ".git",
  "tests",
  "e2e",
  "scripts",
  "public",
  "docs",
  "contract",
])
const isSource = (f) =>
  /\.(tsx|ts|jsx|css)$/.test(f) &&
  !/\.(test|spec|d)\.[jt]sx?$/.test(f) &&
  !/\.d\.ts$/.test(f)

export function collectFiles(root, only) {
  const dirs = only?.length
    ? only
    : ["app", "components", "lib", "hooks", "src"].filter((d) =>
        existsSync(path.join(root, d))
      )
  const out = {}
  const walk = (rel) => {
    const abs = path.join(root, rel)
    for (const name of readdirSync(abs).sort()) {
      const r = path.join(rel, name)
      const st = statSync(path.join(root, r))
      if (st.isDirectory()) {
        if (!SKIP_DIR.has(name)) walk(r)
      } else if (isSource(name))
        out[r.split(path.sep).join("/")] = readFileSync(
          path.join(root, r),
          "utf8"
        )
    }
  }
  for (const d of dirs) walk(d)
  return out
}

// ── 한 파일 읽기 ──
const lineOf = (sf, pos) => sf.getLineAndCharacterOfPosition(pos).line + 1
const snippet = (text, line) =>
  (text.split("\n")[line - 1] ?? "").trim().slice(0, 160)

function sourceKind(spec) {
  if (spec === "kriedombu-ui" || spec.startsWith("kriedombu-ui/")) return "kui"
  if (spec.startsWith("@heroui/")) return "heroui"
  if (spec.startsWith(".") || spec.startsWith("@/") || spec.startsWith("~/"))
    return "app"
  return "other"
}

const PROPS_TO_STRINGS_MAX = 4

/** 식 안의 글 조각을 모두(cn() 인자 · 조건 양쪽 · 템플릿 · 배열 · 객체의 글 키와 값 · 같은 파일 상수 4단까지) */
function stringsIn(node, vars, depth = 0, out = []) {
  if (!node || depth > PROPS_TO_STRINGS_MAX) return out
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    out.push(node.text)
  else if (ts.isTemplateExpression(node)) {
    out.push(node.head.text)
    for (const s of node.templateSpans) {
      out.push(s.literal.text)
      stringsIn(s.expression, vars, depth, out)
    }
  } else if (ts.isIdentifier(node)) {
    for (const init of vars.get(node.text) ?? [])
      stringsIn(init, vars, depth + 1, out)
  } else if (
    ts.isPropertyAccessExpression(node) ||
    ts.isElementAccessExpression(node)
  ) {
    stringsIn(node.expression, vars, depth, out)
  } else if (ts.isObjectLiteralExpression(node)) {
    for (const p of node.properties) {
      if (ts.isPropertyAssignment(p)) {
        if (ts.isStringLiteral(p.name)) out.push(p.name.text)
        stringsIn(p.initializer, vars, depth, out)
      }
    }
  } else if (ts.isConditionalExpression(node)) {
    stringsIn(node.whenTrue, vars, depth, out)
    stringsIn(node.whenFalse, vars, depth, out)
  } else if (ts.isBinaryExpression(node)) {
    stringsIn(node.left, vars, depth, out)
    stringsIn(node.right, vars, depth, out)
  } else if (ts.isCallExpression(node)) {
    for (const a of node.arguments) stringsIn(a, vars, depth, out)
  } else if (ts.isArrayLiteralExpression(node)) {
    for (const e of node.elements) stringsIn(e, vars, depth, out)
  } else if (
    ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isNonNullExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isJsxExpression(node)
  )
    stringsIn(node.expression, vars, depth, out)
  return out
}

const tagRoot = (tag) => {
  let t = tag
  while (ts.isPropertyAccessExpression(t)) t = t.expression
  return ts.isIdentifier(t) ? t.text : t.getText()
}
const isIntrinsic = (tag) => ts.isIdentifier(tag) && /^[a-z]/.test(tag.text)
const attrsOf = (el) =>
  (ts.isJsxElement(el) ? el.openingElement : el).attributes.properties
const tagOf = (el) => (ts.isJsxElement(el) ? el.openingElement : el).tagName

/** 글로 준 속성 값만(`variant="page"` · `variant={"page"}`) */
function literalAttrs(el) {
  const out = {}
  for (const a of attrsOf(el)) {
    if (!ts.isJsxAttribute(a) || !a.initializer) continue
    let v = a.initializer
    if (ts.isJsxExpression(v)) v = v.expression
    if (v && (ts.isStringLiteral(v) || ts.isNoSubstitutionTemplateLiteral(v)))
      out[a.name.getText()] = v.text
  }
  return out
}
const kuiSurface = (name, el, KUI_SURF) =>
  isSurfacePart(name, KUI_SURF, literalAttrs(el))

/** class를 받는 속성 — 린트 CLASS_ATTR과 같음(className · classNames · 앱 컴포넌트의 *ClassName — 결함 F8) */
const CLASS_ATTR = /^(?:className|classNames|[a-z][A-Za-z0-9]*ClassName)$/
function classesOfElement(el, vars) {
  const out = []
  for (const a of attrsOf(el)) {
    if (!ts.isJsxAttribute(a) || !a.initializer) continue
    const n = a.name.getText()
    if (!CLASS_ATTR.test(n)) continue
    for (const s of stringsIn(a.initializer, vars)) out.push(...tokensOf(s))
  }
  return out
}

/** 반환 식의 바깥쪽 JSX 요소들(조각은 첫 단 자식) */
function rootElements(expr, out = []) {
  if (!expr) return out
  if (ts.isParenthesizedExpression(expr))
    return rootElements(expr.expression, out)
  if (ts.isConditionalExpression(expr)) {
    rootElements(expr.whenTrue, out)
    return rootElements(expr.whenFalse, out)
  }
  if (ts.isBinaryExpression(expr)) return rootElements(expr.right, out)
  // items.map((x) => <Card />) — 전달한 함수가 돌려주는 바깥 요소
  if (ts.isCallExpression(expr)) {
    for (const a of expr.arguments)
      if (ts.isArrowFunction(a) || ts.isFunctionExpression(a))
        out.push(...returnsOf(a))
    return out
  }
  if (ts.isJsxElement(expr) || ts.isJsxSelfClosingElement(expr)) out.push(expr)
  else if (ts.isJsxFragment(expr))
    for (const c of expr.children) {
      if (ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c)) out.push(c)
      else if (ts.isJsxExpression(c)) rootElements(c.expression, out)
    }
  return out
}
function returnsOf(fn) {
  const out = []
  if (!fn.body) return out
  if (!ts.isBlock(fn.body)) return rootElements(fn.body)
  const visit = (n) => {
    if (n !== fn.body && (ts.isFunctionLike(n) || ts.isClassLike(n))) return
    if (ts.isReturnStatement(n)) rootElements(n.expression, out)
    ts.forEachChild(n, visit)
  }
  visit(fn.body)
  return out
}
const hasJsx = (n) => {
  let found = false
  const v = (x) => {
    if (found) return
    if (
      ts.isJsxElement(x) ||
      ts.isJsxSelfClosingElement(x) ||
      ts.isJsxFragment(x)
    )
      found = true
    else ts.forEachChild(x, v)
  }
  v(n)
  return found
}

/** 1단계 — 파일 하나의 구조(import · 컴포넌트 정의 · 상수) */
function parseFile(rel, text) {
  const kind =
    rel.endsWith(".tsx") || rel.endsWith(".jsx")
      ? ts.ScriptKind.TSX
      : ts.ScriptKind.TS
  const sf = ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, kind)
  const imports = new Map() // 지역 이름 → { spec, imported, typeOnly }
  const importDecls = [] // { spec, names, typeOnly, line }
  const vars = new Map() // 이름 → [초기 식]
  const components = [] // { name, node, line, exported, isDefault }
  const visit = (n) => {
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) {
      const spec = n.moduleSpecifier.text
      const c = n.importClause
      const names = []
      const typeOnly = Boolean(c?.isTypeOnly)
      if (c?.name) {
        imports.set(c.name.text, { spec, imported: "default", typeOnly })
        names.push({ name: "default", typeOnly })
      }
      if (c?.namedBindings) {
        if (ts.isNamespaceImport(c.namedBindings)) {
          imports.set(c.namedBindings.name.text, {
            spec,
            imported: "*",
            typeOnly,
          })
          names.push({ name: "*", typeOnly })
        } else
          for (const e of c.namedBindings.elements) {
            const imported = (e.propertyName ?? e.name).text
            imports.set(e.name.text, {
              spec,
              imported,
              typeOnly: typeOnly || e.isTypeOnly,
            })
            names.push({ name: imported, typeOnly: typeOnly || e.isTypeOnly })
          }
      }
      importDecls.push({
        spec,
        names,
        typeOnly,
        line: lineOf(sf, n.getStart(sf)),
        reexport: false,
      })
    } else if (
      ts.isExportDeclaration(n) &&
      n.moduleSpecifier &&
      ts.isStringLiteral(n.moduleSpecifier)
    ) {
      const names =
        n.exportClause && ts.isNamedExports(n.exportClause)
          ? n.exportClause.elements.map((e) => ({
              name: (e.propertyName ?? e.name).text,
              typeOnly: n.isTypeOnly || e.isTypeOnly,
            }))
          : [{ name: "*", typeOnly: n.isTypeOnly }]
      importDecls.push({
        spec: n.moduleSpecifier.text,
        names,
        typeOnly: n.isTypeOnly,
        line: lineOf(sf, n.getStart(sf)),
        reexport: true,
      })
    }
    if (
      ts.isVariableDeclaration(n) &&
      ts.isIdentifier(n.name) &&
      n.initializer
    ) {
      if (!vars.has(n.name.text)) vars.set(n.name.text, [])
      vars.get(n.name.text).push(n.initializer)
      let init = n.initializer
      while (
        ts.isCallExpression(init) &&
        init.arguments.length &&
        /^(memo|forwardRef|React\.memo|React\.forwardRef)$/.test(
          init.expression.getText()
        )
      )
        init = init.arguments[0]
      if (
        /^[A-Z]/.test(n.name.text) &&
        (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) &&
        hasJsx(init)
      ) {
        const stmt = n.parent?.parent
        const exported = Boolean(
          stmt &&
          ts.isVariableStatement(stmt) &&
          stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
        )
        components.push({
          name: n.name.text,
          fn: init,
          line: lineOf(sf, n.getStart(sf)),
          exported,
          isDefault: false,
        })
      }
    }
    if (
      ts.isFunctionDeclaration(n) &&
      n.name &&
      /^[A-Z]/.test(n.name.text) &&
      n.body &&
      hasJsx(n.body)
    ) {
      const mods = n.modifiers ?? []
      components.push({
        name: n.name.text,
        fn: n,
        line: lineOf(sf, n.getStart(sf)),
        exported: mods.some((m) => m.kind === ts.SyntaxKind.ExportKeyword),
        isDefault: mods.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword),
      })
    }
    ts.forEachChild(n, visit)
  }
  visit(sf)
  return { rel, text, sf, imports, importDecls, vars, components }
}

const EXT = [
  ".tsx",
  ".ts",
  ".jsx",
  ".js",
  "/index.tsx",
  "/index.ts",
  "/page.tsx",
]
function resolveImport(fromRel, spec, files) {
  let base
  if (spec.startsWith("@/") || spec.startsWith("~/")) base = spec.slice(2)
  else if (spec.startsWith("."))
    base = path.posix.normalize(
      path.posix.join(path.posix.dirname(fromRel), spec)
    )
  else return null
  if (files[base] !== undefined) return base
  for (const e of EXT.slice(0, 6))
    if (files[base + e] !== undefined) return base + e
  return null
}

// ── 지표 정의(문서에도 그대로 쓴다) ──
export const METRICS = {
  handSurface:
    "직접 만든 서피스 — 네이티브 HTML 요소(소문자 태그) · 디자인 시스템 밖 패키지 요소(next/link Link 등) · HeroUI · 앱 컴포넌트(className을 제 요소로 전달 — 결함 F8) — 결국 네이티브 요소를 그리는 받는 쪽의 className · *ClassName(cn() 인자 · 조건 양쪽 · 같은 파일 상수 포함)에 rounded*(none 뺌) + 테두리 너비(border · border-x/t/… · border-2) 또는 그림자(shadow · shadow-sm…) + 안쪽 여백(p · px · py · pt…-*)이 함께 있는 요소 수. 버튼 · 입력(button · select · input · textarea)은 빼고 「직접 만든 컨트롤」로 따로 센다. 「필」= radius가 rounded-full뿐인 것(직접 만든 칩). 테두리 · 그림자 없이 rounded(rounded-full뿐은 아님) + 패널 바탕(bg-surface · bg-surface-secondary · bg-surface-tertiary · bg-panel · bg-(--panel…) · bg-(--surface…)) + 여백인 「직접 만든 패널」도 센다(카드 종류 · 누락 기능 F13). 참고 줄: 같은 조합이 kui 컴포넌트에 붙은 수(덧칠한 서피스 — 앱 컴포넌트 · HeroUI는 결함 F8 고침부터 직접 만든 서피스로 셈), 테두리 · 그림자 없이 rounded + 그 밖의 배경색(역할 · 팔레트 · 임의 값) + 여백인 「채움 서피스」 수",
  heroImports:
    "직접 HeroUI import — `@heroui/*`를 가져오는 import · re-export 문 수(타입만 가져오는 문은 따로), 가져온 이름별 수, HeroUI 출처 JSX 요소 사용 수",
  handParts:
    "직접 만든 컴포넌트 비율 — 앱이 정의한 React 컴포넌트(대문자 이름의 function · 화살표 · memo/forwardRef 감싼 것 가운데 몸에 JSX가 있는 것) 가운데 kui에 대응 컴포넌트가 있는 것 ÷ kui 컴포넌트 JSX 사용 수. 대응 판정: ① 이름 끝말이 종류 패턴(카드 Card·Tile / 서피스 Panel·Surface·Box / 칩 Chip·Badge·Tag·Pill / 통계 타일 Stat·Metric·Kpi / 안내 Alert·Notice·Banner·Callout·Empty·Hint·Note·Message) 또는 ② 반환하는 바깥 요소가 직접 만든 서피스이거나 HeroUI Card · Alert · Surface · Chip · Badge · Tag · EmptyState. 단 바깥 요소가 모두 kui 컴포넌트이면 「kui 감싸기」로 빼고 따로 센다. 참고 줄: 그 컴포넌트들의 JSX 사용 수 ÷ kui 사용 수(사용 가중). JSX 요소는 출처별로 센다(react-scanner 형식 — kui · HeroUI · 앱(상대 · @/ import 또는 같은 파일 정의) · 네이티브 HTML · 다른 패키지 · 모름(동적 태그))",
  offTheme:
    "테마 밖 색 — ① Tailwind 기본 팔레트 class(bg/text/border/ring/fill/stroke/from/via/to…-{팔레트}-{50~950} · -white · -black, /투명도 포함) ② 임의 값 색 class(`text-[#…]` · `bg-[rgb(…)]` 등 괄호 안에 hex · rgb · hsl · oklch · lab) ③ 인라인 style 객체의 색 속성에 하드코딩 색 값(hex · rgb() · oklch() · 이름 색) ④ SVG 색 속성(fill · stroke · stopColor…)의 하드코딩 색 ⑤ CSS 파일 선언 값의 하드코딩 hex · rgb · hsl · oklch · lab — 단 색 역할 이름(계약 x-kui-tokens.roles) · --kui-* · --color-{역할} 사용자 정의 속성에 값을 넣는 줄은 「테마 정의」로 따로 센다. 역할 이름 class(bg-surface · text-muted · bg-accent/10)와 var(--…)는 세지 않는다. class는 className만이 아니라 파일의 모든 글 조각에서 찾는다(변형 표 · 상수 포함)",
  nestedSurface:
    "중첩 서피스(정적 근사) — 서피스 요소가 같은 파일 JSX 안에서 다른 서피스 요소의 자손(자식 · 속성으로 전달한 JSX 포함)인 수. 서피스 = kui 서피스 컴포넌트(계약 이름이 Panel·Card·Alert·Banner·EmptyState·ErrorState·ErrorSummary·StatTiles·LinkTiles·EditableSection으로 끝남) — 단 CSS로 서피스가 아님을 확인한 AsidePanel(세로 스택 영역) · ErrorState variant=page · EmptyState variant=line은 뺌 — · HeroUI Card · Alert · Surface · className 서피스 조합(카드 형태 — 필 · 버튼 · 입력 뺌)이 붙은 모든 요소 · 앱 컴포넌트 가운데 3의 카드 · 서피스 · 안내 · 통계 타일 종류이거나 바깥 요소가 서피스인 것(import를 따라 정의 파일을 찾음). 「앱 컴포넌트 경계」= 그 가운데 안쪽이나 바깥이 앱 컴포넌트인 것. 짝(바깥 > 안쪽)별 수를 함께 낸다. 겹침 허용 짝(components/lint/assembly-fields.ts NESTING_ALLOWED_PAIRS — 렌더 검사 checkRender와 같은 목록 하나 · 지금 0)에 든 kui 짝은 count에서 빼고 allowed로 따로 센다(판 안 빈 화면은 짝이 아니라 EmptyState variant=line — 서피스 아님). 컴포넌트 안에서 그리는 서피스를 다시 감싸는 경우(kui Panel을 그리는 앱 컴포넌트 ← 다른 파일 Card)는 정의 파일 한 단만 본다 — 렌더한 DOM의 [data-slot] 중첩은 D10 ② DOM 도우미 몫",
  mixedRadius:
    "섞인 radius — 파일의 모든 글 조각에서 rounded* 코드 예를 모아 값(방향 · 변형 접두 뗌 · none 뺌)의 종류를 센다. 파일마다, 화면마다. 화면 = app 아래 page 파일 하나(라우트) + 그 page에서 import를 따라간 앱 파일 전부. 위쪽 layout · template(껍데기)은 넣지 않고 「껍데기 더하면」 줄로 따로 낸다(껍데기가 모든 변형을 import하면 화면 사이 차이가 사라지므로). 「섞인 화면」= 종류 둘 이상. 참고 줄: rounded-full(필 · 원)을 뺀 종류",
  kuiOverride:
    "kui 컴포넌트 덧칠 — kui 출처 JSX 요소에 넘긴 className · classNames · style 속성 수(eslint-plugin-react forbid-component-props의 기본 금지 패턴)",
  suppressions:
    "억제 주석 — 주석 안의 eslint-disable(…-line · -next-line 포함) · @ts-ignore · @ts-expect-error · @ts-nocheck · stylelint-disable 수(글 조각 안의 같은 글자는 세지 않음)",
  arbitraryWidth:
    "임의 너비 값 — w · min-w · max-w · size-[…] class 수(모든 글 조각에서). 괄호 안이 var(…) · --로 시작하면 「토큰」으로 따로",
}

/** 파일 세트 → 지표. files: { 상대경로: 글 } · contract: readContract 결과 */
export function measureFiles(files, contract) {
  const { roles, surfaces: KUI_SURF, shadows = KUI_SHADOWS } = contract
  const ev = Object.fromEntries(
    [
      ...Object.keys(METRICS),
      "handSurfaceOnComponents",
      "handSurfaceFill",
      "handControls",
    ].map((k) => [k, []])
  )
  const add = (metric, rel, text, line, note) =>
    ev[metric].push({ file: rel, line, text: snippet(text, line), note })
  const m = {
    handSurface: {
      count: 0,
      card: 0,
      pill: 0,
      onComponents: 0,
      fill: 0,
      controls: 0,
    },
    heroImports: { statements: 0, typeOnlyStatements: 0, names: {}, jsx: 0 },
    jsxBySource: {
      kui: 0,
      heroui: 0,
      app: 0,
      html: 0,
      other: 0,
      unknown: 0,
      byName: { kui: {}, heroui: {}, app: {}, other: {} },
    },
    handParts: {
      appComponents: 0,
      count: 0,
      byCategory: {},
      kuiWrappers: 0,
      kuiUses: 0,
      ratio: null,
      usages: 0,
      usageRatio: null,
      list: [],
    },
    offTheme: {
      count: 0,
      palette: 0,
      arbitrary: 0,
      inlineStyle: 0,
      svgAttr: 0,
      css: 0,
      cssThemeDefs: 0,
    },
    nestedSurface: {
      count: 0,
      sameFile: 0,
      acrossAppComponent: 0,
      pairs: {},
      allowed: 0,
      allowedPairs: {},
    },
    mixedRadius: {
      files: 0,
      filesMixed: 0,
      routes: 0,
      routesMixed: 0,
      routesMixedNoFull: 0,
      routesMixedWithShell: 0,
      kinds: {},
      perRoute: [],
    },
    kuiOverride: { count: 0, className: 0, classNames: 0, style: 0 },
    suppressions: { count: 0, byKind: {} },
    arbitraryWidth: { count: 0, tokenBacked: 0 },
  }
  const parsed = {}
  const cssFiles = []
  for (const [rel, text] of Object.entries(files)) {
    if (rel.endsWith(".css")) cssFiles.push([rel, text])
    else parsed[rel] = parseFile(rel, text)
  }

  // 앱 컴포넌트 정의 판정(1차) — 이름 · 바깥 요소
  const defs = new Map() // "파일#이름" → { category, surface }
  const classify = (p, c) => {
    const roots = returnsOf(c.fn)
    const srcOf = (el) => {
      const root = tagRoot(tagOf(el))
      if (isIntrinsic(tagOf(el))) return "html"
      const imp = p.imports.get(root)
      return imp
        ? sourceKind(imp.spec)
        : p.components.some((x) => x.name === root)
          ? "app"
          : "unknown"
    }
    const kuiWrapper =
      roots.length > 0 && roots.every((el) => srcOf(el) === "kui")
    let category = null
    for (const [name, re] of PART_CATEGORIES)
      if (re.test(c.name)) category = category ?? name
    let markup = null
    for (const el of roots) {
      const src = srcOf(el)
      const tag = tagOf(el)
      if (
        src === "heroui" &&
        ts.isIdentifier(tag) &&
        HEROUI_COUNTERPART.has(p.imports.get(tag.text)?.imported ?? tag.text)
      )
        markup = `HeroUI ${tag.text}`
      else if (
        ["카드", "필", "패널"].includes(
          surfaceOf(classesOfElement(el, p.vars), roles, shadows)?.kind
        )
      )
        markup = markup ?? "직접 만든 서피스"
    }
    const surfaceRoot = roots.some((el) => {
      const tag = tagOf(el)
      const src = srcOf(el)
      if (
        src === "kui" &&
        ts.isIdentifier(tag) &&
        kuiSurface(p.imports.get(tag.text)?.imported ?? tag.text, el, KUI_SURF)
      )
        return true
      if (
        src === "heroui" &&
        ts.isIdentifier(tag) &&
        HEROUI_SURFACE.has(p.imports.get(tag.text)?.imported ?? tag.text)
      )
        return true
      const s = surfaceOf(classesOfElement(el, p.vars), roles, shadows)
      return (
        (s?.kind === "카드" || s?.kind === "패널") &&
        !(src === "html" && CONTROL_TAGS.has(tag.getText()))
      )
    })
    return {
      category,
      markup,
      kuiWrapper,
      surfaceRoot,
      counted: !kuiWrapper && Boolean(category || markup),
    }
  }
  for (const p of Object.values(parsed))
    for (const c of p.components)
      defs.set(`${p.rel}#${c.name}`, { ...classify(p, c), c, p })

  const appDefOf = (p, root) => {
    if (p.components.some((x) => x.name === root))
      return defs.get(`${p.rel}#${root}`)
    const imp = p.imports.get(root)
    if (!imp || sourceKind(imp.spec) !== "app") return null
    const target = resolveImport(p.rel, imp.spec, files)
    if (!target || !parsed[target]) return null
    const t = parsed[target]
    const c =
      imp.imported === "default"
        ? t.components.find((x) => x.isDefault)
        : t.components.find((x) => x.name === imp.imported)
    return c ? defs.get(`${target}#${c.name}`) : null
  }
  const appUses = new Map() // 정의 키 → 사용 수

  // 2차 — 파일마다 JSX · 글 조각 · 주석
  const fileRadii = {} // rel → Map(값 → 첫 줄)
  for (const p of Object.values(parsed)) {
    const { sf, text, rel } = p
    // import 문
    for (const d of p.importDecls) {
      if (!d.spec.startsWith("@heroui/")) continue
      if (d.typeOnly || d.names.every((n) => n.typeOnly))
        m.heroImports.typeOnlyStatements++
      else m.heroImports.statements++
      for (const n of d.names) {
        const key = `${d.spec}:${n.name}${n.typeOnly ? "(type)" : ""}`
        m.heroImports.names[key] = (m.heroImports.names[key] ?? 0) + 1
      }
      add(
        "heroImports",
        rel,
        text,
        d.line,
        `${d.reexport ? "re-export " : ""}${d.names.map((n) => n.name).join(", ")}`
      )
    }
    // JSX 제거
    const walk = (n, outer, appOuter) => {
      if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) {
        const tag = tagOf(n)
        const root = tagRoot(tag)
        const line = lineOf(sf, n.getStart(sf))
        let src
        let imported = root
        if (isIntrinsic(tag)) src = "html"
        else if (p.imports.has(root)) {
          src = sourceKind(p.imports.get(root).spec)
          imported = p.imports.get(root).imported
        } else if (p.components.some((x) => x.name === root)) src = "app"
        else src = "unknown"
        m.jsxBySource[src]++
        const shown = ts.isIdentifier(tag)
          ? imported
          : `${imported}${tag.getText().slice(root.length)}`
        if (m.jsxBySource.byName[src])
          m.jsxBySource.byName[src][shown] =
            (m.jsxBySource.byName[src][shown] ?? 0) + 1
        if (src === "heroui") m.heroImports.jsx++
        const classes = classesOfElement(n, p.vars)
        const surf = surfaceOf(classes, roles, shadows)
        const control = src === "html" && CONTROL_TAGS.has(tag.getText())
        if (surf && surf.kind !== "채움" && control) {
          m.handSurface.controls++
          add(
            "handControls",
            rel,
            text,
            line,
            `<${tag.getText()}> ${surf.kind}`
          )
        } else if (surf && surf.kind !== "채움") {
          // 린트 reachesElement와 같은 받는 쪽 — kui 컴포넌트 말고 모두(앱 컴포넌트 · HeroUI에 전달한 class도 네이티브 요소에 닿음 · 결함 F8). kui 컴포넌트는 1′ 덧칠
          if (src !== "kui") {
            m.handSurface.count++
            if (surf.kind === "필") m.handSurface.pill++
            else m.handSurface.card++
            add(
              "handSurface",
              rel,
              text,
              line,
              `<${tag.getText()}>${src === "other" || src === "heroui" ? `(${p.imports.get(root)?.spec})` : src === "app" || src === "unknown" ? "(앱 컴포넌트)" : ""} ${surf.kind} · ${classes.filter((c) => /rounded|border|shadow|^p[xytrblse]?-/.test(utilityOf(c))).join(" ")}`
            )
          } else {
            m.handSurface.onComponents++
            add(
              "handSurfaceOnComponents",
              rel,
              text,
              line,
              `(덧칠 — ${src}) <${tag.getText()}> ${surf.kind}`
            )
          }
        } else if (surf?.kind === "채움" && src !== "kui") {
          m.handSurface.fill++
          add("handSurfaceFill", rel, text, line, `<${tag.getText()}> 채움`)
        }
        // kui 덧칠
        if (src === "kui")
          for (const a of attrsOf(n)) {
            if (!ts.isJsxAttribute(a)) continue
            const an = a.name.getText()
            if (an === "className" || an === "classNames" || an === "style") {
              m.kuiOverride[an]++
              m.kuiOverride.count++
              add(
                "kuiOverride",
                rel,
                text,
                lineOf(sf, a.getStart(sf)),
                `<${tag.getText()} ${an}>`
              )
            }
          }
        // 인라인 style · SVG 색
        for (const a of attrsOf(n)) {
          if (!ts.isJsxAttribute(a) || !a.initializer) continue
          const an = a.name.getText()
          if (
            an === "style" &&
            ts.isJsxExpression(a.initializer) &&
            a.initializer.expression
          ) {
            let e = a.initializer.expression
            while (
              ts.isParenthesizedExpression(e) ||
              ts.isAsExpression(e) ||
              ts.isSatisfiesExpression(e)
            )
              e = e.expression
            if (ts.isObjectLiteralExpression(e))
              for (const pr of e.properties) {
                if (!ts.isPropertyAssignment(pr)) continue
                const key = pr.name.getText().replace(/^["']|["']$/g, "")
                if (!STYLE_COLOR_PROPS.test(key)) continue
                const vals = stringsIn(pr.initializer, p.vars)
                if (
                  vals.some(
                    (v) =>
                      RAW_COLOR_IN.test(v) ||
                      v.split(/\s+/).some((w) => NAMED_COLORS.test(w))
                  )
                ) {
                  m.offTheme.inlineStyle++
                  m.offTheme.count++
                  add(
                    "offTheme",
                    rel,
                    text,
                    lineOf(sf, pr.getStart(sf)),
                    `style.${key}`
                  )
                }
              }
          } else if (SVG_COLOR_ATTRS.has(an) && src === "html") {
            const vals = stringsIn(a.initializer, p.vars)
            if (
              vals.some(
                (v) => RAW_COLOR_IN.test(v) || NAMED_COLORS.test(v.trim())
              )
            ) {
              m.offTheme.svgAttr++
              m.offTheme.count++
              add(
                "offTheme",
                rel,
                text,
                lineOf(sf, a.getStart(sf)),
                `svg ${an}`
              )
            }
          }
        }
        // 서피스 판정 · 중첩
        let isSurface = false
        let viaApp = false
        const appDef =
          src === "app" && ts.isIdentifier(tag) ? appDefOf(p, root) : null
        if (appDef) {
          const k = `${appDef.p.rel}#${appDef.c.name}`
          appUses.set(k, (appUses.get(k) ?? 0) + 1)
        }
        if (
          src === "kui" &&
          ts.isIdentifier(tag) &&
          kuiSurface(imported, n, KUI_SURF)
        )
          isSurface = true
        else if (
          src === "heroui" &&
          ts.isIdentifier(tag) &&
          HEROUI_SURFACE.has(imported)
        )
          isSurface = true
        else if ((surf?.kind === "카드" || surf?.kind === "패널") && !control)
          isSurface = true
        else if (
          appDef &&
          (appDef.surfaceRoot ||
            ["카드", "서피스", "안내", "통계 타일"].includes(appDef.category))
        ) {
          isSurface = true
          viaApp = true
        }
        const label =
          isIntrinsic(tag) || src === "other"
            ? `손(${tag.getText()})`
            : `${src === "app" ? "앱 " : src === "heroui" ? "HeroUI " : ""}${imported}`
        if (isSurface && outer && ALLOWED_PAIRS.has(`${outer} > ${label}`)) {
          const pair = `${outer} > ${label}`
          m.nestedSurface.allowedPairs[pair] =
            (m.nestedSurface.allowedPairs[pair] ?? 0) + 1
          m.nestedSurface.allowed++
        } else if (isSurface && outer) {
          const pair = `${outer} > ${label}`
          m.nestedSurface.pairs[pair] = (m.nestedSurface.pairs[pair] ?? 0) + 1
          m.nestedSurface.count++
          if (viaApp || appOuter) m.nestedSurface.acrossAppComponent++
          else m.nestedSurface.sameFile++
          add(
            "nestedSurface",
            rel,
            text,
            line,
            `${pair}${viaApp || appOuter ? " (앱 컴포넌트 경계)" : ""}`
          )
        }
        // 창 · 드로어는 서피스 수에 넣지 않고 바깥으로만(assembly.ts OVERLAY_SURFACES — 렌더 검사와 같음)
        const overlay =
          src === "kui" &&
          ts.isIdentifier(tag) &&
          OVERLAY_SURFACES.includes(imported)
        const nextOuter = isSurface || overlay ? label : outer
        const nextApp = appOuter || (isSurface && viaApp)
        ts.forEachChild(n, (c) => walk(c, nextOuter, nextApp))
        return
      }
      ts.forEachChild(n, (c) => walk(c, outer, appOuter))
    }
    walk(sf, null, false)

    // 글 조각 — 색 · 임의 너비 · radius
    const radii = new Map()
    const strings = (n) => {
      if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) return
      const pieces = []
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n))
        pieces.push(n.text)
      else if (
        ts.isTemplateHead(n) ||
        ts.isTemplateMiddle(n) ||
        ts.isTemplateTail(n)
      )
        pieces.push(n.text)
      if (pieces.length) {
        const line = lineOf(sf, n.getStart(sf))
        for (const tok of tokensOf(pieces.join(" "))) {
          const c = offThemeClass(tok)
          if (c) {
            m.offTheme.count++
            if (c === "팔레트") m.offTheme.palette++
            else m.offTheme.arbitrary++
            add("offTheme", rel, text, line, `${c} ${tok}`)
          }
          const w = arbitraryWidthOf(tok)
          if (w === "하드코딩 값") {
            m.arbitraryWidth.count++
            add("arbitraryWidth", rel, text, line, tok)
          } else if (w === "토큰") m.arbitraryWidth.tokenBacked++
          const r = radiusOf(utilityOf(tok))
          if (r && r !== "none" && !radii.has(r)) radii.set(r, line)
        }
      }
      ts.forEachChild(n, strings)
    }
    strings(sf)
    fileRadii[rel] = radii

    // 주석
    const seen = new Set()
    // 주석 = 모든 노드 · 토큰의 앞(leading)과 뒤(trailing) trivia. TS는 앞 토큰과 같은 줄의 주석을 뒤 trivia로 둔다({/* … */} 형식).
    // JSX 글(<p>// 글</p>)을 주석으로 읽지 않게 — JSX 글 안에서 시작하는 범위는 버린다
    const jsxText = []
    const collectText = (n) => {
      if (ts.isJsxText(n)) jsxText.push([n.pos, n.end])
      ts.forEachChild(n, collectText)
    }
    collectText(sf)
    const inText = (pos) => jsxText.some(([a, b]) => pos >= a && pos < b)
    const take = (ranges) => {
      for (const r of ranges ?? []) {
        if (seen.has(r.pos) || inText(r.pos)) continue
        seen.add(r.pos)
        countSuppression(text.slice(r.pos, r.end), lineOf(sf, r.pos))
      }
    }
    const comments = (n) => {
      if (ts.isJsxText(n)) return
      take(ts.getLeadingCommentRanges(text, n.pos))
      take(ts.getTrailingCommentRanges(text, n.end))
      for (const c of n.getChildren(sf)) comments(c)
    }
    const countSuppression = (body, line) => {
      for (const kind of body.match(
        /eslint-disable(?:-next-line|-line)?|@ts-ignore|@ts-expect-error|@ts-nocheck|stylelint-disable(?:-next-line|-line)?/g
      ) ?? []) {
        m.suppressions.count++
        m.suppressions.byKind[kind] = (m.suppressions.byKind[kind] ?? 0) + 1
        add("suppressions", rel, text, line, kind)
      }
    }
    comments(sf)
  }

  // CSS
  for (const [rel, raw] of cssFiles) {
    const lines = raw.split("\n")
    // 주석은 같은 길이 공백으로 지워 줄 번호를 지킨다
    for (const c of raw.matchAll(/\/\*[\s\S]*?\*\//g))
      for (const kind of c[0].match(
        /stylelint-disable(?:-next-line|-line)?|eslint-disable(?:-next-line|-line)?/g
      ) ?? []) {
        const line = raw.slice(0, c.index).split("\n").length
        m.suppressions.count++
        m.suppressions.byKind[kind] = (m.suppressions.byKind[kind] ?? 0) + 1
        ev.suppressions.push({
          file: rel,
          line,
          text: (lines[line - 1] ?? "").trim().slice(0, 160),
          note: kind,
        })
      }
    const css = raw.replace(/\/\*[\s\S]*?\*\//g, (s) =>
      s.replace(/[^\n]/g, " ")
    )
    // 선언은 줄이 아니라 글 전체에서 찾는다(`.y { color: red; }` 한 줄 형식도) — 이름: 값 형식이고 값에 { } ; 가 없는 것
    const lineAt = (idx) => css.slice(0, idx).split("\n").length
    for (const d of css.matchAll(
      /(^|[{;\s])(--[\w-]+|[a-z-]+)\s*:\s*([^;{}]+)/g
    )) {
      const [, , prop, value] = d
      if (!RAW_COLOR_IN.test(value)) continue
      const line = lineAt(d.index + d[1].length)
      const name = prop.replace(/^--(?:color-)?/, "")
      const count = (value.match(new RegExp(RAW_COLOR_IN.source, "g")) ?? [])
        .length
      if (
        prop.startsWith("--") &&
        (roles.has(name) || prop.startsWith("--kui-"))
      )
        m.offTheme.cssThemeDefs += count
      else {
        m.offTheme.css += count
        m.offTheme.count += count
        ev.offTheme.push({
          file: rel,
          line,
          text: (lines[line - 1] ?? "").trim().slice(0, 160),
          note: `css ${prop}`,
        })
      }
    }
    for (const a of css.matchAll(/@apply\s+([^;}]+)/g)) {
      const line = lineAt(a.index)
      for (const tok of tokensOf(a[1])) {
        const c = offThemeClass(tok)
        if (c) {
          m.offTheme.count++
          m.offTheme[c === "팔레트" ? "palette" : "arbitrary"]++
          ev.offTheme.push({
            file: rel,
            line,
            text: (lines[line - 1] ?? "").trim().slice(0, 160),
            note: `@apply ${tok}`,
          })
        }
      }
    }
  }

  // 직접 만든 컴포넌트
  for (const [k, d] of defs) {
    m.handParts.appComponents++
    if (d.kuiWrapper) m.handParts.kuiWrappers++
    if (!d.counted) continue
    const cat = d.category ?? `마크업(${d.markup})`
    m.handParts.count++
    m.handParts.byCategory[cat] = (m.handParts.byCategory[cat] ?? 0) + 1
    const uses = appUses.get(k) ?? 0
    m.handParts.usages += uses
    m.handParts.list.push({
      name: d.c.name,
      file: d.p.rel,
      line: d.c.line,
      category: cat,
      markup: d.markup,
      uses,
    })
    add(
      "handParts",
      d.p.rel,
      d.p.text,
      d.c.line,
      `${d.c.name} — ${cat}${d.markup && d.category ? ` · ${d.markup}` : ""} · 사용 ${uses}`
    )
  }
  m.handParts.kuiUses = m.jsxBySource.kui
  m.handParts.ratio = m.jsxBySource.kui
    ? round(m.handParts.count / m.jsxBySource.kui)
    : null
  m.handParts.usageRatio = m.jsxBySource.kui
    ? round(m.handParts.usages / m.jsxBySource.kui)
    : null

  // 섞인 radius — 파일 · 화면
  for (const radii of Object.values(fileRadii)) {
    if (!radii.size) continue
    m.mixedRadius.files++
    for (const r of radii.keys())
      m.mixedRadius.kinds[r] = (m.mixedRadius.kinds[r] ?? 0) + 1
    if (radii.size > 1) m.mixedRadius.filesMixed++
  }
  const pages = Object.keys(parsed).filter((r) =>
    /(^|\/)app\/(.*\/)?page\.(tsx|ts|jsx)$/.test(r)
  )
  const closure = (starts) => {
    const seen = new Set(starts)
    const queue = [...starts]
    while (queue.length) {
      const cur = queue.shift()
      for (const d of parsed[cur].importDecls) {
        const t = resolveImport(cur, d.spec, files)
        if (t && parsed[t] && !seen.has(t)) {
          seen.add(t)
          queue.push(t)
        }
      }
    }
    return seen
  }
  const kindsOf = (set) => {
    const where = new Map()
    for (const f of [...set].sort())
      for (const [r, line] of fileRadii[f] ?? [])
        if (!where.has(r)) where.set(r, `${f}:${line}`)
    return where
  }
  for (const page of pages.sort()) {
    // 화면 = page에서 import를 따라간 앱 파일. 위쪽 layout · template(껍데기)은 따로 — 껍데기가 변형 전부를 import하면(프리셋 셸)
    // 모든 화면이 같은 값 세트가 되어 화면 사이 차이가 사라진다(2026-12-03 user-web 첫 측정 23/23 · 화면마다 파일 43~64)
    const shell = []
    let dir = path.posix.dirname(page)
    while (/(^|\/)app(\/|$)/.test(dir)) {
      for (const f of ["layout.tsx", "template.tsx", "layout.jsx"])
        if (parsed[`${dir}/${f}`]) shell.push(`${dir}/${f}`)
      if (/(^|\/)app$/.test(dir)) break
      dir = path.posix.dirname(dir)
    }
    const seen = closure([page])
    const where = kindsOf(seen)
    const shellWhere = kindsOf(closure(shell))
    const route =
      "/" +
      page
        .replace(/^.*?(^|\/)app\//, "")
        .split("/")
        .slice(0, -1)
        .filter((s) => !/^\(.*\)$/.test(s) && !s.startsWith("@"))
        .join("/")
    const noFull = [...where.keys()].filter((r) => r !== "full")
    const withShell = new Set([...where.keys(), ...shellWhere.keys()])
    m.mixedRadius.routes++
    if (where.size > 1) m.mixedRadius.routesMixed++
    if (noFull.length > 1) m.mixedRadius.routesMixedNoFull++
    if (withShell.size > 1) m.mixedRadius.routesMixedWithShell++
    m.mixedRadius.perRoute.push({
      route,
      page,
      files: seen.size,
      kinds: [...where.keys()].sort(),
      where: Object.fromEntries(where),
      shellKinds: [...shellWhere.keys()].sort(),
    })
  }
  m.mixedRadius.perRoute.sort(
    (a, b) => b.kinds.length - a.kinds.length || a.route.localeCompare(b.route)
  )
  for (const r of m.mixedRadius.perRoute.filter((x) => x.kinds.length > 1))
    ev.mixedRadius.push({
      file: r.page,
      line: 1,
      text: r.route,
      note: `${r.kinds.length}종 ${r.kinds.join(" · ")} — ${Object.values(r.where).slice(0, 3).join(" · ")}`,
    })

  return { metrics: m, evidence: ev }
}
const round = (x) => Math.round(x * 1000) / 1000

/** 근거 n개 — 근거가 많은 파일부터 돌아가며 하나씩(한 파일에 몰리지 않게) */
export function topEvidence(list, n = 5) {
  const byFile = new Map()
  for (const e of list) {
    if (!byFile.has(e.file)) byFile.set(e.file, [])
    byFile.get(e.file).push(e)
  }
  const groups = [...byFile.values()].sort(
    (a, b) => b.length - a.length || a[0].file.localeCompare(b[0].file)
  )
  const out = []
  for (let i = 0; out.length < n && groups.some((g) => g[i]); i++)
    for (const g of groups) if (g[i] && out.length < n) out.push(g[i])
  return out
}

export function findContract(explicit) {
  const cands = [
    explicit,
    process.env.KUI_CONTRACT,
    path.resolve(import.meta.dirname, "../contract/openapi.yaml"),
    path.resolve(import.meta.dirname, "contract/openapi.yaml"),
  ].filter(Boolean)
  const hit = cands.find((c) => existsSync(c))
  if (!hit)
    throw new Error(
      `계약 파일을 찾지 못했다 — --contract로 준다(찾은 곳: ${cands.join(" · ")})`
    )
  return hit
}

export function measure(root, { only = [], contractPath } = {}) {
  const cp = findContract(contractPath)
  const contract = readContract(cp)
  const files = collectFiles(root, only)
  const counts = { tsx: 0, ts: 0, css: 0 }
  for (const f of Object.keys(files))
    counts[
      f.endsWith(".css")
        ? "css"
        : f.endsWith(".tsx") || f.endsWith(".jsx")
          ? "tsx"
          : "ts"
    ]++
  const r = measureFiles(files, contract)
  return {
    root: path.resolve(root),
    only,
    contract: cp,
    files: counts,
    kuiSurfaces: [...contract.surfaces].sort(),
    ...r,
  }
}

/** 표 한 행 — 지표마다 보이는 수 */
export function summaryRows(m) {
  const pct = (x) => (x == null ? "—" : x.toFixed(3))
  return [
    [
      "1 직접 만든 서피스(네이티브 요소)",
      `${m.handSurface.count} (카드 ${m.handSurface.card} · 필 ${m.handSurface.pill})`,
    ],
    [
      "1′ 덧칠한 서피스(kui 컴포넌트에 서피스 조합)",
      String(m.handSurface.onComponents),
    ],
    ["1″ 채움 서피스(참고)", String(m.handSurface.fill)],
    [
      "1‴ 손 컨트롤(참고 — 버튼 · 입력에 서피스 조합)",
      String(m.handSurface.controls),
    ],
    [
      "2 직접 HeroUI import 문",
      `${m.heroImports.statements} (타입만 ${m.heroImports.typeOnlyStatements}) · JSX ${m.heroImports.jsx}`,
    ],
    [
      "3 직접 만든 대응 컴포넌트 ÷ kui 사용",
      `${m.handParts.count} ÷ ${m.handParts.kuiUses} = ${pct(m.handParts.ratio)}`,
    ],
    [
      "3′ 사용 가중(그 컴포넌트 사용 ÷ kui 사용)",
      `${m.handParts.usages} ÷ ${m.handParts.kuiUses} = ${pct(m.handParts.usageRatio)}`,
    ],
    [
      "3″ JSX 출처 kui · HeroUI · 앱 · HTML · 다른 · 모름",
      `${m.jsxBySource.kui} · ${m.jsxBySource.heroui} · ${m.jsxBySource.app} · ${m.jsxBySource.html} · ${m.jsxBySource.other} · ${m.jsxBySource.unknown}`,
    ],
    [
      "4 테마 밖 색",
      `${m.offTheme.count} (팔레트 ${m.offTheme.palette} · 임의 ${m.offTheme.arbitrary} · style ${m.offTheme.inlineStyle} · svg ${m.offTheme.svgAttr} · css ${m.offTheme.css})`,
    ],
    ["4′ CSS 테마 정의 값(참고)", String(m.offTheme.cssThemeDefs)],
    [
      "5 중첩 서피스(정적)",
      `${m.nestedSurface.count} (같은 파일 ${m.nestedSurface.sameFile} · 앱 컴포넌트 경계 ${m.nestedSurface.acrossAppComponent} · 허용 짝 ${m.nestedSurface.allowed})`,
    ],
    [
      "6 섞인 radius — 화면",
      `${m.mixedRadius.routesMixed} / ${m.mixedRadius.routes} (full 빼면 ${m.mixedRadius.routesMixedNoFull} · 껍데기 더하면 ${m.mixedRadius.routesMixedWithShell})`,
    ],
    [
      "6′ 섞인 radius — 파일",
      `${m.mixedRadius.filesMixed} / ${m.mixedRadius.files}`,
    ],
    [
      "6″ radius 값 종류(파일 수)",
      Object.entries(m.mixedRadius.kinds)
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => `${k} ${v}`)
        .join(" · ") || "—",
    ],
    [
      "+ kui에 className · classNames · style",
      `${m.kuiOverride.count} (${m.kuiOverride.className} · ${m.kuiOverride.classNames} · ${m.kuiOverride.style})`,
    ],
    [
      "+ 억제 주석",
      `${m.suppressions.count}${
        Object.keys(m.suppressions.byKind).length
          ? ` (${Object.entries(m.suppressions.byKind)
              .map(([k, v]) => `${k} ${v}`)
              .join(" · ")})`
          : ""
      }`,
    ],
    [
      "+ 임의 너비 값",
      `${m.arbitraryWidth.count} (토큰 var ${m.arbitraryWidth.tokenBacked} 따로)`,
    ],
  ]
}

function main(argv) {
  const args = { only: [], json: false, n: 5 }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === "--json") args.json = true
    else if (a === "--only") args.only.push(argv[++i])
    else if (a === "--contract") args.contract = argv[++i]
    else if (a === "--evidence") args.n = Number(argv[++i])
    else if (!args.root) args.root = a
    else throw new Error(`모르는 인자 「${a}」`)
  }
  if (!args.root) {
    console.error(
      "사용법: node measure-assembly.mjs <앱 폴더> [--only <하위>]… [--contract <openapi.yaml>] [--json] [--evidence <n>]"
    )
    process.exit(2)
  }
  const r = measure(args.root, { only: args.only, contractPath: args.contract })
  if (args.json) {
    console.log(JSON.stringify(r, null, 2))
    return
  }
  console.log(
    `# 컴포지션 지표 — ${r.root}${r.only.length ? ` (${r.only.join(" · ")})` : ""}\n파일 tsx ${r.files.tsx} · ts ${r.files.ts} · css ${r.files.css}\n`
  )
  for (const [k, v] of summaryRows(r.metrics)) console.log(`${k}: ${v}`)
  for (const k of Object.keys(METRICS)) {
    const top = topEvidence(r.evidence[k], args.n)
    if (!top.length) continue
    console.log(`\n## ${k} (근거 ${r.evidence[k].length})`)
    for (const e of top) console.log(`- ${e.file}:${e.line} — ${e.note}`)
  }
}

if (import.meta.main) main(process.argv.slice(2))
