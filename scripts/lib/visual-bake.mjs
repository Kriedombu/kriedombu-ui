// 그림 비교의 기준 굽기 · 대조 — `pnpm visual:baseline`과 `pnpm check:visual`이 같이 부른다
// - 굽기(bake): 승인한 견본(맨 위 부품-견본.html)을 짝 표(research/기준-그림/짝.json)대로 조합마다 찍는다 → <out>/<번호>-<slug>/<상태>-<조합>.png
//   「절」 — 견본의 절(section.sp[data-n]) 하나의 본문(.col)을 통째로 → 상태 이름 「절<절 id>」. 견본에 있는 절은 모두 적혀 있어야 한다(빠지면 실패)
//   「짝」 — 절 안의 요소 하나(견본 선택자) → 상태 이름. 우리 쪽 짝이 없어도(우리: null) 기준 그림은 찍는다
//   slugs(PARTS)를 주면 그 부품의 짝만 찍는다(절 통째 그림은 빼고) — 위반 주입처럼 좁혀 돌릴 때
// - 대조(verify): 다시 찍은 그림이 커밋한 sha256 목록(research/기준-그림/기준.sha256.json)과 바이트까지 같은가 — 이번에 찍은 조합 · 짝만 본다.
//   다르면 「기준이 흔들림」: 견본 HTML이 바뀌었거나(목록 머리의 견본 sha256과 견줌) 찍는 환경(크로미엄 판 · 글꼴 · 찍는 법)이 달라진 것
// - 승인(approve): 이번에 찍은 조합의 줄을 새 값으로 바꿔 목록을 쓴다 — 사람이 견본을 승인했을 때만(`VISUAL_APPROVE=1 pnpm visual:baseline`)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

import {
  COMBO_RE,
  JOBS,
  SAMPLE_HTML,
  SHOT_TIMEOUT,
  SPLIT,
  SHA_FILE,
  comboKey,
  contextOptions,
  launchOptions,
  fileOf,
  fracOf,
  folderOf,
  openSample,
  readPairs,
  readTexts,
  resetScroll,
  runPool,
  setSampleCombo,
  sha,
  shot,
} from "./visual.mjs"

const require_ = (p) => JSON.parse(readFileSync(p, "utf8"))
export const playwrightVersion = () =>
  require_(
    path.join(import.meta.dirname, "../../node_modules/playwright/package.json")
  ).version

/** 조합 하나에서 찍을 것 — 절 통째(slugs가 없을 때만) + 견본 선택자가 있는 짝 */
export function jobsOf(slugs) {
  const { 절: sections, 짝: pairs } = readPairs()
  return [
    ...(slugs
      ? []
      : sections.map((s) => ({
          folder: folderOf(s.번호, s.slug),
          state: `절${s.절}`,
          sel: `section.sp[data-n="${s.절}"] > .col`,
        }))),
    ...pairs
      .filter((p) => p.견본 && (!slugs || slugs.includes(p.slug)))
      .map((p) => ({
        folder: folderOf(p.번호, p.slug),
        state: p.상태,
        sel: p.견본,
      })),
  ]
}

/** VISUAL_PART=<k>/<n> — 일감 목록(jobsOf)을 n토막으로 차례대로 끊어 k번째(1부터)만. 없으면 null */
export function partOf() {
  const v = process.env.VISUAL_PART
  if (!v) return null
  const m = v.match(/^(\d+)\/(\d+)$/)
  if (!m || +m[1] < 1 || +m[1] > +m[2])
    throw new Error(`VISUAL_PART=${v} — <k>/<n>(예: 2/4)`)
  return { k: +m[1], n: +m[2] }
}

/** 이번에 굽는 일감 — jobsOf에 VISUAL_PART를 건 것(기계가 바빠 한 조합도 한 명령에 다 찍지 못할 때 나눠 돌린다) */
export function partJobs(slugs) {
  const jobs = jobsOf(slugs)
  const part = partOf()
  if (!part) return jobs
  const size = Math.ceil(jobs.length / part.n)
  return jobs.slice((part.k - 1) * size, part.k * size)
}

/**
 * 견본을 조합마다 찍어 out에 쓴다. 돌려줌: { files: {경로: {바이트, w, h, sha256}}, texts: {<폴더>/<상태>: 글}, fail: [], chromium, ms }
 * - 조합을 JOBS개 페이지에 나눠 맡긴다. SPLIT(VISUAL_SPLIT · 기본 1)이면 한 조합의 일감을 SPLIT 토막(차례대로 끊음)으로 나눠
 *   토막마다 새 페이지가 맡는다 — 폭 360처럼 한 조합이 오래 걸릴 때(같은 입력이면 토막 수와 상관없이 같은 바이트, 게이트 기록)
 */
export async function bake({ out, list, slugs, log = console.log }) {
  const t0 = Date.now()
  const { 절: sections } = readPairs()
  const jobs = partJobs(slugs)
  const size = Math.ceil(jobs.length / SPLIT)
  const units = list.flatMap((c) =>
    Array.from({ length: SPLIT }, (_, k) => ({
      c,
      k,
      jobs: jobs.slice(k * size, (k + 1) * size),
    }))
  )
  const fail = []
  const browser = await chromium.launch(launchOptions())
  const chromiumVersion = browser.version()
  try {
    const perUnit = await runPool(units, JOBS, async ({ c, k, jobs }) => {
      const ctx = await browser.newContext(contextOptions("light"))
      const page = await ctx.newPage()
      page.setDefaultTimeout(SHOT_TIMEOUT)
      const errors = []
      page.on("pageerror", (e) => errors.push(String(e)))
      await openSample(page)
      const files = {}
      const texts = {}
      const fracs = {}
      const cfail = []
      // 견본의 절이 짝 표에 모두 있는가(두 방향) — 조합마다 같으니 첫 토막에서만
      if (c === list[0] && k === 0) {
        const ids = await page.$$eval("section.sp[data-n]", (s) =>
          s.map((x) => x.dataset.n)
        )
        for (const id of ids)
          if (!sections.some((s) => s.절 === id))
            cfail.push(`견본 절 「${id}」가 짝 표 「절」에 없다`)
        for (const s of sections)
          if (!ids.includes(s.절))
            cfail.push(`짝 표의 절 「${s.절}」가 견본에 없다`)
      }
      await setSampleCombo(page, c)
      for (const j of jobs) {
        const loc = page.locator(j.sel)
        const n = await loc.count()
        if (n !== 1) {
          cfail.push(
            `${j.folder}/${j.state} ${comboKey(c)}: 견본 선택자가 ${n}개 — ${j.sel}`
          )
          continue
        }
        await resetScroll(page)
        const rel = path.join(j.folder, fileOf(j.state, c))
        // 견본이 이 조합에서 감춘 요소(폭 360의 container query 등) — 그림 없이 「안 보임」으로 적는다
        if (!(await loc.isVisible())) {
          files[rel] = { 안보임: true }
          continue
        }
        // 찍기 전의 소수 자리 — 견줌이 우리 요소를 같은 자리에 놓고 찍는다(visual.mjs placeAt · 그림 · 목록에는 넣지 않음)
        fracs[rel] = await fracOf(loc)
        const buf = await shot(loc)
        mkdirSync(path.join(out, j.folder), { recursive: true })
        writeFileSync(path.join(out, rel), buf)
        files[rel] = {
          바이트: buf.length,
          w: buf.readUInt32BE(16),
          h: buf.readUInt32BE(20),
          sha256: sha(buf),
        }
        const key = `${j.folder}/${j.state}`
        if (!j.state.startsWith("절"))
          texts[key] = await loc.evaluate(readTexts)
      }
      cfail.push(...errors.map((e) => `견본 페이지 오류(${comboKey(c)}): ${e}`))
      await ctx.close()
      log(
        `  굽기 ${comboKey(c)}${SPLIT > 1 ? ` 토막 ${k + 1}/${SPLIT}` : ""}: ${Object.keys(files).length}장(안 보임 ${Object.values(files).filter((v) => v.안보임).length} · 실패 ${cfail.length})`
      )
      return { files, texts, fracs, fail: cfail }
    })
    const files = {}
    const texts = {}
    const fracs = {}
    for (const r of perUnit) {
      Object.assign(files, r.files)
      Object.assign(fracs, r.fracs)
      for (const [k, v] of Object.entries(r.texts)) texts[k] ??= v // 조합 순서로 처음 것
      fail.push(...r.fail)
    }
    return {
      files,
      texts,
      fracs,
      fail,
      chromium: chromiumVersion,
      ms: Date.now() - t0,
    }
  } finally {
    await browser.close()
  }
}

/** 커밋한 sha256 목록을 읽는다(없으면 null) */
export function readShaList() {
  try {
    return require_(SHA_FILE)
  } catch (e) {
    if (e.code === "ENOENT") return null
    throw e
  }
}

const entry = (v) =>
  v.안보임 ? "안 보임" : `${v.바이트} ${v.w}x${v.h} ${v.sha256}`

/**
 * 다시 찍은 그림(files)을 목록과 대조한다 — 이번 조합(list) · 이번 일감(slugs)에 드는 줄만.
 * 돌려줌: { ok, 다름: [경로], 없음: [목록에 있는데 안 찍힘], 새것: [찍혔는데 목록에 없음], 까닭 }
 */
export function verify({ files, list, slugs, shaList = readShaList() }) {
  if (!shaList)
    return {
      ok: false,
      다름: [],
      없음: [],
      새것: Object.keys(files),
      까닭: `sha256 목록이 없다: ${path.relative(process.cwd(), SHA_FILE)} — 사람이 견본을 승인한 뒤 VISUAL_APPROVE=1 pnpm visual:baseline`,
    }
  const keys = new Set(list.map(comboKey))
  const want = new Set(
    partJobs(slugs).map((j) => `${j.folder}/${j.state}`.replace(/\s+/g, ""))
  )
  const inScope = (rel) => {
    const m = rel.match(COMBO_RE)
    if (!m || !keys.has(m[1])) return false
    return want.has(rel.slice(0, m.index).split(path.sep).join("/"))
  }
  const 다름 = []
  const 없음 = []
  const 새것 = []
  for (const [rel, v] of Object.entries(shaList.그림))
    if (inScope(rel)) {
      if (!files[rel]) 없음.push(rel)
      else if (entry(files[rel]) !== v) 다름.push(rel)
    }
  for (const rel of Object.keys(files)) if (!shaList.그림[rel]) 새것.push(rel)
  const ok = !다름.length && !없음.length && !새것.length
  let 까닭 = ""
  if (!ok) {
    const now = sha(readFileSync(SAMPLE_HTML))
    까닭 =
      now !== shaList.견본.sha256
        ? `견본 HTML이 바뀜(목록 ${shaList.견본.sha256.slice(0, 12)} · 지금 ${now.slice(0, 12)}) — 바뀐 견본을 사람이 승인했으면 VISUAL_APPROVE=1 pnpm visual:baseline`
        : `견본 HTML은 같음 — 찍는 환경이 달라짐(목록: 크로미엄 ${shaList.찍는곳?.크로미엄} · Playwright ${shaList.찍는곳?.playwright} · 지금 Playwright ${playwrightVersion()}) 또는 찍는 법(scripts/lib/visual.mjs)이 바뀜`
  }
  return { ok, 다름, 없음, 새것, 까닭 }
}

/** 대조 결과를 사람이 읽게 찍는다 — 실패면 「기준이 흔들림」 */
export function reportVerify(v, total) {
  if (v.ok) {
    console.log(`기준 대조: ${total}장 모두 sha256 목록과 같음`)
    return
  }
  console.error(
    `기준이 흔들림: 다름 ${v.다름.length} · 목록에 있는데 안 찍힘 ${v.없음.length} · 목록에 없음 ${v.새것.length} — ${v.까닭}`
  )
  for (const [name, xs] of [
    ["다름", v.다름],
    ["안 찍힘", v.없음],
    ["목록에 없음", v.새것],
  ])
    for (const x of xs.slice(0, 10)) console.error(`  - ${name}: ${x}`)
}

/**
 * 승인 — 이번 조합의 줄을 새로 쓰고, 다른 조합의 줄은 그대로 둔다(나눠 승인할 수 있게).
 * 견본이 지난 승인과 다르면 모든 조합을 한 번에 승인해야 한다(목록 하나에 두 견본이 섞이지 않게)
 */
export function approve({
  files,
  list,
  slugs,
  chromium: chromiumVersion,
  all,
}) {
  const prev = readShaList()
  const sampleSha = sha(readFileSync(SAMPLE_HTML))
  const keys = new Set(list.map(comboKey))
  // 이번에 구운 일감(VISUAL_PART면 그 토막만)의 줄만 바꾼다
  const mine = new Set(
    partJobs(slugs).map((j) => `${j.folder}/${j.state}`.replace(/\s+/g, ""))
  )
  const kept = {}
  if (prev && prev.견본.sha256 === sampleSha) {
    for (const [rel, v] of Object.entries(prev.그림)) {
      const m = rel.match(COMBO_RE)
      const job = m && rel.slice(0, m.index).split(path.sep).join("/")
      if (m && !(keys.has(m[1]) && mine.has(job))) kept[rel] = v
    }
  } else if (prev && (!all || partOf() || slugs))
    throw new Error(
      "견본 HTML이 지난 승인과 다르다 — 모든 조합(DENSITY · THEME · WIDTH · RADIUS · COMBOS 없이)을 한 번에 승인한다"
    )
  const want = new Set(
    jobsOf().map((j) => `${j.folder}/${j.state}`.replace(/\s+/g, ""))
  )
  const merged = { ...kept }
  for (const [rel, v] of Object.entries(files)) merged[rel] = entry(v)
  // 짝 표에서 빠진 상태의 줄은 뺀다
  for (const rel of Object.keys(merged)) {
    const m = rel.match(COMBO_RE)
    if (!m || !want.has(rel.slice(0, m.index).split(path.sep).join("/")))
      delete merged[rel]
  }
  const sorted = Object.entries(merged).sort(([a], [b]) => a.localeCompare(b))
  const combosDone = [
    ...new Set(sorted.map(([rel]) => rel.match(COMBO_RE)[1])),
  ].sort()
  const head = {
    설명: "그림 비교의 승인한 기준 그림 — 그림마다 「바이트 수 · 폭x높이 · sha256」(견본이 그 조합에서 감춘 요소는 「안 보임」). PNG는 커밋하지 않고 검사 때 부품-견본.html에서 다시 찍어 이 목록과 대조한다(scripts/lib/visual-bake.mjs). 손으로 고치지 않는다 — VISUAL_APPROVE=1 pnpm visual:baseline",
    견본: { 파일: path.basename(SAMPLE_HTML), sha256: sampleSha },
    찍는곳: {
      크로미엄: chromiumVersion,
      playwright: playwrightVersion(),
    },
    조합: combosDone,
    장: sorted.length,
  }
  // 한 줄에 그림 하나 — 다시 승인했을 때 바뀐 그림만 diff에 뜨게
  const body = sorted
    .map(([rel, v]) => `  ${JSON.stringify(rel)}: ${JSON.stringify(v)}`)
    .join(",\n")
  const text =
    JSON.stringify(head, null, 1).replace(/\n}$/, "") +
    `,\n "그림": {\n${body}\n }\n}\n`
  JSON.parse(text) // 꼴 확인
  writeFileSync(SHA_FILE, text)
  return { 장: sorted.length, 조합: combosDone.length }
}
