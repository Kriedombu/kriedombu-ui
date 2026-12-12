// 고르지 않은 색 432개 × 두 모드 × 포인트 색 기준 넷 — 측정한 어색한 곳이 있으면 실패
import { make, hex, BASIS, SEEDS } from "./생성.mjs"
let tot = 0
for (const [b] of BASIS) { const c = {}, ex = {}; let bad = 0, n = 0; const L0 = [...SEEDS.map((x) => x[1])]; for (let h = 0; h < 360; h += 10) for (const [L, C] of [[.12, .03], [.18, .05], [.24, .035], [.3, .06], [.42, .1], [.5, .14], [.58, .18], [.66, .16], [.74, .12], [.84, .15], [.9, .08], [.55, .045]]) L0.push(hex(L, C, h))
  for (const s of new Set(L0)) for (const m of ["light", "dark"]) { n++; const p = make(s, m, 2, true, b).problems; if (p.length) bad++; for (const x of p) { const k = m + " " + x[0] + " " + x[1].replace(/[\d.]+/g, "#"); c[k] = (c[k] || 0) + 1; (ex[k] ??= []).length < 3 && ex[k].push(s + " " + x[1].match(/[\d.]+/g)) } }
  if (b !== "raw") tot += bad // raw는 비교용(판정에서 빠짐)
  console.log(b, n, "세트 · 어색한 세트", bad); for (const k in c) console.log("  ", c[k], k, ex[k].join(" | ")) }
process.exit(tot ? 1 : 0)
