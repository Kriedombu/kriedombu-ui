// 화면 배치 「켬」 기록에서 붙어 읽힌 곳 찾기(결정 174 A 뒤) — 「끔」 기록에서 이웃한 두 줄이 「켬」 기록의 한 줄에 사이(공백 · 쉼표) 없이 맞닿았으면 적는다.
// 화면 배치(useScreenLayout)는 NVDA 사용자의 기본값이 「켬」인데 전체 기록은 모두 「끔」이라, 한 줄로 합쳐 읽을 때만 붙는 곳을 놓칠 수 있다
// 돌리기: node tests/sr/glue.mjs <끔 폴더> <켬 폴더> → 붙은 곳 목록 · 끝에 수 · 종료 코드 0(목록은 사람이 봄) · 견줄 페이지가 없으면 1
// 끔 기록이 이전 버전이면 바뀐 글은 못 찾을 수 있다 — 끔 기록이 없는 페이지는 따로 적는다
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"

const [off, on] = process.argv.slice(2)
if (!off || !on) {
  console.error("사용: node tests/sr/glue.mjs <끔 폴더> <켬 폴더>")
  process.exit(1)
}
const said = (dir, f) => {
  const d = JSON.parse(readFileSync(path.join(dir, f), "utf8"))
  return Array.isArray(d.said) ? d.said.filter(Boolean) : null
}
const N = 8
/** 앞줄의 끝 · 뒷줄의 머리(역할 말이 앞에 붙은 줄은 마지막 코드 예도) */
const tail = (s) => s.slice(-N)
const heads = (s) => [
  ...new Set([s.slice(0, N), (s.split(", ").at(-1) ?? s).slice(0, N)]),
]
const files = readdirSync(on).filter(
  (f) => f.endsWith(".json") && f !== "summary.json"
)
let pages = 0
let glued = 0
const missing = []
for (const f of files) {
  const b = said(on, f)
  if (!b) continue
  if (!existsSync(path.join(off, f))) {
    missing.push(f.replace(/\.json$/, ""))
    continue
  }
  const a = said(off, f) ?? []
  pages++
  const hits = new Set()
  for (let i = 1; i < a.length; i++) {
    const t = tail(a[i - 1])
    // 글자 하나짜리 머리(「1」 · 「·」)는 우연히 맞는다
    for (const h of heads(a[i]).filter((x) => x.length > 1 && t.length > 1)) {
      const joint = t + h
      // 끔에서도 한 줄 안에 그대로 있던 글이면 붙은 것이 아니다
      if (a.some((s) => s.includes(joint))) continue
      const line = b.find((s) => s.includes(joint))
      if (line) hits.add(`「${t}|${h}」 ← 켬 줄 「${line.slice(0, 160)}」`)
    }
  }
  for (const h of hits) console.log(`${f.replace(/\.json$/, "")}: ${h}`)
  glued += hits.size
}
console.log(
  `붙은 곳 ${glued} · 견준 페이지 ${pages}${missing.length ? ` · 끔 기록이 없는 페이지 ${missing.length}(${missing.join(", ")})` : ""}`
)
process.exit(pages ? 0 : 1)
