// 클래스 겹침 검사 — 한 클래스를 두 그룹의 CSS가 단독 선택자로 정의하면 늦게 온 쪽이 남의 컴포넌트 모양을 바꾼다
// (23 글자 수와 70 수 배지가 `.kui-count`를 함께 써 글자 수가 흰 글이 된 일 — 2026-11-27). 같은 그룹의 두 파일은 한 그룹으로 본다
// ② 선택자 목록 쉼표 바로 뒤 주석 — 규칙을 목록 한가운데 끼워 넣은 자국(`.가,` 뒤에 주석 + 새 규칙을 넣어 `.가`가 새 규칙의 선택자가 되고
//   제 모양을 잃은 일 — 0.8.0 게이트 2026-12-12 빈 상태 제목 16 → 14). 주석은 규칙 앞이나 선언 안에 둔다. 보는 곳: components · app의 CSS
//   환경: CLASSES_ROOTS(쉼표 — 위반 주입 테스트용. 기본 components,app)
import { existsSync, readdirSync, readFileSync } from "node:fs"

import { lineOf, walk } from "./lib/css-walk.mjs"

const FAMILY = { "overlay-base.css": "overlay.css" }
// 남의 컴포넌트 위에 일부러 얹는 것 — 이유와 함께
const ALLOW = {
  "kui-button": "37 FilterChips의 초기화 링크가 버튼 모양을 쓴다(choice.css)",
}
const dir = "components/styles"
const defs = new Map()
for (const f of readdirSync(dir).filter((x) => x.endsWith(".css"))) {
  const css = readFileSync(`${dir}/${f}`, "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    ""
  )
  for (const [, sel] of css.matchAll(/([^{}]+)\{/g))
    for (const part of sel.split(",")) {
      // 조합자 없는 단독 선택자만(`.이름` · `.이름[상태]` · `.이름:hover`) — `.칸 > .내-컴포넌트`이나 `.창 .알림`은 컨텍스트에서 맞추는 규칙이다
      const one = part.trim()
      const m = /[\s>+~]/.test(one.replace(/\([^)]*\)|\[[^\]]*\]/g, ""))
        ? null
        : one.match(/^\.(kui-[a-z0-9-]+)/)
      if (!m) continue
      if (!defs.has(m[1])) defs.set(m[1], new Set())
      defs.get(m[1]).add(FAMILY[f] ?? f)
    }
}
// ②
const ROOTS = (process.env.CLASSES_ROOTS ?? "components,app")
  .split(",")
  .filter(Boolean)
const cssFiles = ROOTS.filter(existsSync).flatMap((r) => walk(r, /\.css$/))
const split = []
for (const file of cssFiles) {
  const src = readFileSync(file, "utf8")
  for (const m of src.matchAll(/,\s*\/\*/g)) {
    // 선택자 목록의 쉼표 = 뒤(주석을 뺀 글)에서 `;` · `}`보다 `{`가 먼저 온다(선언 값 `a, /* */ b;`는 아님)
    const after = src.slice(m.index + 1).replace(/\/\*[\s\S]*?\*\//g, "")
    const end = after.search(/[{};]/)
    if (end >= 0 && after[end] === "{")
      split.push(`${file}:${lineOf(src, m.index)}`)
  }
}
if (split.length) {
  console.error(
    `클래스 검사 실패 — 선택자 목록 쉼표 뒤 주석(규칙을 목록 한가운데 끼워 넣음 — 주석과 새 규칙은 목록 뒤로)\n${split.map((x) => `- ${x}`).join("\n")}`
  )
  process.exit(1)
}
const bad = [...defs].filter(([k, v]) => v.size > 1 && !ALLOW[k])
if (bad.length) {
  console.error(
    `클래스 겹침 검사 실패 — 두 묶음이 단독 선택자로 정의\n${bad.map(([k, v]) => `- .${k}: ${[...v].join(" · ")}`).join("\n")}`
  )
  process.exit(1)
}
console.log(
  `클래스 겹침 검사 통과 — ${defs.size}개 · 선택자 목록 사이 주석 0(CSS ${cssFiles.length})`
)
