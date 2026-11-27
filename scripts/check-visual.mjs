// 그림 비교 검사(명세 00-공통 10.7 「그림 비교: 견본에서 승인한 모양과」 · 첫 일 3절 표 12) — 짝마다 기준 그림과 우리 쪽 그림을 견준다
// 사용: `pnpm build:review` 뒤 `pnpm check:visual`
//   PARTS=button,select 로 부품(slug)을, DENSITY=촘촘 · THEME=web-light,admin-dark 로 조합을 좁힌다(길면 묶음으로 나눠 돌린다)
//   VISUAL_TMP(기본 OS 임시 폴더/kriedombu-ui-visual)에 <폴더>/<상태>-<밀도>-<테마>.{우리,diff}.png와 결과.json을 남긴다 — 레포 밖.
//   돌 때마다 그 폴더를 비우므로 나눠 돌릴 때는 묶음마다 VISUAL_TMP를 달리 준다
// - 기준: research/기준-그림/(pnpm visual:baseline이 승인한 견본에서 찍은 것) · 짝: research/기준-그림/짝.json(「우리」가 있는 짝만)
// - 찍는 법은 기준 그림과 같다(scripts/lib/visual.mjs 머리). 우리 쪽은 /parts/<slug>?density=&theme=&mode=&radius=
// - 글 맞추기: 우리 요소의 글 마디 · 입력 값 · 자리 글을 견본 것(목록.json 「글」)으로 바꾼 뒤 찍는다 — 수가 같은 갈래만.
//   견본과 견본 앱의 보기 글이 달라 생기는 폭 · 글자 차이를 빼고 모양(상자 · 바탕 · 테두리 · 모서리 · 글꼴 크기 · 색 · 아이콘)을 본다
// - 견줌: 왼쪽 위를 맞춰 겹친 화소 비교(브라우저 캔버스 · 새 의존성 없음 — scripts/lib/visual.mjs comparePng)
//   화소 문턱 PIXEL(기본 0.1 — pixelmatch 기본값과 같은 YIQ 거리) · 다른 화소 비율 문턱 RATIO(기본 0.002) · 크기 차 문턱 SIZE(기본 0px)
//   🔴 RATIO · SIZE는 명세에 근거가 없다(00-공통 10.7은 「견본에서 승인한 모양과」뿐) — 만든 쪽 제안이고 사람이 정할 것. 잰 값(2026-11-28):
//      같은 입력 두 번 = 0(바이트까지 같음) · 같은 모양 짝(1 테두리 단추 · 3 · 8 · 13 오류 칸 · 21 · 51 …) ≤ 0.05% ·
//      가장 작은 실제 차이(69 경고 배지 — 글색만 #7a5212 → #8f662b) 0.55% → 그 사이 0.2%. 크기 차 1px도 모두 실제 차이(75 글 링크 17 → 16)라 0
// - 실패(1): 문턱을 넘은 짝 · 우리 선택자가 요소 하나가 아님 · 기준 그림이 없음. 서버는 scripts/lib/server.mjs가 빈 포트에 띄우고 끈다
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"
import { chromium } from "playwright"

import { startServer } from "./lib/server.mjs"
import {
  BASE_DIR,
  MANIFEST,
  combos,
  comparePng,
  contextOptions,
  fileOf,
  folderOf,
  oursUrl,
  prepare,
  putTexts,
  resetScroll,
  readPairs,
  settle,
  shot,
} from "./lib/visual.mjs"

const TMP = path.resolve(
  process.env.VISUAL_TMP ?? path.join(os.tmpdir(), "kriedombu-ui-visual")
)
const PIXEL = Number(process.env.PIXEL ?? 0.1)
const RATIO = Number(process.env.RATIO ?? 0.002)
const SIZE = Number(process.env.SIZE ?? 0)
const PARTS = process.env.PARTS?.split(",")

const manifestPath = path.join(BASE_DIR, MANIFEST)
if (!existsSync(manifestPath)) {
  console.error(`기준 그림 목록이 없다: ${manifestPath} — pnpm visual:baseline`)
  process.exit(1)
}
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"))
const pairs = readPairs().짝.filter(
  (p) => p.우리 && (!PARTS || PARTS.includes(p.slug))
)
if (PARTS) {
  const known = new Set(readPairs().짝.map((p) => p.slug))
  const unknown = PARTS.filter((s) => !known.has(s))
  if (unknown.length) {
    console.error(`짝 표에 없는 slug: ${unknown.join(", ")}`)
    process.exit(2)
  }
}
const list = combos()
rmSync(TMP, { recursive: true, force: true })
mkdirSync(TMP, { recursive: true })

const srv = await startServer("VISUAL_PORT")
const browser = await chromium.launch()
const cmpPage = await browser.newPage()
const results = []
const fail = []
try {
  for (const { d, t } of list) {
    const ctx = await browser.newContext(contextOptions(t.mode))
    const page = await ctx.newPage()
    const errors = []
    page.on("pageerror", (e) => errors.push(String(e)))
    await prepare(page)
    const slugs = [...new Set(pairs.map((p) => p.slug))]
    for (const slug of slugs) {
      await page.goto(oursUrl(srv.base, slug, d, t))
      await page.waitForLoadState("networkidle")
      await settle(page)
      for (const p of pairs.filter((x) => x.slug === slug)) {
        const folder = folderOf(p.번호, p.slug)
        const name = fileOf(p.상태, d, t)
        const rel = path.join(folder, name)
        const id = `${folder}/${p.상태} ${d.name} ${t.id}`
        if (!manifest.그림[rel]) {
          fail.push(`${id}: 기준 그림이 없다(${rel}) — pnpm visual:baseline`)
          continue
        }
        const loc = page.locator(p.우리)
        const n = await loc.count()
        if (n !== 1) {
          fail.push(`${id}: 우리 선택자가 ${n}개 — ${p.우리}`)
          continue
        }
        const src = manifest.글[`${folder}/${p.상태}`]
        const put = src ? await loc.evaluate(putTexts, src) : []
        await resetScroll(page)
        await settle(page)
        const ours = await shot(loc)
        const base = readFileSync(path.join(BASE_DIR, rel))
        const r = await comparePng(
          cmpPage,
          base.toString("base64"),
          ours.toString("base64"),
          PIXEL
        )
        const dw = r.b[0] - r.a[0]
        const dh = r.b[1] - r.a[1]
        const over =
          r.ratio > RATIO || Math.abs(dw) > SIZE || Math.abs(dh) > SIZE
        const out = path.join(TMP, folder)
        mkdirSync(out, { recursive: true })
        const stem = name.replace(/\.png$/, "")
        writeFileSync(path.join(out, `${stem}.우리.png`), ours)
        writeFileSync(
          path.join(out, `${stem}.diff.png`),
          Buffer.from(r.png, "base64")
        )
        results.push({
          slug: p.slug,
          번호: p.번호,
          상태: p.상태,
          밀도: d.name,
          테마: t.id,
          비율: Number(r.ratio.toFixed(4)),
          견본: r.a,
          우리: r.b,
          글: put,
          넘음: over,
          차이그림: path.join(out, `${stem}.diff.png`),
        })
        if (over) fail.push(id)
      }
    }
    if (errors.length)
      fail.push(...errors.map((e) => `${d.name} ${t.id} 페이지 오류: ${e}`))
    await ctx.close()
    console.log(
      `${d.name} ${t.id}: 누적 ${results.length}장 · 넘음 ${results.filter((r) => r.넘음).length}`
    )
  }
} finally {
  await browser.close()
  srv.stop()
}

writeFileSync(
  path.join(TMP, "결과.json"),
  JSON.stringify({ 문턱: { PIXEL, RATIO, SIZE }, 결과: results }, null, 1)
)
// 짝마다 가장 나쁜 조합 한 줄
const worst = new Map()
for (const r of results) {
  const k = `${r.번호}-${r.slug}/${r.상태}`
  if (!worst.has(k) || worst.get(k).비율 < r.비율) worst.set(k, r)
}
const over = [...worst.entries()].filter(([, r]) =>
  results.some(
    (x) =>
      `${x.번호}-${x.slug}/${x.상태}` === `${r.번호}-${r.slug}/${r.상태}` &&
      x.넘음
  )
)
for (const [k, r] of over)
  console.log(
    `  ${k}  ${(r.비율 * 100).toFixed(2)}%  견본 ${r.견본.join("x")} · 우리 ${r.우리.join("x")}  (${r.밀도} ${r.테마})`
  )
console.log(
  `그림 비교: 짝 ${worst.size} · 장 ${results.length} · 문턱 넘은 짝 ${over.length} · 넘은 장 ${results.filter((r) => r.넘음).length} · 그 밖의 실패 ${fail.length - results.filter((r) => r.넘음).length} → ${TMP}`
)
for (const f of fail.filter((f) => f.includes(":"))) console.error(`  - ${f}`)
process.exit(fail.length ? 1 : 0)
