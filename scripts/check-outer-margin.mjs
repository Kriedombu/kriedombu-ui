// 컴포넌트 바깥 여백 검사(액션플랜 D10 ③ · 보고서 「에이전트 화면 컴포지션 안정화」 3단계 「컴포넌트 바깥 margin 0 정적 검사」)
//   규칙: 컴포넌트는 바깥 여백을 내지 않는다 — 형제 사이 간격은 배치 컴포넌트(Stack · Row · Columns …)의 gap 열거형이 쥔다
//   (Braid Layout 「컴포넌트는 주변 여백을 내지 않는다 … 요소 사이 간격은 전적으로 배치 컴포넌트가 쥔다」 · Every Layout Stack 「컨텍스트를 꾸민다」).
// 컴포넌트 루트: components/의 JSX 가운데 받은 속성(domProps( · rootDomProps( 호출 · 그 값을 담은 이름)을 펼친 요소의 className에 있는 kui-* 클래스.
//   루트 className을 받은 값으로 전달하는 컴포넌트(className={className …})는 그 컴포넌트를 쓰는 위치의 className 글도 루트로 센다(PanelFrame → kui-summary 등).
// 보는 것: 패키지 CSS(components/styles)의 margin · margin-*(scroll-margin 아님) 선언 가운데 선택자의 주어(마지막 덩어리)가 컴포넌트 루트 클래스인 것.
//   허용 ① 값이 0 · auto뿐(가운데 맞춤은 Every Layout Center의 margin-inline: auto — 사이가 아님)
//        ② 부모 컨텍스트 — 주어 앞이 자손 · 자식 결합자이고 앞 덩어리에 kui 클래스(부모 컴포넌트가 제 안의 슬롯 사이를 쥠 — `.kui-alert-content > .kui-alert-actions`)
//        ③ 번짐(bleed) — margin-inline · margin-block 한 값이 음수(양쪽 같은 만큼 — Braid Button bleed: 바탕을 둘레로 번지게 해 글을 옆 글과 맞춤)
//        ④ 억제 주석 `kui-allow outer-margin: 이유`(그 선언 줄이나 바로 윗줄 주석 · 이유 없으면 실패 — D10 ② 억제 주석 하나)
//   실패: 그 밖 — 루트 혼자 선 선택자의 0 아닌 margin · 형제 결합자(+ · ~) 뒤 루트의 margin(형제 사이를 컴포넌트가 정함) · 한쪽만 음수 · 이유 없는 억제
// 환경: OUTER_MARGIN_CSS(CSS 폴더 · 위반 주입 테스트용 — 기본 components/styles) · OUTER_MARGIN_TSX(컴포넌트 폴더 — 기본 components)
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import ts from "typescript"

import { declarations, read, walk } from "./lib/css-walk.mjs"
import { relPath } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")
const CSS_DIR = path.resolve(
  root,
  process.env.OUTER_MARGIN_CSS ?? "components/styles"
)
const TSX_DIR = path.resolve(root, process.env.OUTER_MARGIN_TSX ?? "components")
const rel = (p) => relPath(root, p)

// ── 컴포넌트 루트 클래스 ─────────────────────────────────────────
const PICK = /^(domProps|rootDomProps)$/
const KUI = /kui-[a-z0-9-]+/g
const roots = new Map() // 클래스 → 위치
const forwards = new Set() // 루트 className을 받은 값으로 전달하는 컴포넌트 이름
const tagged = [] // [컴포넌트 이름, 클래스들, 위치]
let rootElements = 0
for (const file of existsSync(TSX_DIR) ? walk(TSX_DIR, /\.tsx$/) : []) {
  const src = readFileSync(file, "utf8")
  const sf = ts.createSourceFile(
    file,
    src,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const unwrap = (e) =>
    e && (ts.isAsExpression(e) || ts.isParenthesizedExpression(e))
      ? unwrap(e.expression)
      : e
  const isPick = (e) =>
    (e = unwrap(e)) &&
    ts.isCallExpression(e) &&
    PICK.test(e.expression.getText())
  const caller = new Set()
  const names = (n) => {
    if (
      ts.isVariableDeclaration(n) &&
      ts.isIdentifier(n.name) &&
      isPick(n.initializer)
    )
      caller.add(n.name.text)
    ts.forEachChild(n, names)
  }
  names(sf)
  let fn = ""
  const visit = (n) => {
    const outer = fn
    if (ts.isFunctionDeclaration(n) && n.name) fn = n.name.text
    if (
      ts.isVariableDeclaration(n) &&
      ts.isIdentifier(n.name) &&
      n.initializer &&
      (ts.isArrowFunction(n.initializer) ||
        ts.isFunctionExpression(n.initializer))
    )
      fn = n.name.text
    if (ts.isJsxAttributes(n)) {
      const spread = n.properties.some(
        (p) =>
          ts.isJsxSpreadAttribute(p) &&
          (isPick(p.expression) ||
            (ts.isIdentifier(unwrap(p.expression)) &&
              caller.has(unwrap(p.expression).text)))
      )
      const cls = n.properties.find(
        (p) => ts.isJsxAttribute(p) && p.name.getText() === "className"
      )
      const tag = n.parent.tagName?.getText() ?? ""
      const line = sf.getLineAndCharacterOfPosition(n.getStart()).line + 1
      const where = `${rel(file)}:${line}`
      const text = cls ? cls.getText() : ""
      const ks = [...text.matchAll(KUI)].map((m) => m[0])
      if (spread) {
        rootElements++
        for (const k of ks) if (!roots.has(k)) roots.set(k, where)
        if (/\{\s*className\b/.test(text)) forwards.add(fn)
      } else if (ks.length && /^[A-Z]/.test(tag)) tagged.push([tag, ks, where])
    }
    ts.forEachChild(n, visit)
    fn = outer
  }
  visit(sf)
}
for (const [tag, ks, where] of tagged)
  if (forwards.has(tag))
    for (const k of ks) if (!roots.has(k)) roots.set(k, `${where} (${tag})`)

// ── 선택자 나누기(괄호 · 대괄호 안은 건드리지 않음) ──────────────────
function splitTop(s, sep) {
  const out = []
  let depth = 0
  let buf = ""
  for (const c of s) {
    if (c === "(" || c === "[") depth++
    else if (c === ")" || c === "]") depth = Math.max(0, depth - 1)
    if (!depth && sep(c)) {
      out.push(buf)
      buf = ""
      continue
    }
    buf += c
  }
  out.push(buf)
  return out
}
/** 선택자 → [덩어리, 앞 결합자][] */
function compounds(sel) {
  const out = []
  let depth = 0
  let buf = ""
  let comb = ""
  const s = sel.trim().replace(/\s*([>+~])\s*/g, "$1")
  for (const c of s) {
    if (c === "(" || c === "[") depth++
    else if (c === ")" || c === "]") depth = Math.max(0, depth - 1)
    if (!depth && /[\s>+~]/.test(c)) {
      if (buf) out.push([buf, comb])
      buf = ""
      comb = c === " " ? " " : c
      continue
    }
    buf += c
  }
  if (buf) out.push([buf, comb])
  return out
}
/** 덩어리에서 괄호 밖 kui 클래스 */
const classesOf = (compound) =>
  [...compound.replace(/\([^)]*\)/g, "").matchAll(/\.(kui-[a-z0-9-]+)/g)].map(
    (m) => m[1]
  )

const ZERO = /^(?:0|0px|auto)$/
const NEG = /^(?:-[\d.]|calc\(\s*-|calc\([^]*\*\s*-1\s*\)$)/
const ALLOW = /kui-allow\s+outer-margin\s*:\s*(.*?)\s*(?:\*\/|$)/

const cssFiles = existsSync(CSS_DIR) ? walk(CSS_DIR, /\.css$/) : []
const bad = []
const kept = { zero: 0, parent: 0, bleed: [], allow: [] }
let marginDecls = 0
for (const file of cssFiles) {
  const src = read(file)
  const lines = src.split("\n")
  for (const d of declarations(src, rel(file))) {
    if (
      !/^margin(?:-(?:top|right|bottom|left|inline|block|inline-start|inline-end|block-start|block-end))?$/.test(
        d.prop
      )
    )
      continue
    marginDecls++
    const values = splitTop(d.value.trim(), (c) => /\s/.test(c)).filter(Boolean)
    if (values.every((v) => ZERO.test(v))) {
      kept.zero++
      continue
    }
    // 중첩 선택자는 바깥부터 자손으로 잇는다(패키지 CSS에는 & 없음)
    const chain = d.rule.split(" » ").map((r) => splitTop(r, (c) => c === ","))
    let sels = [""]
    for (const level of chain)
      sels = sels.flatMap((a) => level.map((b) => `${a} ${b}`.trim()))
    for (const sel of sels) {
      const cs = compounds(sel)
      const [subject, comb] = cs.at(-1) ?? ["", ""]
      if (subject.includes("::")) continue // 가상 요소는 컴포넌트 상자가 아니다
      const own = classesOf(subject).filter((k) => roots.has(k))
      if (!own.length) continue
      const at = `${d.file}:${d.line} ${sel} { ${d.prop}: ${d.value} }`
      const note = [lines[d.line - 1], lines[d.line - 2] ?? ""].join("\n")
      const allow = note.match(ALLOW)
      if (allow) {
        if (allow[1]) kept.allow.push(`${at} — ${allow[1]}`)
        else bad.push(`${at} — 억제 주석에 이유가 없음`)
        continue
      }
      if (comb === "+" || comb === "~") {
        bad.push(
          `${at} — 형제 결합자(${comb}) 뒤 루트 .${own[0]}에 여백: 형제 사이는 배치 컴포넌트 gap이 쥔다`
        )
        continue
      }
      if (
        (comb === " " || comb === ">") &&
        cs.slice(0, -1).some(([c]) => classesOf(c).length)
      ) {
        kept.parent++
        continue
      }
      if (
        /^margin-(inline|block)$/.test(d.prop) &&
        values.length === 1 &&
        NEG.test(values[0])
      ) {
        kept.bleed.push(at)
        continue
      }
      bad.push(
        `${at} — 컴포넌트 루트 .${own[0]}(${roots.get(own[0])})의 바깥 여백: 0이거나 부모 컴포넌트 · 배치 컴포넌트 gap으로`
      )
    }
  }
}

if (!rootElements || !roots.size || !marginDecls) {
  console.error(
    `바깥 여백 검사 실패 — 잰 것이 없다(루트 요소 ${rootElements} · 루트 클래스 ${roots.size} · margin 선언 ${marginDecls} · ${rel(CSS_DIR)} · ${rel(TSX_DIR)})`
  )
  process.exit(1)
}
if (bad.length) {
  console.error(
    `바깥 여백 검사 실패 ${bad.length}건 — 컴포넌트는 바깥 여백을 내지 않는다(간격은 부모 · 배치 컴포넌트 gap 열거형)`
  )
  for (const b of bad) console.error(`- ${b}`)
  process.exit(1)
}
console.log(
  `바깥 여백 검사 통과 — 루트 요소 ${rootElements} · 루트 클래스 ${roots.size} · CSS ${cssFiles.length}파일 margin 선언 ${marginDecls}(0 · auto ${kept.zero} · 부모 컨텍스트 ${kept.parent} · 번짐 ${kept.bleed.length} · 억제 ${kept.allow.length})`
)
for (const b of kept.bleed) console.log(`  번짐 ${b}`)
for (const a of kept.allow) console.log(`  억제 ${a}`)
