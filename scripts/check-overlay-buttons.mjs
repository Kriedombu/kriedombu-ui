// 겹침 안 버튼 검사 — 팝오버 · 창 · 드로어 · 시트 안의 버튼은 react-aria Button(누르면 포커스를 준다)이어야 한다. 네이티브 button은 실패.
//   파이어폭스 · 사파리는 마우스로 누른 네이티브 button에 포커스를 주지 않는다(MDN <button> 「Clicking and focus」). 포커스가 이미 겹침 밖(body)으로
//   떨어진 뒤 그 버튼으로 겹침을 닫으면 react-aria의 포커스 되돌림(FocusScope restoreFocus — 포커스가 범위 안에 있을 때만)이 돌지 않아 포커스가
//   body에 남았다(DateRangePicker 「해제」 — 앞달 버튼이 기간 끝에서 비활성이 되며 포커스가 body로 떨어진 뒤 · 파이어폭스).
//   FilterPick 「필터 해제」도 같은 꼴(포커스가 목록에 있는 동안은 드러나지 않음). react-aria Button은 누를 때 엔진과 상관없이 포커스를 준다(usePress)
// 보는 것: components/의 TSX — 이름이 Popover · Modal · Drawer · Sheet · Dialog(또는 그 하위 컴포넌트 X.Content · X.Dialog 등)인 JSX 요소의 자손에
//   네이티브 button이 있으면 실패. 정상 예외는 그 줄 위 `kui-allow overlay-buttons: 이유`
// 위반 주입: OVERLAY_BUTTONS_ROOTS(쉼표 — 기본 components)
import { readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"

import ts from "typescript"
import { relPath } from "../bin/platform.mjs"

const ROOTS = (process.env.OVERLAY_BUTTONS_ROOTS ?? "components")
  .split(",")
  .filter(Boolean)
const OVERLAY = /(?:^|\.)\w*(?:Popover|Modal|Drawer|Sheet|Dialog)(?:\.\w+)?$/
const ALLOW = /kui-allow overlay-buttons:\s*\S/

const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = path.join(d, f)
    if (f === "node_modules" || f.startsWith(".")) return []
    return statSync(p).isDirectory() ? walk(p) : f.endsWith(".tsx") ? [p] : []
  })

const tagOf = (el) => el.tagName.getText()
const isTag = (n) => ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)

const bad = []
let seen = 0
let allowed = 0
for (const file of ROOTS.flatMap((r) => walk(r))) {
  const src = readFileSync(file, "utf8")
  const lines = src.split("\n")
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true)
  const visit = (n, inside) => {
    let here = inside
    if (ts.isJsxElement(n) && OVERLAY.test(tagOf(n.openingElement)))
      here = tagOf(n.openingElement)
    if (isTag(n) && here && tagOf(n) === "button") {
      seen++
      const { line } = sf.getLineAndCharacterOfPosition(n.getStart())
      const above = lines.slice(Math.max(0, line - 3), line).join("\n")
      if (ALLOW.test(above)) allowed++
      else
        bad.push(
          `${relPath(process.cwd(), file)}:${line + 1} <${here}> 안 네이티브 button — react-aria Button(누르면 포커스)으로`
        )
    }
    ts.forEachChild(n, (c) => visit(c, here))
  }
  visit(sf, "")
}

if (bad.length) {
  console.error(`check:overlay-buttons 실패 ${bad.length}건`)
  for (const b of bad) console.error(`  ${b}`)
  process.exit(1)
}
console.log(
  `check:overlay-buttons 통과 — 겹침 안 네이티브 button ${seen}곳(이유 붙은 예외 ${allowed})`
)
