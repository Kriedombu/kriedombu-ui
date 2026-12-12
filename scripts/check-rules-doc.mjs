// 쓰는 규칙 문서 검사(W1-첫일 3절 10 「docs/규칙.md · 데모 앱의 컴포넌트 쪽 — 규칙 35와 판정이 모두 실림」)
// 보는 것 — docs/규칙.md(RULES_DOC로 바꿀 수 있음 · 위반 주입 테스트용)
//   ① 데모 경로: 문서의 /parts/<slug>가 모두 등록표(app/(kui)/parts/_registry/*.ts)에 있고, 등록표의 slug가 모두 문서에 한 번 이상 나온다
//   ② 규칙 35: 「## 3.」 섹션의 표에 1-35가 한 행씩(docs/업계-대조.md 갈래 2의 번호와 같다 — 그 표의 행 수도 센다)
//   ③ 판정 대조: 「05-사람 n」 = 05-정한-것.md 「사람이 정한 것」 표의 행 1..N · 「결정 n」 = docs/decisions.md 표의 행 1..N ·
//      「모음 <절>.n」 = 판정-모음.md 섹션마다의 행 1..N(1-A-1-F 표 · 2-6 목록). 빠진 번호 · 남는 번호 · 두 번 나온 번호를 적는다
//   판정-모음.md는 레포 밖(ddd-b2b-order-backend — 읽기만)이라 없는 기계면 ③의 모음 부분만 건너뛰고 그렇게 적는다
// 환경: RULES_DOC(문서 경로) · PANJEONG_FILE(판정-모음.md 경로)
import { execFileSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { relPath } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")
const docPath = path.resolve(root, process.env.RULES_DOC ?? "docs/규칙.md")
const doc = readFileSync(docPath, "utf8")
const lines = doc.split("\n")
const failures = []
const notes = []

// ① 데모 경로
const regDir = path.join(root, "app/(kui)/parts/_registry")
const slugs = new Set()
for (const f of readdirSync(regDir).filter((n) => n.endsWith(".ts")))
  for (const m of readFileSync(path.join(regDir, f), "utf8").matchAll(
    /slug: "([^"]+)"/g
  ))
    slugs.add(m[1])
const used = new Map()
lines.forEach((l, i) => {
  for (const m of l.matchAll(/\/parts\/([a-z0-9][a-z0-9-]*)/g))
    if (!used.has(m[1])) used.set(m[1], i + 1)
})
for (const [s, at] of used)
  if (!slugs.has(s))
    failures.push(`:${at} 데모 경로 /parts/${s} — 등록표에 없음`)
for (const s of slugs)
  if (!used.has(s))
    failures.push(`데모 경로 /parts/${s} — 등록표에 있으나 문서에 없음`)

// 표 행의 첫 셀
const firstCells = (from, to) =>
  lines
    .slice(from, to)
    .map((l, k) => ({ l, at: from + k + 1 }))
    .filter(({ l }) => /^\| /.test(l) && !/^\| -/.test(l))
    .map(({ l, at }) => ({ cell: l.split("|")[1].trim(), at }))
const sectionRange = (head) => {
  const s = lines.findIndex((l) => l.startsWith(head))
  if (s < 0) return null
  const e = lines.findIndex((l, i) => i > s && /^## /.test(l))
  return [s, e < 0 ? lines.length : e]
}

// 번호 1..n이 한 번씩인가
const expectRange = (label, got, n, sep = " ") => {
  const seen = new Map()
  for (const { k, at } of got) seen.set(k, [...(seen.get(k) ?? []), at])
  for (let k = 1; k <= n; k++)
    if (!seen.has(k)) failures.push(`${label}${sep}${k} — 없음`)
  for (const [k, ats] of seen) {
    if (k < 1 || k > n)
      failures.push(
        `:${ats[0]} ${label}${sep}${k} — 출처에 없는 번호(출처 ${n}줄)`
      )
    if (ats.length > 1)
      failures.push(`:${ats.join(",")} ${label}${sep}${k} — 두 번 이상`)
  }
}

// ② 규칙 35
const r3 = sectionRange("## 3.")
if (!r3) failures.push("「## 3.」 절(규칙 35) 없음")
else {
  const rows = firstCells(...r3)
    .filter(({ cell }) => /^\d+$/.test(cell))
    .map(({ cell, at }) => ({ k: Number(cell), at }))
  const src = readFileSync(path.join(root, "docs/업계-대조.md"), "utf8")
    .split("\n")
    .filter((l) => /^\| \d+ \|/.test(l)).length
  if (src !== 35)
    failures.push(`docs/업계-대조.md 갈래 2의 규칙이 ${src}줄(35가 아님)`)
  expectRange("규칙", rows, 35)
}

// ③ 판정 대조
const ids = firstCells(0, lines.length)
const pick = (re) =>
  ids.map(({ cell, at }) => ({ m: cell.match(re), at })).filter(({ m }) => m)

// 05 「사람이 정한 것」
const five = readFileSync(
  path.join(root, "docs/명세/05-정한-것.md"),
  "utf8"
).split("\n")
const fs0 = five.findIndex((l) => l.startsWith("## 사람이 정한 것"))
const fe0 = five.findIndex((l, i) => i > fs0 && /^## /.test(l))
const fiveRows = five
  .slice(fs0, fe0)
  .filter(
    (l) => /^\| /.test(l) && !/^\| -/.test(l) && !/^\| # \|/.test(l)
  ).length
expectRange(
  "05-사람",
  pick(/^05-사람 (\d+)$/).map(({ m, at }) => ({ k: Number(m[1]), at })),
  fiveRows
)

// decisions.md
const decRows = readFileSync(path.join(root, "docs/decisions.md"), "utf8")
  .split("\n")
  .filter((l) => /^\| 20\d\d-/.test(l)).length
expectRange(
  "결정",
  pick(/^결정 (\d+)$/).map(({ m, at }) => ({ k: Number(m[1]), at })),
  decRows
)

// 판정-모음.md — 레포 밖
const candidates = []
if (process.env.PANJEONG_FILE)
  candidates.push(path.resolve(process.env.PANJEONG_FILE))
try {
  const common = execFileSync(
    "git",
    ["rev-parse", "--path-format=absolute", "--git-common-dir"],
    { cwd: root, encoding: "utf8" }
  ).trim()
  candidates.push(
    path.resolve(
      path.dirname(common),
      "../ddd/b2b-order/ddd-b2b-order-backend/docs/디자인시스템/판정-모음.md"
    )
  )
} catch {
  // git이 없으면 레포 위에서 찾는다
}
candidates.push(
  path.resolve(
    root,
    "../ddd/b2b-order/ddd-b2b-order-backend/docs/디자인시스템/판정-모음.md"
  )
)
const pj = candidates.find((p) => existsSync(p))
const mo = pick(/^모음 (1-[A-F]|[2-6])\.(\d+)$/)
if (!pj) notes.push("판정-모음.md가 없는 기계 — 「모음」 줄 대조를 건너뜀")
else {
  const counts = {}
  let sec = null
  for (const l of readFileSync(pj, "utf8").split("\n")) {
    let m = l.match(/^### (1-[A-F])\./)
    if (m) {
      sec = m[1]
      continue
    }
    m = l.match(/^## (\d)\./)
    if (m) {
      sec = m[1] === "1" ? null : m[1]
      continue
    }
    if (!sec) continue
    if (/^1-/.test(sec) && /^\| [^-]/.test(l) && !/^\| 날짜 /.test(l))
      counts[sec] = (counts[sec] ?? 0) + 1
    if (sec === "2" && /^\| [^-]/.test(l) && !/^\| 앞 /.test(l))
      counts[sec] = (counts[sec] ?? 0) + 1
    if (/^[3-6]$/.test(sec) && /^- /.test(l))
      counts[sec] = (counts[sec] ?? 0) + 1
  }
  for (const [s, n] of Object.entries(counts))
    expectRange(
      `모음 ${s}`,
      mo
        .filter(({ m }) => m[1] === s)
        .map(({ m, at }) => ({ k: Number(m[2]), at })),
      n,
      "."
    )
  for (const { m, at } of mo)
    if (!(m[1] in counts))
      failures.push(`:${at} 모음 ${m[1]} — 판정-모음.md에 없는 절`)
  notes.push(
    `판정 모음 ${Object.entries(counts)
      .map(([s, n]) => `${s} ${n}`)
      .join(" · ")}`
  )
}

const rel = docPath.startsWith(root + path.sep)
  ? relPath(root, docPath)
  : docPath
if (failures.length) {
  console.error(`쓰는 규칙 문서 검사 실패 ${failures.length}건 — ${rel}`)
  for (const f of failures) console.error(`- ${f}`)
  for (const n of notes) console.error(`  (${n})`)
  process.exit(1)
}
console.log(
  `쓰는 규칙 문서 검사 통과 — ${rel} · 데모 경로 ${used.size}/${slugs.size} · 규칙 35 · 05-사람 ${fiveRows} · 결정 ${decRows} · ${notes.join(" · ")}`
)
