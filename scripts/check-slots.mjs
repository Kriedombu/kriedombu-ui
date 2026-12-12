// 컴포넌트 슬롯 이름(data-slot) 검사(D8 후속 — user-web 역반영 검수 5절 「66 CommandResult가 넘긴 data-slot="command-retry"를
//   RetryButton이 제 data-slot="retry-button"으로 덮는다(넘긴 값이 사라짐)」).
//   원인 패턴: 컴포넌트가 받은 속성(domProps(rest))을 펼친 뒤에 제 data-slot을 적어, 호출하는 쪽이 전달한 이름이 조용히 사라짐.
//   같은 패턴이 162곳이었다(domProps 호출을 바로 펼친 JSX 146 · 객체 글자 5 · 받은 속성을 담은 이름 · rest를 펼친 11) — Button · IconButton · ButtonLink · AspectRatio ·
//   InputGroup만 「받은 값 ?? 제 이름」으로 따로 비켜 갔고, ConfirmDialog → Field(confirm-type)도 같은 이유로 사라졌다.
// 규칙(공용 해법): 제 이름은 domProps(받은 것, "이름") · rootDomProps(받은 것, "이름")의 둘째 인자로 준다 — 받은 data-slot이 앞선다.
//   HeroUI가 같은 순서다(@heroui/react radio.js 「"data-slot": "radio", ...props」 — 제 이름 뒤에 받은 속성).
//   라이브러리가 전달한 속성(render의 p · scope · buttonAttrs)만 펼친 요소는 제 이름을 그 뒤에 적어도 된다 — 거기에는 호출하는 쪽 이름이 없다.
// 보는 것: components/의 .ts · .tsx — JSX 요소의 속성과 객체 글자. 받은 속성의 펼침(domProps( · rootDomProps( 호출 · 그 값을 담은 이름 ·
//   「...rest」로 받은 이름) 뒤에 data-slot이 오면 실패
// 환경: SLOT_ROOTS(쉼표 — 위반 주입 테스트용. 기본 components)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

import ts from "typescript"
import { relPath } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")
const ROOTS = (process.env.SLOT_ROOTS ?? "components")
  .split(",")
  .filter(Boolean)
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = path.join(d, f)
    if (statSync(p).isDirectory()) return walk(p)
    return /\.tsx?$/.test(p) && !p.endsWith(".d.ts") ? [p] : []
  })
const files = ROOTS.map((r) => path.resolve(root, r))
  .filter(existsSync)
  .flatMap(walk)

const PICK = /^(domProps|rootDomProps)$/
const bad = []
let spreads = 0
let slotted = 0
for (const file of files) {
  const src = readFileSync(file, "utf8")
  const sf = ts.createSourceFile(
    file,
    src,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  )
  // 받은 속성을 담은 이름 — 「...rest」로 받은 것 · domProps(…) 값(그대로 · 나눠 받은 나머지)
  const caller = new Set()
  const unwrap = (e) =>
    e && (ts.isAsExpression(e) || ts.isParenthesizedExpression(e))
      ? unwrap(e.expression)
      : e
  const isPick = (e) =>
    (e = unwrap(e)) &&
    ts.isCallExpression(e) &&
    PICK.test(e.expression.getText())
  const names = (n) => {
    if (ts.isBindingElement(n) && n.dotDotDotToken && ts.isIdentifier(n.name))
      caller.add(n.name.text)
    if (ts.isVariableDeclaration(n) && isPick(n.initializer)) {
      if (ts.isIdentifier(n.name)) caller.add(n.name.text)
      else
        for (const el of n.name.elements)
          if (el.dotDotDotToken && ts.isIdentifier(el.name))
            caller.add(el.name.text)
    }
    ts.forEachChild(n, names)
  }
  names(sf)
  const fromCaller = (e) =>
    isPick(e) || ((e = unwrap(e)) && ts.isIdentifier(e) && caller.has(e.text))

  const check = (items, spreadOf, isSlot) => {
    const first = items.findIndex((p) => {
      const e = spreadOf(p)
      return e && fromCaller(e)
    })
    if (first >= 0) spreads++
    items.forEach((p, i) => {
      if (!isSlot(p)) return
      slotted++
      if (first < 0 || i < first) return
      const line = sf.getLineAndCharacterOfPosition(p.getStart()).line + 1
      bad.push(
        `${relPath(root, file)}:${line} ${p.getText().slice(0, 80)} — 받은 속성 ${items[first].getText().slice(0, 40)} 뒤`
      )
    })
  }
  const visit = (n) => {
    if (ts.isJsxAttributes(n))
      check(
        n.properties,
        (p) => (ts.isJsxSpreadAttribute(p) ? p.expression : null),
        (p) => ts.isJsxAttribute(p) && p.name.getText() === "data-slot"
      )
    if (ts.isObjectLiteralExpression(n))
      check(
        n.properties,
        (p) => (ts.isSpreadAssignment(p) ? p.expression : null),
        (p) =>
          ts.isPropertyAssignment(p) &&
          p.name.getText().replace(/["']/g, "") === "data-slot"
      )
    ts.forEachChild(n, visit)
  }
  visit(sf)
}
if (!spreads) {
  console.error(`자리 이름 검사 실패 — 잰 것이 없다(${ROOTS.join(" · ")})`)
  process.exit(1)
}
if (bad.length) {
  console.error(
    `슬롯 이름 검사 실패 ${bad.length}건 — 받은 속성을 펼친 뒤에 data-slot을 적어 호출하는 쪽이 전달한 이름을 덮어쓴다. domProps(받은 것, "이름")으로 준다`
  )
  for (const b of bad) console.error(`- ${b}`)
  process.exit(1)
}
console.log(
  `슬롯 이름 검사 통과 — ${ROOTS.join(" · ")} 파일 ${files.length} · 받은 속성을 펼친 곳 ${spreads} · 따로 적은 data-slot ${slotted}곳 모두 그 앞이거나 받은 속성이 없는 곳`
)
