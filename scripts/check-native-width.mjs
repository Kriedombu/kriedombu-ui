// 네이티브 입력 칸 너비 검사(2026-12-03 리눅스 기계 맞추기 9 · 10) — 너비를 정하지 않은 네이티브 <input> · <textarea> · <select>는 고유 너비가
//   글꼴 지표로 정해진다(text input: size(기본 20) × 평균 글자 너비 + (가장 넓은 글자 − 평균) — WebKit 25566 · Blink RenderTextControl).
//   두 글자 너비는 플랫폼 글꼴 레이어가 읽는 값이라(맥 CoreText ↔ 리눅스 FreeType — 어느 값이 갈리는지는 추정) 같은 Pretendard(글꼴 받음 끝)에서도
//   리눅스가 넓다(촘촘 맥 288 ↔ 리눅스 294 · regular · roomy에서는 320 화면을 20 넘침 — check:common · 맥 Docker 리눅스 크로미움).
//   맥 gate는 이 넘침을 보지 못한다 — 그래서 코드에서 막는다
// 보는 것: app/ · components/의 TSX에서 소문자 JSX input · textarea · select(type이 checkbox · radio · hidden · file · range · color ·
//   submit · button · image · reset이면 뺌). 너비를 묶는 것이 있어야 통과:
//   className(글자 · 템플릿 · cn(…) 안의 글자 · 같은 파일의 const 글자)에 w-* · max-w-* · min-w-0 · flex-1 · grow · basis-* · size-* · sr-only · kui-*
//   (kui- 클래스는 컴포넌트 CSS가 너비를 정한다) · style의 width · maxWidth · flex. 속성 펼침({...x})만 있고 className이 없으면 펼친 값을 못 보므로
//   그 이름의 같은 파일 const 객체에서 className을 찾는다 — 못 찾으면 실패(이유를 적음)
// 위반 주입: NATIVE_WIDTH_ROOTS(쉼표 — 기본 app,components)
import { readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"

import ts from "typescript"
import { relPath } from "../bin/platform.mjs"

const ROOTS = (process.env.NATIVE_WIDTH_ROOTS ?? "app,components")
  .split(",")
  .filter(Boolean)
const SKIP_TYPES = new Set([
  "checkbox",
  "radio",
  "hidden",
  "file",
  "range",
  "color",
  "submit",
  "button",
  "image",
  "reset",
])
const WIDTH_CLASS =
  /(^|[\s"'`])(w-|max-w-|min-w-0|flex-1|grow(\s|$)|basis-|size-|sr-only|kui-)/
const WIDTH_STYLE = /^(width|maxWidth|flex|flexBasis|inlineSize|maxInlineSize)$/

const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = path.join(d, f)
    if (f === "node_modules" || f.startsWith(".")) return []
    return statSync(p).isDirectory() ? walk(p) : f.endsWith(".tsx") ? [p] : []
  })

/** 식 안의 글자를 모두(글자 · 템플릿 조각 · 같은 파일 const 이름) */
function texts(node, consts) {
  const out = []
  const visit = (n) => {
    if (ts.isStringLiteralLike(n)) out.push(n.text)
    else if (ts.isTemplateExpression(n)) {
      out.push(n.head.text)
      for (const s of n.templateSpans) {
        visit(s.expression)
        out.push(s.literal.text)
      }
    } else if (ts.isIdentifier(n) && consts.has(n.text)) {
      const v = consts.get(n.text)
      if (v && !ts.isObjectLiteralExpression(v)) visit(v)
    } else ts.forEachChild(n, visit)
  }
  visit(node)
  return out.join(" ")
}

const bad = []
let seen = 0
for (const file of ROOTS.flatMap((r) => walk(r))) {
  const src = readFileSync(file, "utf8")
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true)
  /** 같은 파일의 const 이름 → 초기값 */
  const consts = new Map()
  const collect = (n) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer)
      consts.set(n.name.text, n.initializer)
    ts.forEachChild(n, collect)
  }
  collect(sf)
  const check = (n) => {
    const el = ts.isJsxSelfClosingElement(n)
      ? n
      : ts.isJsxElement(n)
        ? n.openingElement
        : null
    if (
      el &&
      ts.isIdentifier(el.tagName) &&
      /^(input|textarea|select)$/.test(el.tagName.text)
    ) {
      const attrs = el.attributes.properties
      const get = (name) =>
        attrs.find((a) => ts.isJsxAttribute(a) && a.name.getText(sf) === name)
          ?.initializer
      const type = get("type")
      const typeText = type && ts.isStringLiteral(type) ? type.text : ""
      if (!SKIP_TYPES.has(typeText)) {
        seen++
        let cls = ""
        let style = []
        const fromAttr = (init) =>
          init
            ? ts.isJsxExpression(init) && init.expression
              ? texts(init.expression, consts)
              : texts(init, consts)
            : ""
        cls = fromAttr(get("className"))
        const st = get("style")
        if (st && ts.isJsxExpression(st) && st.expression) {
          const o = ts.isObjectLiteralExpression(st.expression)
            ? st.expression
            : null
          if (o) style = o.properties.map((p) => p.name?.getText(sf) ?? "")
        }
        // 펼친 속성 — 같은 파일 const 객체의 className · style
        for (const a of attrs)
          if (ts.isJsxSpreadAttribute(a) && ts.isIdentifier(a.expression)) {
            const o = consts.get(a.expression.text)
            if (o && ts.isObjectLiteralExpression(o))
              for (const p of o.properties) {
                const k = p.name?.getText(sf)
                if (k === "className" && ts.isPropertyAssignment(p))
                  cls += ` ${texts(p.initializer, consts)}`
                if (
                  k === "style" &&
                  ts.isPropertyAssignment(p) &&
                  ts.isObjectLiteralExpression(p.initializer)
                )
                  style.push(
                    ...p.initializer.properties.map(
                      (q) => q.name?.getText(sf) ?? ""
                    )
                  )
              }
          }
        if (!WIDTH_CLASS.test(cls) && !style.some((k) => WIDTH_STYLE.test(k)))
          bad.push(
            `${relPath(process.cwd(), file)}:${sf.getLineAndCharacterOfPosition(el.getStart(sf)).line + 1} <${el.tagName.text}> 너비를 묶지 않음(className ${JSON.stringify(cls.trim())}) — 고유 너비가 글꼴 지표(OS/2 평균 글자 너비)를 따라 리눅스 · 윈도에서 넓어진다. w-full · max-w-full · min-w-0 따위로`
          )
      }
    }
    ts.forEachChild(n, check)
  }
  check(sf)
}

if (bad.length) {
  console.error(`네이티브 입력 칸 너비 검사 실패 ${bad.length}건`)
  for (const b of bad) console.error(`- ${b}`)
  process.exit(1)
}
console.log(
  `네이티브 입력 칸 너비 검사 통과 — ${ROOTS.join(" · ")} 네이티브 input · textarea · select ${seen}곳 모두 너비를 묶음`
)
