// 행 버튼 검사(결정 225) — 너비를 채우는 버튼(Button · ButtonLink의 fullWidth) 안에 사람(Person · Avatar)을 넣으면 그 버튼은 행 버튼(data-row)여야 한다.
//   버튼 기본은 가운데 정렬이라(button.css .kui-button justify-content center · 글 맞춤은 브라우저 기본 center) 넓은 버튼 안의 사람 줄이
//   가운데로 그려진다 — AdminFrame 사용자 메뉴 버튼(펼친 사이드바 · 얼굴 x92)이 이렇게 샜다. 행 버튼(.kui-button[data-row])는 시작 정렬 · 글 맞춤 start
//   (SiteFrame 드로어 계정 줄 · ThemeToggle 행이 이미 쓴다). 글 하나짜리 넓은 동작 버튼(「로그인」 등)은 가운데가 맞으므로 보지 않는다
// 보는 것: app/ · components/의 TSX — JSX 요소 이름이 Button · ButtonLink이고 fullWidth 속성(값이 false 글자가 아닌 것)이 있으며
//   자손 JSX에 Person · Avatar가 있으면 data-row 속성이 있어야 통과(값은 보지 않음 — data-row={조건 ? "" : undefined}도 통과)
// 위반 주입: ROW_BUTTONS_ROOTS(쉼표 — 기본 app,components)
import { readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"

import ts from "typescript"
import { relPath } from "../bin/platform.mjs"

const ROOTS = (process.env.ROW_BUTTONS_ROOTS ?? "app,components")
  .split(",")
  .filter(Boolean)
const BUTTONS = new Set(["Button", "ButtonLink"])
const PEOPLE = new Set(["Person", "Avatar"])

const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = path.join(d, f)
    if (f === "node_modules" || f.startsWith(".")) return []
    return statSync(p).isDirectory() ? walk(p) : f.endsWith(".tsx") ? [p] : []
  })

const tagOf = (el) => el.tagName.getText()
const attrs = (el) =>
  el.attributes.properties
    .filter(ts.isJsxAttribute)
    .map((a) => a.name.getText())
/** fullWidth — 속성만 있거나 값이 false 글자가 아닌 식 */
const isFull = (el) =>
  el.attributes.properties.some(
    (a) =>
      ts.isJsxAttribute(a) &&
      a.name.getText() === "fullWidth" &&
      !(
        a.initializer &&
        ts.isJsxExpression(a.initializer) &&
        a.initializer.expression?.kind === ts.SyntaxKind.FalseKeyword
      )
  )
/** 자손 JSX에 사람이 있는가 */
function hasPerson(node) {
  let found = false
  const visit = (n) => {
    if (found) return
    if (
      (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) &&
      PEOPLE.has(tagOf(n))
    )
      found = true
    else ts.forEachChild(n, visit)
  }
  ts.forEachChild(node, visit)
  return found
}

const bad = []
let seen = 0
for (const file of ROOTS.flatMap((r) => walk(r))) {
  const src = readFileSync(file, "utf8")
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true)
  const check = (n) => {
    if (ts.isJsxElement(n) && BUTTONS.has(tagOf(n.openingElement))) {
      const open = n.openingElement
      if (isFull(open) && hasPerson(n)) {
        seen++
        if (!attrs(open).includes("data-row")) {
          const { line } = sf.getLineAndCharacterOfPosition(open.getStart())
          bad.push(
            `${relPath(process.cwd(), file)}:${line + 1} <${tagOf(open)} fullWidth> 안에 사람(Person · Avatar) — data-row(행 버튼 · 시작 정렬)가 없다`
          )
        }
      }
    }
    ts.forEachChild(n, check)
  }
  check(sf)
}

if (bad.length) {
  console.error(`check:row-buttons 실패 ${bad.length}건`)
  for (const b of bad) console.error(`  ${b}`)
  process.exit(1)
}
console.log(
  `check:row-buttons 통과 — 사람을 품은 넓은 버튼 ${seen}곳 모두 행 버튼`
)
