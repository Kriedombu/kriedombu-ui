// 그림 비교의 기준 그림(첫 일 3절 표 12) — 승인한 견본(맨 위 부품-견본.html)을 부품 × 상태 × 밀도 × 테마로 찍는다
// 사용: `pnpm visual:baseline` → research/기준-그림/<번호>-<slug>/<상태>-<밀도>-<테마>.png + 목록.json
//   VISUAL_OUT=<폴더>면 그 폴더에 쓴다(같은 입력이면 바이트가 같은지 두 번 찍어 견줄 때)
//   DENSITY=촘촘 · THEME=web-light,web-dark 로 조합을 좁히면 그 조합의 그림만 지우고 다시 찍어 목록.json에 합친다(길면 나눠 돌린다)
// 찍는 법(창 1280 × 800 · 기기 배율 1 · 시계 멈춤 · 움직임 끔 · 글꼴 대기 · 마우스 안 움직임)은 scripts/lib/visual.mjs 머리에 있다
// - 무엇을: 짝 표(research/기준-그림/짝.json)
//   「절」 — 견본의 절(section.sp[data-n]) 하나의 본문(.col)을 통째로 → 상태 이름 「절<절 id>」. 견본에 있는 절은 모두 적혀 있어야 한다(빠지면 1)
//   「짝」 — 절 안의 요소 하나(견본 선택자) → 상태 이름. 우리 쪽 짝이 없어도(우리: null) 기준 그림은 찍는다
// - 밀도는 견본의 셋(기본 촘촘 · 보통 · 넉넉), 테마는 견본의 넷(웹 · 웹 다크 · 어드민 · 어드민 다크) · 폭 「넓게」 · 모서리 「테마 기본」.
//   견본에 없는 그림(올림 · 초점 · 누름 · 열린 창 · 우리 테마 19 가운데 뽑은 15)은 찍지 않는다 — 기준이 될 수 없다.
//   견본 위 막대에 있으나 닫힘 기준의 차원(부품 × 상태 × 밀도 × 테마) 밖이라 이번에 찍지 않은 것: 폭 「휴대폰 360」 · 모서리 「기본」 · 「한 단계 둥글게」
// - 견본 선택자가 요소 하나를 가리키지 않으면 실패(1). 찍기 전에 이번 조합의 지난 그림(*-<밀도>-<테마>.png)을 지운다.
//   목록.json에서 짝 표에 없는 그림(이름을 바꾼 상태 등)은 뺀다
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

import {
  BASE_DIR,
  MANIFEST,
  SAMPLE_HTML,
  combos,
  contextOptions,
  fileOf,
  folderOf,
  openSample,
  readPairs,
  readTexts,
  resetScroll,
  setSampleCombo,
  sha,
  shot,
} from "./lib/visual.mjs"

const OUT = process.env.VISUAL_OUT
  ? path.resolve(process.env.VISUAL_OUT)
  : BASE_DIR
const { 절: sections, 짝: pairs } = readPairs()
const fail = []

const list = combos()
const tails = list.map(({ d, t }) => fileOf("", d, t).slice(1))
// 지난 그림 지우기 — 이 스크립트가 쓰는 <폴더>/*-<밀도>-<테마>.png만, 이번 조합만
mkdirSync(OUT, { recursive: true })
for (const dir of readdirSync(OUT)) {
  const p = path.join(OUT, dir)
  if (!statSync(p).isDirectory()) continue
  for (const f of readdirSync(p))
    if (tails.some((x) => f.endsWith(`-${x}`))) rmSync(path.join(p, f))
}
const manifestPath = path.join(OUT, MANIFEST)
const prev = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, "utf8"))
  : { 그림: {}, 글: {} }

const browser = await chromium.launch()
const ctx = await browser.newContext(contextOptions("light"))
const page = await ctx.newPage()
const errors = []
page.on("pageerror", (e) => errors.push(String(e)))
await openSample(page)

// 견본의 절이 짝 표에 모두 있는가(두 방향)
const ids = await page.$$eval("section.sp[data-n]", (s) =>
  s.map((x) => x.dataset.n)
)
for (const id of ids)
  if (!sections.some((s) => s.절 === id))
    fail.push(`견본 절 「${id}」가 짝 표 「절」에 없다`)
for (const s of sections)
  if (!ids.includes(s.절)) fail.push(`짝 표의 절 「${s.절}」가 견본에 없다`)

const files = {}
const texts = {}
for (const { d, t } of list) {
  await setSampleCombo(page, d, t)
  const jobs = [
    ...sections.map((s) => ({
      folder: folderOf(s.번호, s.slug),
      state: `절${s.절}`,
      sel: `section.sp[data-n="${s.절}"] > .col`,
    })),
    ...pairs
      .filter((p) => p.견본)
      .map((p) => ({
        folder: folderOf(p.번호, p.slug),
        state: p.상태,
        sel: p.견본,
      })),
  ]
  for (const j of jobs) {
    const loc = page.locator(j.sel)
    const n = await loc.count()
    if (n !== 1) {
      fail.push(`${j.folder}/${j.state}: 견본 선택자가 ${n}개 — ${j.sel}`)
      continue
    }
    await resetScroll(page)
    const buf = await shot(loc)
    const rel = path.join(j.folder, fileOf(j.state, d, t))
    mkdirSync(path.join(OUT, j.folder), { recursive: true })
    writeFileSync(path.join(OUT, rel), buf)
    files[rel] = {
      w: buf.readUInt32BE(16),
      h: buf.readUInt32BE(20),
      sha256: sha(buf),
    }
    const key = `${j.folder}/${j.state}`
    if (!j.state.startsWith("절") && !texts[key])
      texts[key] = await loc.evaluate(readTexts)
  }
  console.log(
    `${d.name} ${t.id}: ${Object.keys(files).length}장까지(오류 ${fail.length})`
  )
}
await browser.close()
if (errors.length) fail.push(...errors.map((e) => `견본 페이지 오류: ${e}`))

// 목록 합치기 — 이번 조합은 새로, 다른 조합은 지난 것(짝 표에 남은 상태 · 파일이 있는 것만)
// 파일 이름처럼 공백을 뺀 「<폴더>/<상태>」(절 「10+ · 11+」 → 「절10+·11+」)
const wanted = new Set(
  [
    ...sections.map((s) => `${folderOf(s.번호, s.slug)}/절${s.절}`),
    ...pairs
      .filter((p) => p.견본)
      .map((p) => `${folderOf(p.번호, p.slug)}/${p.상태}`),
  ].map((k) => k.replace(/\s+/g, ""))
)
const all = { ...files }
for (const [rel, v] of Object.entries(prev.그림 ?? {})) {
  if (all[rel] || tails.some((x) => rel.endsWith(`-${x}`))) continue
  const state = rel.replace(/-(촘촘|보통|넉넉)-[a-z]+-[a-z]+\.png$/, "")
  if (wanted.has(state) && existsSync(path.join(OUT, rel))) all[rel] = v
}
const sorted = Object.fromEntries(
  Object.entries(all).sort(([a], [b]) => a.localeCompare(b))
)
const allTexts = { ...prev.글, ...texts }
for (const k of Object.keys(allTexts))
  if (!wanted.has(k.replace(/\s+/g, ""))) delete allTexts[k]
const done = new Set(
  Object.keys(sorted).map((rel) =>
    rel.replace(/^.*-((촘촘|보통|넉넉)-[a-z]+-[a-z]+)\.png$/, "$1")
  )
)
writeFileSync(
  manifestPath,
  JSON.stringify(
    {
      설명: "pnpm visual:baseline이 만든 파일 — 손으로 고치지 않는다. 찍는 법은 scripts/lib/visual.mjs 머리",
      견본: {
        파일: path.basename(SAMPLE_HTML),
        sha256: sha(readFileSync(SAMPLE_HTML)),
      },
      조합: [...done].sort(),
      그림: sorted,
      글: Object.fromEntries(
        Object.entries(allTexts).sort(([a], [b]) => a.localeCompare(b))
      ),
    },
    null,
    1
  ) + "\n"
)
const bytes = Object.keys(sorted).reduce(
  (s, f) => s + statSync(path.join(OUT, f)).size,
  0
)
console.log(
  `이번 ${Object.keys(files).length}장 · 목록 전체 ${Object.keys(sorted).length}장 · ${(bytes / 1024 / 1024).toFixed(1)}MB → ${OUT}`
)
if (fail.length) {
  for (const f of fail) console.error(`  - ${f}`)
  console.error(`실패 ${fail.length}건`)
  process.exit(1)
}
