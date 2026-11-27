// 클래스 겹침 검사 — 한 클래스를 두 묶음의 CSS가 단독 선택자로 정의하면 늦게 온 쪽이 남의 부품 모양을 바꾼다
// (23 글자 수와 70 수 배지가 `.kui-count`를 함께 써 글자 수가 흰 글이 된 일 — 2026-11-27). 같은 묶음의 두 파일은 한 묶음으로 본다
import { readdirSync, readFileSync } from "node:fs"

const FAMILY = { "overlay-base.css": "overlay.css" }
// 남의 부품 위에 일부러 얹는 것 — 까닭과 함께
const ALLOW = {
  "kui-button": "37 FilterChips의 초기화 링크가 단추 모양을 쓴다(choice.css)",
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
      // 조합자 없는 단독 선택자만(`.이름` · `.이름[상태]` · `.이름:hover`) — `.칸 > .내-부품`이나 `.창 .알림`은 문맥에서 맞추는 규칙이다
      const one = part.trim()
      const m = /[\s>+~]/.test(one.replace(/\([^)]*\)|\[[^\]]*\]/g, ""))
        ? null
        : one.match(/^\.(kui-[a-z0-9-]+)/)
      if (!m) continue
      if (!defs.has(m[1])) defs.set(m[1], new Set())
      defs.get(m[1]).add(FAMILY[f] ?? f)
    }
}
const bad = [...defs].filter(([k, v]) => v.size > 1 && !ALLOW[k])
if (bad.length) {
  console.error(
    `클래스 겹침 검사 실패 — 두 묶음이 단독 선택자로 정의\n${bad.map(([k, v]) => `- .${k}: ${[...v].join(" · ")}`).join("\n")}`
  )
  process.exit(1)
}
console.log(`클래스 겹침 검사 통과 — ${defs.size}개`)
