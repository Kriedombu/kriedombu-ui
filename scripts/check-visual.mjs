// 그림 비교 검사(명세 00-공통 10.7 「그림 비교: 견본에서 승인한 모양과」 · 첫 일 3절 표 12) — 짝마다 기준 그림과 우리 쪽 그림을 견준다
// 사용: `pnpm build:review` 뒤 `pnpm check:visual`
//   ① 기준 굽기: 레포의 부품-견본.html에서 기준 그림을 다시 찍는다(VISUAL_TMP/기준 — 레포 밖. 기준 PNG는 커밋하지 않는다 · 05 2026-11-28)
//   ② 기준 대조: 다시 찍은 그림이 커밋한 sha256 목록(research/기준-그림/기준.sha256.json)과 바이트까지 같은가 — 다르면 「기준이 흔들림」(1)이고 견주지 않는다
//   ③ 견줌: 짝 표(research/기준-그림/짝.json — 「우리」가 있는 짝만)마다 우리 쪽을 같은 조합으로 찍어 기준과 견준다
//   조합 48 = 밀도 3 × 테마 4 × 폭 2(넓게 · 휴대폰 360) × 모서리 2(기본 · 한 단계 둥글게) — scripts/lib/visual.mjs 머리
//   좁히기(길면 묶음으로 나눠 돌린다 — 한 묶음 600초 안): PARTS=button,select(부품 slug — 그 짝의 기준만 굽고 대조) ·
//   DENSITY=촘촘 · THEME=web-light,admin-dark · WIDTH=360 · RADIUS=base · COMBOS=1-8(48 조합 순서의 구간) · VISUAL_PART=2/4(일감 목록의 토막) · VISUAL_JOBS=4(동시 페이지 수) · VISUAL_SPLIT=4(기준 굽기 · 견줌에서 한 조합을 나누는 토막 수)
//   VISUAL_TMP(기본 OS 임시 폴더/kriedombu-ui-visual)에 기준/ · <폴더>/<상태>-<조합>.{우리,diff}.png · 결과.json을 남긴다 —
//   돌 때마다 그 폴더를 비우므로 나눠 돌릴 때는 묶음마다 VISUAL_TMP를 달리 준다
// - 찍는 법은 기준 그림과 같다(scripts/lib/visual.mjs 머리). 우리 쪽은 /parts/<slug>?density=&theme=&mode=&radius= + 폭 CSS
//   우리 요소는 견본 요소가 찍기 전에 놓였던 소수 자리(굽기가 잰 fracs)에 놓고 찍는다(visual.mjs placeAt — 견본만 .5 자리면 글자 래스터가 달랐다)
// - 글 맞추기: 우리 요소의 글 마디 · 입력 값 · 자리 글을 견본 것(굽기에서 읽은 글)으로 바꾼 뒤 찍는다 — 수가 같은 갈래만.
//   견본과 견본 앱의 보기 글이 달라 생기는 폭 · 글자 차이를 빼고 모양(상자 · 바탕 · 테두리 · 모서리 · 글꼴 크기 · 색 · 아이콘)을 본다
// - 견줌: 왼쪽 위를 맞춰 겹친 화소 비교(브라우저 캔버스 · 새 의존성 없음 — scripts/lib/visual.mjs comparePng)
//   화소 문턱 PIXEL(기본 0.1 — pixelmatch 기본값과 같은 YIQ 거리) · 다른 화소 비율 문턱 RATIO(기본 0.002) · 크기 차 문턱 SIZE(기본 0px)
//   🔴 RATIO · SIZE는 명세에 근거가 없다(00-공통 10.7은 「견본에서 승인한 모양과」뿐) — 만든 쪽 제안이고 사람이 정할 것. 잰 값(2026-11-28):
//      같은 입력 두 번 = 0(바이트까지 같음) · 같은 모양 짝(1 테두리 단추 · 3 · 8 · 13 오류 칸 · 21 · 51 …) ≤ 0.05% ·
//      가장 작은 실제 차이(69 경고 배지 — 글색만 #7a5212 → #8f662b) 0.55% → 그 사이 0.2%. 크기 차 1px도 모두 실제 차이(75 글 링크 17 → 16)라 0
// - 판정된 차이 목록(research/기준-그림/판정된-차이.json · scripts/lib/visual-judged.mjs 머리 · 05 「그림 비교 판정된 차이」 [권고]):
//   문턱을 넘은 장은 목록과 대조한다 — ① 목록에 없는 짝 · 조합 ② 목록보다 커진 비율 · 화소(허용 TOL_PX) · 달라진 크기 차
//   ③ 목록에 있는데 이제 문턱 안(목록에서 걷을 줄)이면 실패. 목록대로 넘은 장은 실패가 아니고 「판정된 차이」로 늘 찍는다.
//   목록은 손으로 적지 않는다 — `node scripts/visual-judged.mjs <VISUAL_TMP 폴더…>`가 돌린 결과로 다시 쓴다
// - 실패(1): 기준이 흔들림 · 견본 찍기 실패 · 목록과 다른 장(위 ① · ② · ③) · 목록 꼴이 틀림 · 우리 선택자가 요소 하나가 아님.
//   서버는 scripts/lib/server.mjs가 빈 포트에 띄우고 끈다
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { chromium } from "playwright"

import { startServer } from "./lib/server.mjs"
import { bake, partJobs, reportVerify, verify } from "./lib/visual-bake.mjs"
import {
  JOBS,
  SHOT_TIMEOUT,
  SPLIT,
  comboKey,
  combos,
  comparePng,
  contextOptions,
  launchOptions,
  fileOf,
  folderOf,
  oursUrl,
  prepare,
  putTexts,
  readPairs,
  resetScroll,
  runPool,
  settle,
  shot,
  widthCss,
} from "./lib/visual.mjs"
import {
  CLASSES,
  TOL_PX,
  countByClass,
  judge,
  keyOf,
  readJudged,
} from "./lib/visual-judged.mjs"

const TMP = path.resolve(
  process.env.VISUAL_TMP ?? path.join(os.tmpdir(), "kriedombu-ui-visual")
)
const BASE_OUT = path.join(TMP, "기준")
const PIXEL = Number(process.env.PIXEL ?? 0.1)
const RATIO = Number(process.env.RATIO ?? 0.002)
const SIZE = Number(process.env.SIZE ?? 0)
const PARTS = process.env.PARTS?.split(",").filter(Boolean)

// VISUAL_PART(기준 굽기의 일감 토막)면 그 토막에 든 짝만 견준다
const inPart = new Set(partJobs(PARTS).map((j) => `${j.folder}/${j.state}`))
const pairs = readPairs().짝.filter(
  (p) =>
    p.우리 &&
    (!PARTS || PARTS.includes(p.slug)) &&
    inPart.has(`${folderOf(p.번호, p.slug)}/${p.상태}`)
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
// 판정된 차이 목록 — 없거나 꼴이 틀리면 견주기 전에 멈춘다(처음 만들 때는 「차이: []」인 목록으로 돌린다 — 넘은 장이 모두 목록 밖)
const judged = readJudged(readPairs().짝)
if (judged.problems.length) {
  for (const p of judged.problems) console.error(`  - ${p}`)
  console.error(`판정된 차이 목록의 꼴이 틀렸다(${judged.problems.length}건)`)
  process.exit(1)
}
rmSync(TMP, { recursive: true, force: true })
mkdirSync(TMP, { recursive: true })
const t0 = Date.now()

// ① 기준 굽기 ② 대조
console.log(`그림 비교: 조합 ${list.length} · 페이지 ${JOBS} → ${TMP}`)
const b = await bake({ out: BASE_OUT, list, slugs: PARTS })
const nBase = Object.keys(b.files).length
console.log(`기준 굽기: ${nBase}장 · ${(b.ms / 1000).toFixed(0)}초`)
const v = verify({ files: b.files, list, slugs: PARTS })
reportVerify(v, nBase)
if (b.fail.length || !v.ok) {
  for (const f of b.fail) console.error(`  - ${f}`)
  console.error("기준이 승인한 것과 같지 않아 견주지 않는다")
  process.exit(1)
}

// ③ 견줌
const t1 = Date.now()
const srv = await startServer("VISUAL_PORT")
const browser = await chromium.launch(launchOptions())
const fail = []
let results = []
try {
  // 견줌도 조합마다 부품(slug)을 SPLIT 토막으로 나눠 토막마다 새 페이지가 맡는다
  const allSlugs = [...new Set(pairs.map((p) => p.slug))]
  const size = Math.ceil(allSlugs.length / SPLIT)
  const units = list.flatMap((c) =>
    Array.from({ length: SPLIT }, (_, k) => ({
      c,
      slugs: allSlugs.slice(k * size, (k + 1) * size),
    })).filter((u) => u.slugs.length)
  )
  const per = await runPool(units, JOBS, async ({ c, slugs }) => {
    const ctx = await browser.newContext(contextOptions(c.t.mode))
    const page = await ctx.newPage()
    const cmpPage = await browser.newPage()
    page.setDefaultTimeout(SHOT_TIMEOUT)
    cmpPage.setDefaultTimeout(SHOT_TIMEOUT)
    const errors = []
    const rs = []
    const cf = []
    page.on("pageerror", (e) => errors.push(String(e)))
    await prepare(page, widthCss(c.w))
    for (const slug of slugs) {
      await page.goto(oursUrl(srv.base, slug, c))
      await page.waitForLoadState("networkidle")
      await settle(page)
      for (const p of pairs.filter((x) => x.slug === slug)) {
        const folder = folderOf(p.번호, p.slug)
        const name = fileOf(p.상태, c)
        const rel = path.join(folder, name)
        const id = `${folder}/${p.상태} ${comboKey(c)}`
        if (!b.files[rel]) {
          cf.push(`${id}: 기준 그림이 없다(${rel})`)
          continue
        }
        const loc = page.locator(p.우리)
        const n = await loc.count()
        if (n !== 1) {
          cf.push(`${id}: 우리 선택자가 ${n}개 — ${p.우리}`)
          continue
        }
        // 보임이 갈린 짝 — 견본이 이 조합에서 감춘 요소(「안 보임」)와 우리 요소의 보임을 견준다(같으면 통과 · 다르면 넘음)
        const baseHidden = !!b.files[rel].안보임
        const oursShown = await loc.isVisible()
        if (baseHidden || !oursShown) {
          const box = oursShown ? await loc.boundingBox() : null
          const over = baseHidden === oursShown
          rs.push({
            slug: p.slug,
            번호: p.번호,
            상태: p.상태,
            밀도: c.d.name,
            테마: c.t.id,
            폭: c.w.id,
            모서리: c.r.id,
            비율: over ? 1 : 0,
            화소: null,
            견본: baseHidden ? [0, 0] : [b.files[rel].w, b.files[rel].h],
            우리: box
              ? [Math.round(box.width), Math.round(box.height)]
              : [0, 0],
            보임: { 견본: !baseHidden, 우리: oursShown },
            글: [],
            넘음: over,
            차이그림: null,
          })
          continue
        }
        const src = b.texts[`${folder}/${p.상태}`]
        const put = src ? await loc.evaluate(putTexts, src) : []
        await resetScroll(page)
        await settle(page)
        const ours = await shot(loc, { frac: b.fracs[rel] })
        const base = readFileSync(path.join(BASE_OUT, rel))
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
        rs.push({
          slug: p.slug,
          번호: p.번호,
          상태: p.상태,
          밀도: c.d.name,
          테마: c.t.id,
          폭: c.w.id,
          모서리: c.r.id,
          비율: Number(r.ratio.toFixed(6)),
          화소: r.diff,
          견본: r.a,
          우리: r.b,
          글: put,
          넘음: over,
          차이그림: path.join(out, `${stem}.diff.png`),
        })
      }
    }
    if (errors.length)
      cf.push(...errors.map((e) => `${comboKey(c)} 페이지 오류: ${e}`))
    await ctx.close()
    await cmpPage.close()
    console.log(
      `  견줌 ${comboKey(c)}: ${rs.length}장 · 넘음 ${rs.filter((r) => r.넘음).length}`
    )
    return { rs, cf }
  })
  for (const x of per) {
    results = results.concat(x.rs)
    fail.push(...x.cf)
  }
} finally {
  await browser.close()
  srv.stop()
}

writeFileSync(
  path.join(TMP, "결과.json"),
  JSON.stringify(
    {
      문턱: { PIXEL, RATIO, SIZE },
      조합: list.map(comboKey),
      기준: { 장: nBase, 초: Math.round(b.ms / 1000) },
      결과: results,
    },
    null,
    1
  )
)
// 짝마다 가장 나쁜 조합 한 줄
const worst = new Map()
for (const r of results) {
  const k = keyOf(r)
  if (!worst.has(k) || worst.get(k).비율 < r.비율) worst.set(k, r)
}
const overKeys = new Set(results.filter((r) => r.넘음).map(keyOf))
const over = [...worst.entries()].filter(([k]) => overKeys.has(k))
for (const [k, r] of over)
  console.log(
    `  ${k}  ${(r.비율 * 100).toFixed(2)}%  견본 ${r.견본.join("x")} · 우리 ${r.우리.join("x")}  (${r.밀도} ${r.테마} ${r.폭} ${r.모서리})${judged.byKey.has(k) ? `  [${judged.byKey.get(k).분류}]` : "  [목록 밖]"}`
  )
const nOver = results.filter((r) => r.넘음).length
// 판정된 차이 목록과 대조(① 목록 밖 ② 커짐 · 크기 달라짐 ③ 목록에서 걷을 줄)
const j = judge(results, judged.byKey)
const jFail = [...j.목록밖, ...j.커짐, ...j.크기달라짐, ...j.걷을줄]
const byClass = countByClass(judged.byKey)
const measured = new Set(results.map(keyOf))
const listedHere = [...judged.byKey.keys()].filter((k) => measured.has(k))
console.log(
  `판정된 차이 ${judged.byKey.size} · 그중 ${CLASSES.map((c) => `${c} ${byClass[c]}`).join(" · ")}`
)
console.log(
  `  이번에 잰 것: 목록 짝 ${listedHere.length} · 목록대로 넘은 장 ${j.목록안}(그중 줄어든 장 ${j.줄어듦}) · 목록 밖 ${j.목록밖.length} · 커짐 ${j.커짐.length}(허용 +${TOL_PX}화소) · 크기 달라짐 ${j.크기달라짐.length} · 목록에서 걷을 줄 ${j.걷을줄.length}`
)
console.log(
  `그림 비교: 짝 ${worst.size} · 장 ${results.length} · 문턱 넘은 짝 ${over.length} · 넘은 장 ${nOver} · 목록과 다른 장 ${jFail.length} · 그 밖의 실패 ${fail.length} · 굽기 ${(b.ms / 1000).toFixed(0)}초 + 견줌 ${((Date.now() - t1) / 1000).toFixed(0)}초 = ${((Date.now() - t0) / 1000).toFixed(0)}초 → ${TMP}`
)
for (const f of [...fail, ...jFail]) console.error(`  - ${f}`)
process.exit(fail.length || jFail.length ? 1 : 0)
