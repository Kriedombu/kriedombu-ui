// 브라우저 점검 표 · 시계 표 검사(W1-첫일 :81 · :30) — docs/점검-표.json이 실물과 맞는지 보고 docs/점검-표.md · docs/시계-표.md를 만든다
//   원문: 팩토리 guides/수주-워크플로.md 「브라우저 점검 목록」(:215-245) · :98 「새 화면 · 기능마다 … 해당 항목을 골라 표시하고 흐름을 붙인다」
//   결정 96 「브라우저 점검 17은 모두 표에 올리고 해당 없음은 이유」 · 결정 97 ④ 「앱 쪽 항목은 뺀다」(표에는 「결정 97로 뺌」으로 남김)
// 보는 것
//   ① 행 = 컴포넌트 목차(app/(kui)/parts/_registry)의 페이지 전부 + 샘플 화면 레지스트리(registry.ts)의 화면 · 템플릿 전부 — 빠진 것 · 남는 것 · 두 번
//   ② 셀 = 행마다 항목 1-17이 하나씩(행에 없으면 항목의 기본 셀) — 종류는 검사 · 해당 없음 · 결정 97 · W2 넷 가운데 하나.
//      해당 없음 · 결정 97 · W2는 이유가 있고, 결정 97은 앱 쪽 · 섞임 항목에만, 검사는 검사한 것(테스트 · 판정 행 · 게이트 단계)이 하나 이상
//   ③ 검사한 것이 실물에 있다 — 테스트(tests/parts · tests/screens의 페이지 · 이름 — 모듈을 import해 확인하고 파일:줄을 찾는다) ·
//      판정 행(docs/판정-표.json의 id — 「해당 없음」 · 「결정 97로 뺌」 행은 검사로 세지 않는다) · 게이트 단계(파일에 그 글이 있는 줄)
//   ④ 테스트가 있는데 표가 모른다 — 테스트 이름에 항목의 낱말(REVERSE)이 든 테스트는 그 페이지 그 항목 셀에 있어야 한다(「빼는 테스트」에 이유를 적은 것은 뺌)
//   ⑤ 시계 표 — 행마다 코드의 값(파일에 그 글)과 검사하는 테스트 · 판정 행이 있다
//   ⑥ docs/점검-표.md · docs/시계-표.md가 지금 만든 것과 같다(파일:줄이 밀리면 다시 만든다)
//   ⑦ 판정 표(docs/판정-표.json)의 형식 — 컴포넌트 페이지마다 종류 넷(가장자리 · 동시 요청 · 시간 · 기준 주소) · 줄마다 칸(tests/judgement.mjs checkShape).
//      check:judgement(브라우저 단계)에서야 걸리던 것을 커밋 전에 — 새 컴포넌트 셋(gantt · date-range-picker · conversation)이 행 없이 판을 낸 일(2026-12-20)
// 사용: `pnpm check:checklist`(서버 없이 돈다) · 고친 뒤 `node scripts/check-checklist.mjs --write`로 두 문서를 다시 쓴다
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

import { parts, screens } from "./lib/paths.mjs"
import { checkShape, loadTable } from "../tests/judgement.mjs"

const root = path.resolve(import.meta.dirname, "..")
const DATA = process.env.CHECKLIST_FILE ?? "docs/점검-표.json"
const OUT = "docs/점검-표.md"
const CLOCK_OUT = "docs/시계-표.md"
const WRITE = process.argv.includes("--write")
const data = JSON.parse(readFileSync(path.resolve(root, DATA), "utf8"))
const failures = []
const fail = (m) => failures.push(m)

/** 테스트 이름에 이 낱말이 들면 그 페이지의 그 항목 셀에 그 테스트가 있어야 한다 */
const REVERSE = {
  2: /새로고침|새로 고침/,
  4: /새 탭|⌘|Ctrl|플랫폼 키|보조 키/,
  5: /조합|한글 자판/,
  8: /다른 탭/,
  10: /시간대|서머타임/,
  14: /하이드레이션 전|자바스크립트/,
}
const KINDS = ["검사", "해당 없음", "결정 97", "W2"]

// ── 테스트 모듈(페이지 · 이름 → 파일:줄) ──
const tests = new Map()
for (const dir of ["tests/parts", "tests/screens"]) {
  for (const f of readdirSync(path.join(root, dir))
    .filter((n) => n.endsWith(".mjs") && !n.startsWith("_"))
    .sort()) {
    const file = `${dir}/${f}`
    const src = readFileSync(path.join(root, file), "utf8").split("\n")
    const mod = await import(pathToFileURL(path.join(root, file)).href)
    for (const s of [mod.default].flat())
      for (const name of Object.keys(s.tests)) {
        const at = src.findIndex((l) => l.includes(JSON.stringify(name)))
        tests.set(`${s.slug}\n${name}`, {
          slug: s.slug,
          name,
          file,
          line: at + 1,
        })
      }
  }
}
// ── 판정 표 ──
const jFile = "docs/판정-표.json"
const jLines = readFileSync(path.join(root, jFile), "utf8").split("\n")
const judgement = new Map(
  JSON.parse(jLines.join("\n")).줄.map((r) => [r.id, r])
)
const fileCache = new Map()
const linesOf = (f) => {
  if (!fileCache.has(f))
    fileCache.set(
      f,
      existsSync(path.join(root, f))
        ? readFileSync(path.join(root, f), "utf8").split("\n")
        : null
    )
  return fileCache.get(f)
}

/** 검사한 것 하나 → { 글, 자리 } (없으면 실패를 적고 null) */
function resolve(ref, where) {
  if (ref.테스트) {
    const t = tests.get(`${ref.테스트}\n${ref.이름}`)
    if (!t) {
      fail(`${where} — 테스트 「${ref.테스트} · ${ref.이름}」이 tests/에 없음`)
      return null
    }
    if (!t.line) {
      fail(`${where} — 테스트 「${ref.이름}」의 줄을 ${t.file}에서 찾지 못함`)
      return null
    }
    return {
      글: `check:parts ${t.slug} 「${t.name}」`,
      자리: `${t.file}:${t.line}`,
    }
  }
  if (ref.판정) {
    const r = judgement.get(ref.판정)
    const at = jLines.findIndex((l) => l.includes(`"id": "${ref.판정}"`))
    if (!r || at < 0) {
      fail(`${where} — 판정 행 ${ref.판정}이 ${jFile}에 없음`)
      return null
    }
    if (/^(해당 없음|결정 97로 뺌)/.test(r.기대))
      fail(
        `${where} — 판정 행 ${ref.판정}은 「${r.기대.slice(0, 12)}…」라 검사한 것이 아님`
      )
    return {
      글: `check:judgement ${ref.판정} 「${r.요청.slice(0, 40)}」`,
      자리: `${jFile}:${at + 1}`,
    }
  }
  if (ref.단계) {
    const L = linesOf(ref.파일)
    const at = L ? L.findIndex((l) => l.includes(ref.글)) : -1
    if (at < 0) {
      fail(`${where} — 「${ref.단계}」의 글 「${ref.글}」이 ${ref.파일}에 없음`)
      return null
    }
    return { 글: ref.단계, 자리: `${ref.파일}:${at + 1}` }
  }
  fail(`${where} — 검사한 것의 형식을 모름 ${JSON.stringify(ref)}`)
  return null
}

// ── ① 행 ──
const rows = [
  ...parts().map((p) => ({
    slug: p.slug,
    label: `${p.no} ${p.name}`,
    kind: "컴포넌트",
  })),
  ...screens().map((s) => ({
    slug: s.slug,
    label: `${s.no} ${s.title}`,
    kind: "화면",
  })),
]
const known = new Set(rows.map((r) => r.slug))
for (const s of Object.keys(data.줄))
  if (!known.has(s))
    fail(`행 ${s} — 컴포넌트 목록 · 샘플 화면 레지스트리에 없음`)
for (const r of rows)
  if (!data.줄[r.slug]) fail(`행 ${r.slug}(${r.label}) — 표에 없음`)

// ── ② · ③ 셀 ──
const items = data.항목
if (items.length !== 17 || items.some((it, i) => it.번호 !== i + 1))
  fail(
    `항목은 1-17이 차례로 하나씩이어야 함(지금 ${items.map((i) => i.번호).join(",")})`
  )
const cells = new Map() // slug → [17 cells(펼침)]
for (const r of rows) {
  const own = data.줄[r.slug] ?? {}
  for (const k of Object.keys(own))
    if (!(Number(k) >= 1 && Number(k) <= 17)) fail(`${r.slug} — 없는 항목 ${k}`)
  const out = items.map((it) => {
    const where = `${r.slug} 항목 ${it.번호}`
    const base = own[it.번호] ?? it.기본?.[r.kind]
    if (!base) {
      fail(`${where} — 셀이 없음(행에도 항목 기본에도)`)
      return null
    }
    const cell = { ...base }
    if (!KINDS.includes(cell.칸)) fail(`${where} — 종류 「${cell.칸}」`)
    if (cell.칸 !== "검사" && !cell.이유)
      fail(`${where} — ${cell.칸}의 이유가 없음`)
    if (cell.칸 === "결정 97" && it.갈래 === "컴포넌트 품질")
      fail(
        `${where} — 컴포넌트 품질 항목은 결정 97로 빼지 않음(레포 CLAUDE.md)`
      )
    const refs = [
      ...(cell.칸 === "검사" ? (it.공통?.[r.kind] ?? []) : []),
      ...(cell.재는 ?? []),
    ]
    cell.잰 = refs.map((x) => resolve(x, where)).filter(Boolean)
    if (cell.칸 === "검사" && !cell.잰.length)
      fail(`${where} — 검사인데 잰 것이 없음`)
    if (it.사람 && cell.칸 === "검사" && cell.사람 === undefined)
      cell.사람 = it.사람
    if (cell.칸 === "W2" && !cell.사람) cell.사람 = cell.이유
    return cell
  })
  cells.set(r.slug, out)
}

// ── ④ 테스트가 있는데 표가 모른다 ──
const skipped = new Set(
  (data.빼는테스트 ?? []).map((x) => `${x.항목}\n${x.쪽}\n${x.이름}`)
)
for (const x of data.빼는테스트 ?? []) {
  if (!tests.has(`${x.쪽}\n${x.이름}`))
    fail(`빼는 테스트 「${x.쪽} · ${x.이름}」이 없음`)
  if (!x.이유) fail(`빼는 테스트 「${x.이름}」에 이유가 없음`)
}
for (const t of tests.values()) {
  if (!known.has(t.slug)) continue
  for (const [n, re] of Object.entries(REVERSE)) {
    if (!re.test(t.name) || skipped.has(`${n}\n${t.slug}\n${t.name}`)) continue
    const c = cells.get(t.slug)?.[Number(n) - 1]
    const cited = (c?.재는 ?? []).some(
      (x) => x.테스트 === t.slug && x.이름 === t.name
    )
    if (!cited)
      fail(
        `${t.slug} 항목 ${n} — 테스트 「${t.name}」(${t.file}:${t.line})이 표에 없음(셀은 ${c?.칸 ?? "없음"}) — 셀에 더하거나 「빼는테스트」에 이유`
      )
  }
}

// ── ⑤ 시계 표 ──
const clock = (data.시계 ?? []).map((c, i) => {
  const where = `시계 ${i + 1} ${c.컴포넌트}`
  for (const k of ["컴포넌트", "값", "재는 쪽", "근거"])
    if (!c[k]) fail(`${where} — ${k}가 없음`)
  const code = (c.코드 ?? []).map((x) =>
    resolve({ 단계: "코드", 파일: x.파일, 글: x.글 }, where)
  )
  const tested = (c.재는 ?? []).map((x) => resolve(x, where)).filter(Boolean)
  if (c["재는 쪽"] === "컴포넌트" && !code.filter(Boolean).length)
    fail(`${where} — 컴포넌트가 검사하는 값인데 코드 위치가 없음`)
  if (!tested.length) fail(`${where} — 그 값을 재는 테스트가 없음`)
  return { ...c, 코드자리: code.filter(Boolean), 잰: tested }
})

// ── 문서 만들기 ──
const S = { 검사: "검", "해당 없음": "없음", "결정 97": "97", W2: "W2" }
const short = (c) => (c.칸 === "검사" && c.사람 ? "검 · W2" : S[c.칸])
const refText = (z) => `${z.글} — \`${z.자리}\``
const count = (n) => {
  const o = { 검사: 0, "해당 없음": 0, "결정 97": 0, W2: 0, 사람: 0 }
  for (const r of rows) {
    const c = cells.get(r.slug)[n - 1]
    if (!c) continue
    o[c.칸]++
    if (c.사람) o.사람++
  }
  return o
}
const md = []
md.push(
  "# 브라우저 점검 표 — 컴포넌트 · 샘플 화면마다 17항목",
  "",
  "- 프로젝트: `kriedombu-ui`",
  `- 원본: \`${DATA}\` — 이 문서는 \`node scripts/check-checklist.mjs --write\`가 만든다(손으로 고치지 않는다). \`pnpm check:checklist\`가 표와 실물(테스트 · 판정 행 · 게이트 단계 · 컴포넌트 목록 · 샘플 화면 레지스트리)을 대조한다`,
  ...data.원문.map((l) => `- 원문: ${l}`),
  "- 셀: **검** = 검사가 있다(파일:줄) · **없음** = 해당 없음(이유) · **97** = 결정 97로 뺌(앱 쪽 · 이유) · **W2** = 사람이 할 일 — W2 수동 테스트(검 · W2는 자동 검사와 사람이 할 일이 함께)",
  "- W7: 이 표의 셀에는 없다 — 「배포 뒤」 다섯 행과 「W7 배포 전 엔진 셋으로 한 번」은 맨 아래 「더하는 것」",
  ""
)
md.push(
  "## 1. 항목 17(원문 그대로)",
  "",
  "| # | 상황 | 깨지는 모습 | 보는 방법 | 원문 | 종류 |",
  "| --- | --- | --- | --- | --- | --- |"
)
for (const it of items)
  md.push(
    `| ${it.번호} | ${it.상황} | ${it["깨지는 모습"]} | ${it["보는 방법"]} | ${it["원문 줄"]} | ${it.갈래} |`
  )
md.push(
  "",
  "종류 — 컴포넌트 품질: 모든 행에서 검사하거나 이유로 해당 없음 · 앱 쪽: 서버 · 로그인 · 앱 흐름이라 결정 97로 뺌 · 섞임: 컴포넌트가 맡는 부분은 검사하고 앱 흐름 부분은 결정 97 · 사람: W2 수동 테스트",
  "",
  "## 2. 셈",
  "",
  `행 ${rows.length}(컴포넌트 페이지 ${rows.filter((r) => r.kind === "컴포넌트").length} · 샘플 화면 · 템플릿 ${rows.filter((r) => r.kind === "화면").length}) × 항목 17 = 셀 ${rows.length * 17}`,
  "",
  "| # | 검사 | 해당 없음 | 결정 97로 뺌 | W2(종류) | 사람이 할 일이 있는 셀(W2 수동 테스트) |",
  "| --- | --- | --- | --- | --- | --- |"
)
const tot = { 검사: 0, "해당 없음": 0, "결정 97": 0, W2: 0, 사람: 0 }
for (const it of items) {
  const o = count(it.번호)
  for (const k of Object.keys(tot)) tot[k] += o[k]
  md.push(
    `| ${it.번호} | ${o.검사} | ${o["해당 없음"]} | ${o["결정 97"]} | ${o.W2} | ${o.사람} |`
  )
}
md.push(
  `| 합 | ${tot.검사} | ${tot["해당 없음"]} | ${tot["결정 97"]} | ${tot.W2} | ${tot.사람} |`,
  ""
)
md.push(
  "## 3. 한눈 표",
  "",
  `| 행 | ${items.map((i) => i.번호).join(" | ")} |`,
  `| --- | ${items.map(() => "---").join(" | ")} |`
)
for (const r of rows)
  md.push(
    `| ${r.label} \`${r.slug}\` | ${cells
      .get(r.slug)
      .map((c) => (c ? short(c) : "?"))
      .join(" | ")} |`
  )
md.push("", "## 4. 항목마다", "")
for (const it of items) {
  md.push(
    `### ${it.번호}. ${it.상황}`,
    "",
    `보는 방법(원문): ${it["보는 방법"]} · 종류: ${it.갈래}${it.사람 ? ` · 사람이 할 일: ${it.사람}` : ""}`,
    ""
  )
  const by = { 검사: [], "해당 없음": new Map(), "결정 97": new Map(), W2: [] }
  for (const r of rows) {
    const c = cells.get(r.slug)[it.번호 - 1]
    if (!c) continue
    if (c.칸 === "검사" || c.칸 === "W2") by[c.칸].push([r, c])
    else {
      const m = by[c.칸]
      m.set(c.이유, [...(m.get(c.이유) ?? []), r])
    }
  }
  if (by.검사.length) {
    md.push("검사", "")
    for (const [r, c] of by.검사)
      md.push(
        `- ${r.label} \`${r.slug}\`${c.이유 ? ` — ${c.이유}` : ""}${c.사람 && c.사람 !== it.사람 ? ` · 사람 몫: ${c.사람}` : ""}`,
        ...c.잰.map((z) => `  - ${refText(z)}`)
      )
    md.push("")
  }
  if (by.W2.length) {
    md.push("W2 손 테스트", "")
    for (const [r, c] of by.W2)
      md.push(
        `- ${r.label} \`${r.slug}\` — ${c.이유}`,
        ...c.잰.map((z) => `  - 자동 검사: ${refText(z)}`)
      )
    md.push("")
  }
  for (const k of ["해당 없음", "결정 97"])
    for (const [why, rs] of by[k])
      md.push(
        `${k === "해당 없음" ? "해당 없음" : "결정 97로 뺌"} — ${why}: ${rs.map((r) => `\`${r.slug}\``).join(" · ")}`,
        ""
      )
}
md.push(
  "## 5. 더하는 것 — 「로그인을 붙이면」 · 「배포 뒤」 · W7 배포 전",
  "",
  "| 원문 | 무엇 | 셀 | 이유 · 언제 |",
  "| --- | --- | --- | --- |"
)
for (const x of data.더하는것)
  md.push(`| ${x["원문 줄"]} | ${x.무엇} | ${x.칸} | ${x.이유} |`)
md.push(
  "",
  "## 6. 빼는 테스트 — 항목 낱말이 들었지만 그 항목을 재는 테스트가 아닌 것",
  "",
  "| 항목 | 페이지 | 테스트 | 이유 |",
  "| --- | --- | --- | --- |"
)
for (const x of data.빼는테스트 ?? []) {
  const t = tests.get(`${x.쪽}\n${x.이름}`)
  md.push(
    `| ${x.항목} | \`${x.쪽}\` | 「${x.이름}」 \`${t ? `${t.file}:${t.line}` : "?"}\` | ${x.이유} |`
  )
}
md.push("")

const cmd = []
cmd.push(
  "# 시계 표 — 시계를 쓰는 컴포넌트(W1-첫일 :30 여쭐 것 8)",
  "",
  "- 프로젝트: `kriedombu-ui`",
  `- 원본: \`${DATA}\`의 「시계」 — \`node scripts/check-checklist.mjs --write\`가 만든다. \`pnpm check:checklist\`가 코드의 값 · 잰 테스트가 있는지 본다`,
  "- 원문: 수주-워크플로 :95 「시간 규칙의 계산 시점(조회 때 · 하루 시작 작업)을 정한다」 · W1-첫일 :30 「시계를 쓰는 컴포넌트 표로 정한다 … 남은 날 · 안내 밴드의 시각은 앱이 준다. 하루 시작 작업은 둘 것이 없다고 적는다」",
  "- 맞춘 곳: `docs/판정-표.json` 갈래 「시간」(127줄) · `docs/명세/05-정한-것.md` 「컴포넌트 동작 판정 표」의 「시간 줄을 재는 시계」 줄",
  "",
  "## 계산 시점",
  "",
  ...data.시계머리.map((l) => `- ${l}`),
  "",
  "## 표",
  "",
  "| # | 컴포넌트 | 값 | 검사하는 쪽 | 시계 | 근거 명세 | 코드 | 검사하는 테스트 |",
  "| --- | --- | --- | --- | --- | --- | --- | --- |"
)
clock.forEach((c, i) =>
  cmd.push(
    `| ${i + 1} | ${c.컴포넌트} | ${c.값} | ${c["재는 쪽"]} | ${c.시계 ?? ""} | ${c.근거} | ${c.코드자리.map((z) => `\`${z.자리}\``).join(" · ") || "—"} | ${c.잰.map(refText).join("<br>")} |`
  )
)
cmd.push("")

const mdText = md.join("\n")
const clockText = cmd.join("\n")
if (WRITE && !failures.length) {
  writeFileSync(path.join(root, OUT), mdText)
  writeFileSync(path.join(root, CLOCK_OUT), clockText)
} else if (!WRITE) {
  for (const [f, t] of [
    [OUT, mdText],
    [CLOCK_OUT, clockText],
  ]) {
    const now = existsSync(path.join(root, f))
      ? readFileSync(path.join(root, f), "utf8")
      : null
    if (now !== t)
      fail(
        `${f}이 지금 만든 것과 다름 — node scripts/check-checklist.mjs --write`
      )
  }
}

// ⑦ 판정 표 형식(브라우저 없이)
{
  const slugs = parts().map((p) => p.slug)
  for (const e of checkShape(loadTable(), slugs)) fail(`판정 표 — ${e}`)
}

if (failures.length) {
  console.error(
    `점검 표 검사 실패 ${failures.length}건\n- ${failures.slice(0, 80).join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `점검 표 검사 통과 — 행 ${rows.length} × 항목 17 · 검사 ${tot.검사} · 해당 없음 ${tot["해당 없음"]} · 결정 97 ${tot["결정 97"]} · W2 ${tot.W2}(사람이 할 일 셀 ${tot.사람}) · 시계 ${clock.length}행${WRITE ? " — 문서를 다시 씀" : ""}`
)
