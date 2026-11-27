// 그림 비교의 기준 그림(첫 일 3절 표 12) — 승인한 견본(맨 위 부품-견본.html)을 부품 × 상태 × 밀도 × 테마로 찍는다
// 사용: `pnpm visual:baseline` → research/기준-그림/<번호>-<slug>/<상태>-<밀도>-<테마>.png + 목록.json
//   VISUAL_OUT=<폴더>면 그 폴더에 쓴다(같은 입력이면 바이트가 같은지 두 번 찍어 견줄 때)
// 찍는 법(창 1280 × 800 · 기기 배율 1 · 시계 멈춤 · 움직임 끔 · 글꼴 대기 · 마우스 안 움직임)은 scripts/lib/visual.mjs 머리에 있다
// - 무엇을: 짝 표(research/기준-그림/짝.json)
//   「절」 — 견본의 절(section.sp[data-n]) 하나의 본문(.col)을 통째로 → 상태 이름 「절<절 id>」. 견본에 있는 절은 모두 적혀 있어야 한다(빠지면 1)
//   「짝」 — 절 안의 요소 하나(견본 선택자) → 상태 이름. 우리 쪽 짝이 없어도(우리: null) 기준 그림은 찍는다
// - 밀도는 견본의 셋(기본 촘촘 · 보통 · 넉넉), 테마는 견본의 넷(웹 · 웹 다크 · 어드민 · 어드민 다크). 견본에 없는 조합(폭 360 ·
//   모서리를 테마 기본 밖으로 · 올림 · 초점 · 누름 · 우리 테마 19 가운데 나머지 15)은 찍지 않는다 — 견본이 보여 주지 않는 그림이라 기준이 될 수 없다
// - 견본 선택자가 요소 하나를 가리키지 않으면 실패(1). 찍기 전에 지난 그림(*.png)을 지운다
import {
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
  setSampleCombo,
  sha,
  shot,
} from "./lib/visual.mjs"

const OUT = process.env.VISUAL_OUT
  ? path.resolve(process.env.VISUAL_OUT)
  : BASE_DIR
const { 절: sections, 짝: pairs } = readPairs()
const fail = []

// 지난 그림 지우기 — 이 스크립트가 쓰는 <폴더>/*.png만
mkdirSync(OUT, { recursive: true })
for (const dir of readdirSync(OUT)) {
  const p = path.join(OUT, dir)
  if (!statSync(p).isDirectory()) continue
  for (const f of readdirSync(p))
    if (f.endsWith(".png")) rmSync(path.join(p, f))
}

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
const list = combos()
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

const sorted = Object.fromEntries(
  Object.entries(files).sort(([a], [b]) => a.localeCompare(b))
)
writeFileSync(
  path.join(OUT, MANIFEST),
  JSON.stringify(
    {
      설명: "pnpm visual:baseline이 만든 파일 — 손으로 고치지 않는다. 찍는 법은 scripts/lib/visual.mjs 머리",
      견본: {
        파일: path.basename(SAMPLE_HTML),
        sha256: sha(readFileSync(SAMPLE_HTML)),
      },
      조합: list.map(({ d, t }) => `${d.name}-${t.id}`),
      그림: sorted,
      글: Object.fromEntries(
        Object.entries(texts).sort(([a], [b]) => a.localeCompare(b))
      ),
    },
    null,
    1
  ) + "\n"
)
const bytes = Object.keys(files).reduce(
  (s, f) => s + statSync(path.join(OUT, f)).size,
  0
)
console.log(
  `기준 그림 ${Object.keys(files).length}장 · ${(bytes / 1024 / 1024).toFixed(1)}MB → ${OUT}`
)
if (fail.length) {
  for (const f of fail) console.error(`  - ${f}`)
  console.error(`실패 ${fail.length}건`)
  process.exit(1)
}
