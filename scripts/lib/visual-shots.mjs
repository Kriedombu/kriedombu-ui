// 스크린샷 비교의 찍기 · 기준 목록 — check:visual · visual:approve · visual:restore가 같이 import한다(찍는 법은 scripts/lib/visual.mjs 머리)
// - 찍기(shootAll): 일감 = 조합 × 컴포넌트 페이지. 페이지마다 조각(markUnits)을 나눠 찍고 { 경로: 「바이트 너비x높이 sha256」 | 「안 보임」 }를 돌려준다
//   경로 = <번호>-<slug>/<조각>-<조합>.png. 그림은 keep(경로, 줄)이 참인 것만 out에 쓴다(바뀐 것 · 새것 · VISUAL_KEEP=all이면 모두)
//   목록의 항목과 sha256이 같은 그림은 기준 캐시(BASE_CACHE/<sha256>.png)에 없으면 넣는다 — 승인한 그림과 바이트까지 같으므로 기준 이미지 그 자체
// - 범위(scope): 이번에 찍은 조합 × 페이지 — 목록 대조 · 승인은 이 범위의 항목만 본다
//   좁히기: PARTS=<slug,…>(scripts/lib/paths.mjs parts()) · VISUAL_PART=<k>/<n>(컴포넌트 페이지 목록을 n코드 예로 끊어 k번째) · THEME · WIDTH · RADIUS · COMBOS(visual.mjs combos)
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

import { closeWithin, failLine, runUnit, unitLimit } from "./line-timeout.mjs"
import { parts } from "./paths.mjs"
import {
  BASE_CACHE,
  COMBO_RE,
  JOBS,
  REPO,
  SHA_FILE,
  SHOT_TIMEOUT,
  comboKey,
  contextOptions,
  fileOf,
  folderOf,
  launchOptions,
  markUnits,
  oursUrl,
  prepare,
  resetScroll,
  runPool,
  settle,
  sha,
  shot,
  widthCss,
} from "./visual.mjs"
import { openReady } from "../../tests/lib.mjs"

// 시간 제한 단위 = 일감 하나(조합 × 컴포넌트 페이지 — 그 페이지의 조각을 모두 찍음). 상한 = 180초 — 2026-12-01 측정한 가장 긴 일감 6.6초(94-grid 촘촘-web-light-1280-base · 페이지 4)의 약 27배. 동작 하나의 상한 SHOT_TIMEOUT(120초)보다 길게 — 찍기 하나가 늦은 것은 그 오류로, 일감 전체가 멈춘 것은 이 상한으로 · LINE_TIMEOUT_MS로 오버라이드
const LIMIT = unitLimit(180_000)

/** VISUAL_PART=<k>/<n> — 없으면 null */
export function partOf() {
  const v = process.env.VISUAL_PART
  if (!v) return null
  const m = v.match(/^(\d+)\/(\d+)$/)
  if (!m || +m[1] < 1 || +m[1] > +m[2])
    throw new Error(`VISUAL_PART=${v} — <k>/<n>(예: 2/8)`)
  return { k: +m[1], n: +m[2] }
}

/** 이번에 찍을 컴포넌트 페이지 — 목차 순서 · PARTS · VISUAL_PART를 건 것 { no, slug } */
export function slugsInScope() {
  const all = parts().map((p) => ({ no: p.no, slug: p.slug }))
  const part = partOf()
  if (!part) return all
  const size = Math.ceil(all.length / part.n)
  return all.slice((part.k - 1) * size, part.k * size)
}

/** 목록 항목의 글 — 「바이트 너비x높이 sha256」 또는 「안 보임」 */
export const entry = (v) =>
  v.안보임 ? "안 보임" : `${v.바이트} ${v.w}x${v.h} ${v.sha256}`
/** 목록 항목을 읽는다 → { 안보임 } | { 바이트, w, h, sha256 } */
export const parseEntry = (s) => {
  if (s === "안 보임") return { 안보임: true }
  const m = s.match(/^(\d+) (\d+)x(\d+) ([0-9a-f]{64})$/)
  if (!m) throw new Error(`목록 줄 형식이 아님: ${s}`)
  return { 바이트: +m[1], w: +m[2], h: +m[3], sha256: m[4] }
}

/** 경로 → { folder, unit, combo } (경로는 「/」로 적는다) */
export const splitRel = (rel) => {
  const m = rel.match(COMBO_RE)
  if (!m) return null
  const [folder, ...rest] = rel.slice(0, m.index).split("/")
  return { folder, unit: rest.join("/"), combo: m[1] }
}

/** 커밋한 sha256 목록을 읽는다(없으면 null) */
export function readShaList() {
  if (!existsSync(SHA_FILE)) return null
  return JSON.parse(readFileSync(SHA_FILE, "utf8"))
}

/** 범위 안인가 — 이번 조합 이름 집합 · 이번 페이지 폴더 집합 */
export const inScope = (rel, scope) => {
  const s = splitRel(rel)
  return !!s && scope.combos.has(s.combo) && scope.folders.has(s.folder)
}

/** 레포에 설치된 Playwright 버전 */
export const playwrightVersion = () =>
  JSON.parse(
    readFileSync(
      path.join(REPO, "node_modules/playwright/package.json"),
      "utf8"
    )
  ).version

/** 캐시의 기준 이미지 위치 */
export const cachePath = (sha256) => path.join(BASE_CACHE, `${sha256}.png`)

/**
 * 찍는다. base = 서버 주소 · list = 조합 · slugs = slugsInScope() · out = 그림을 쓸 폴더 ·
 * want = 목록의 그림 항목(경로 → 글 · 없으면 {}) · keepAll = 모든 그림을 out에 씀
 * 돌려줌: { files: {경로: 줄 글}, kept: {경로: out 안 파일}, fail: [], chromium, ms }
 */
export async function shootAll({
  base,
  list,
  slugs,
  out,
  want = {},
  keepAll = false,
  log = console.log,
}) {
  const t0 = Date.now()
  const jobs = list.flatMap((c) => slugs.map((p) => ({ c, p })))
  const browser = await chromium.launch(launchOptions())
  const chromiumVersion = browser.version()
  mkdirSync(BASE_CACHE, { recursive: true })
  let done = 0
  try {
    // 일감 하나가 시간 제한 단위(scripts/lib/line-timeout.mjs) — 멈추면 그 일감 이름으로 찍기 실패
    const job = async (own, { c, p }) => {
      const ctx = own(await browser.newContext(contextOptions(c.t.mode)))
      const page = await ctx.newPage()
      page.setDefaultTimeout(SHOT_TIMEOUT)
      const errors = []
      page.on("pageerror", (e) => errors.push(String(e)))
      const files = {}
      const kept = {}
      const fail = []
      const folder = folderOf(p.no, p.slug)
      try {
        await prepare(page, widthCss(c.w))
        await openReady(page, oursUrl(base, p.slug, c))
        // networkidle: 닫힌 데모 페이지(/parts/<slug>)만 찍는다 — 링크는 모두 있는 주소라 미리 받기 · 사진 받기가 끝난 뒤 찍는다(없는 주소 링크가 생기면 runUnit 멈춤으로 드러남)
        await page.waitForLoadState("networkidle")
        await settle(page)
        const units = await page.evaluate(markUnits)
        if (!units.length)
          fail.push(
            `${folder} ${comboKey(c)}: 조각이 없다(main.demo-page 안에 절 · 보이는 덩어리 없음)`
          )
        for (const u of units) {
          const rel = `${folder}/${fileOf(u, c)}`
          const loc = page.locator(`[data-visual-unit="${u}"]`)
          await resetScroll(page)
          if (!(await loc.isVisible())) {
            files[rel] = "안 보임"
            continue
          }
          const buf = await shot(loc)
          const line = entry({
            바이트: buf.length,
            w: buf.readUInt32BE(16),
            h: buf.readUInt32BE(20),
            sha256: sha(buf),
          })
          files[rel] = line
          if (want[rel] === line) {
            const cp = cachePath(sha(buf))
            if (!existsSync(cp)) writeFileSync(cp, buf)
          }
          if (keepAll || want[rel] !== line) {
            const f = path.join(out, rel)
            mkdirSync(path.dirname(f), { recursive: true })
            writeFileSync(f, buf)
            kept[rel] = f
          }
        }
      } catch (e) {
        fail.push(`${folder} ${comboKey(c)}: ${String(e).split("\n")[0]}`)
      }
      fail.push(
        ...errors.map((e) => `${folder} ${comboKey(c)} 페이지 오류: ${e}`)
      )
      return { files, kept, fail }
    }
    const per = await runPool(jobs, JOBS, async ({ c, p }) => {
      const name = `${folderOf(p.no, p.slug)} ${comboKey(c)}`
      const r = await runUnit(name, LIMIT, (own) => job(own, { c, p })).catch(
        (e) => ({ files: {}, kept: {}, fail: [failLine(name, e)] })
      )
      done++
      if (done % 25 === 0 || done === jobs.length)
        log(
          `  찍음 ${done}/${jobs.length}페이지 · ${((Date.now() - t0) / 1000).toFixed(0)}초`
        )
      return r
    })
    const files = {}
    const kept = {}
    const fail = []
    for (const r of per) {
      Object.assign(files, r.files)
      Object.assign(kept, r.kept)
      fail.push(...r.fail)
    }
    return { files, kept, fail, chromium: chromiumVersion, ms: Date.now() - t0 }
  } finally {
    await closeWithin(browser)
  }
}

/** 그림 하나를 캐시에 넣는다(이미 있으면 그대로) */
export function putCache(file, sha256) {
  mkdirSync(BASE_CACHE, { recursive: true })
  const cp = cachePath(sha256)
  if (!existsSync(cp)) copyFileSync(file, cp)
  return cp
}
