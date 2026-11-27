// 자리 허용의 명세 근거 줄 번호를 조각으로 다시 맞춘다 — 05 맨 위 「사람이 정한 것」에 줄이 늘면 아래 근거 줄이 밀린다.
// 조각이 그 줄에 그대로 있으면 두고, 없으면 같은 파일에서 조각이 있는 가장 가까운 줄로 옮긴다(조각이 어디에도 없으면 그대로 — 검사가 빨강으로 잡는다).
// 쓰는 법: pnpm token:reline → pnpm check:token-values
import { readFileSync, writeFileSync } from "node:fs"

const p = "scripts/lib/token-value-sites.mjs"
const src = readFileSync(p, "utf8")
const cache = new Map()
const lines = (f) => {
  if (!cache.has(f)) cache.set(f, readFileSync(f, "utf8").split("\n"))
  return cache.get(f)
}
let moved = 0
const out = src.replace(
  /"(docs\/명세\/[^"]+\.md):(\d+)",\n(\s*)("(?:[^"\\]|\\.)*")/g,
  (all, f, n, ind, frag) => {
    const fr = JSON.parse(frag)
    const L = lines(f)
    if (L[n - 1]?.includes(fr)) return all
    const near = L.flatMap((l, i) => (l.includes(fr) ? [i + 1] : []))
    if (!near.length) return all
    const best = near.reduce((a, b) =>
      Math.abs(b - n) < Math.abs(a - n) ? b : a
    )
    moved++
    return `"${f}:${best}",\n${ind}${frag}`
  }
)
if (out !== src) writeFileSync(p, out)
console.log(`근거 줄 다시 맞춤 — ${moved}자리`)
