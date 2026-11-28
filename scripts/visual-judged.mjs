// 판정된 차이 목록(research/기준-그림/판정된-차이.json)을 돌린 결과로 다시 쓴다 — 손으로 조합 값을 적지 않는다
// 사용: `node scripts/visual-judged.mjs [--seed <키별 분류.json>] <VISUAL_TMP 폴더>…`
//   폴더마다 check:visual이 남긴 결과.json을 읽어, 문턱을 넘은 장의 비율 · 화소 · 크기 차를 그 짝 · 조합 칸에 쓴다.
//   이번에 잰 조합만 바꾼다(잰 조합에서 문턱 안이 된 칸은 걷고, 칸이 모두 빈 줄은 걷는다 · 재지 않은 조합 칸은 그대로).
//   분류 · 근거 · 가림 갈래 · W2 판정은 있던 목록에서 그대로 옮긴다. 목록에 없는 키는 --seed 파일
//   ({ "<키>": { "분류", "근거", "가림 갈래"? } })에서 받고, 거기에도 없으면 쓰지 않고 멈춘다(1) — 분류는 사람이 정한 것만
//   같은 짝 · 조합을 두 폴더가 다르게 쟀으면 멈춘다(1 — 흔들림. 다시 돌려 가른다)
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { REPO, readPairs } from "./lib/visual.mjs"
import { CLASSES, JUDGED_FILE, keyOf, sizeDiff } from "./lib/visual-judged.mjs"

const args = process.argv.slice(2)
let seed = {}
const si = args.indexOf("--seed")
if (si >= 0) {
  seed = JSON.parse(readFileSync(args[si + 1], "utf8"))
  args.splice(si, 2)
}
if (!args.length) {
  console.error(
    "사용: node scripts/visual-judged.mjs [--seed <파일>] <VISUAL_TMP 폴더>…"
  )
  process.exit(2)
}

const old = existsSync(JUDGED_FILE)
  ? JSON.parse(readFileSync(JUDGED_FILE, "utf8"))
  : { 차이: [] }
const rows = new Map(old.차이.map((x) => [x.짝, structuredClone(x)]))

// 잰 장 모으기 — 같은 짝 · 조합이 둘이면 같은 값이어야 한다
const seen = new Map()
const clash = []
let 문턱 = null
for (const dir of args) {
  const f = path.join(dir, "결과.json")
  if (!existsSync(f)) {
    console.error(`결과.json이 없다: ${f}`)
    process.exit(2)
  }
  const res = JSON.parse(readFileSync(f, "utf8"))
  if (문턱 && JSON.stringify(문턱) !== JSON.stringify(res.문턱)) {
    console.error(`문턱이 다른 결과가 섞였다: ${dir}`)
    process.exit(2)
  }
  문턱 = res.문턱
  for (const r of res.결과) {
    const id = `${keyOf(r)} ${r.밀도}-${r.테마}-${r.폭}-${r.모서리}`
    const v = {
      넘음: r.넘음,
      비율: r.비율,
      화소: r.화소 ?? null,
      크기차: sizeDiff(r),
    }
    const prev = seen.get(id)
    if (prev && JSON.stringify(prev) !== JSON.stringify(v))
      clash.push(`${id}: ${JSON.stringify(prev)} ↔ ${JSON.stringify(v)}`)
    seen.set(id, v)
  }
}
if (clash.length) {
  for (const c of clash) console.error(`  - ${c}`)
  console.error(`같은 짝 · 조합을 다르게 잰 것 ${clash.length} — 쓰지 않는다`)
  process.exit(1)
}

const missing = []
let put = 0
let dropped = 0
for (const [id, v] of seen) {
  const sp = id.lastIndexOf(" ")
  const k = id.slice(0, sp)
  const c = id.slice(sp + 1)
  if (!v.넘음) {
    if (rows.get(k)?.조합?.[c]) {
      delete rows.get(k).조합[c]
      dropped++
    }
    continue
  }
  if (!rows.has(k)) {
    const s = seed[k]
    if (!s || !CLASSES.includes(s.분류) || !s.근거) {
      missing.push(k)
      continue
    }
    rows.set(k, {
      짝: k,
      분류: s.분류,
      근거: s.근거,
      "가림 갈래": s["가림 갈래"] ?? "",
      "W2 판정": "",
      조합: {},
    })
  }
  rows.get(k).조합[c] = { 비율: v.비율, 화소: v.화소, 크기차: v.크기차 }
  put++
}
if (missing.length) {
  const u = [...new Set(missing)]
  for (const k of u) console.error(`  - ${k}`)
  console.error(
    `분류가 없는 넘은 짝 ${u.length} — --seed로 분류 · 근거를 준다(쓰지 않는다)`
  )
  process.exit(1)
}

// 짝 표 차례 · 조합은 이름 차례
const order = new Map(readPairs().짝.map((p, i) => [keyOf(p), i]))
const out = [...rows.values()]
  .filter((x) => Object.keys(x.조합).length)
  .sort((a, b) => (order.get(a.짝) ?? 1e9) - (order.get(b.짝) ?? 1e9))
const gone = [...rows.keys()].filter((k) => !out.some((x) => x.짝 === k))

const sha = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
  cwd: REPO,
  encoding: "utf8",
}).trim()
const head = {
  설명: "그림 비교 판정된 차이 — check:visual이 문턱을 넘은 장을 이 목록과 대조한다(scripts/lib/visual-judged.mjs 머리 · 05 「그림 비교 판정된 차이」 [권고]). 조합 값은 scripts/visual-judged.mjs가 돌린 결과로 쓴다 — 손으로 적지 않는다. 「W2 판정」은 W2에서 하나씩 판정하면 채운다(docs/검토-패키지.md)",
  문턱,
  "만든 판": sha,
  "만든 때": new Date().toISOString(),
}
// 줄마다 읽히게 — 조합 하나가 한 줄
const lines = ["{"]
for (const [k, v] of Object.entries(head))
  lines.push(`  ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
lines.push(`  "차이": [`)
out.forEach((x, i) => {
  lines.push("    {")
  for (const f of ["짝", "분류", "근거", "가림 갈래", "W2 판정"])
    lines.push(`      ${JSON.stringify(f)}: ${JSON.stringify(x[f] ?? "")},`)
  lines.push(`      "조합": {`)
  const cs = Object.keys(x.조합).sort()
  cs.forEach((c, ci) =>
    lines.push(
      `        ${JSON.stringify(c)}: ${JSON.stringify(x.조합[c])}${ci < cs.length - 1 ? "," : ""}`
    )
  )
  lines.push("      }")
  lines.push(`    }${i < out.length - 1 ? "," : ""}`)
})
lines.push("  ]", "}")
writeFileSync(JUDGED_FILE, lines.join("\n") + "\n")

const n = Object.fromEntries(CLASSES.map((c) => [c, 0]))
for (const x of out) n[x.분류]++
console.log(
  `판정된 차이 ${out.length}줄(${CLASSES.map((c) => `${c} ${n[c]}`).join(" · ")}) · 쓴 칸 ${put} · 걷은 칸 ${dropped} · 걷은 줄 ${gone.length}${gone.length ? ` (${gone.join(", ")})` : ""} · 잰 장 ${seen.size} → ${path.relative(REPO, JUDGED_FILE)}`
)
