// 컴포넌트 동작 판정 표의 테스트 — docs/판정-표.json을 읽어 tests/judgement.mjs로 행마다 돈다(첫 일 3절 8 · 4절 :96)
// 기준 주소: 사본(KUI_SOURCE=copy — 레포의 검토 빌드) · 패키지(KUI_SOURCE=pack — `pnpm pkg:app`의 앱) 두 곳을 차례로 돌고
//   ① 두 곳 모두 기대대로인가 ② 보기마다의 실제 값이 두 곳에서 같은가(다르면 결함)를 본다. 빈 앱은 원문 위치인 W4a
// 먼저: `pnpm build:review`(사본) · `pnpm pkg:app`(패키지 — KUI_PACK_DIR)
// 환경: SOURCES=copy,pack(기본 둘) · ENGINES=chromium,firefox,webkit · ONLY=button,toast(컴포넌트 페이지) · PART=1/3(컴포넌트 샤드) · GREP=정규식(행 id · 요청)
//       REPEAT=n(고른 행 n회 — 부하 반복 · 둘째 회부터 키에 「#k」)
//       PARTS_CONCURRENCY(기본 2 — 결정 93 · 94) · KUI_BASE=주소(이미 떠 있는 서버를 검사할 때 — 한 곳만)
import { execFileSync } from "node:child_process"
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { isDeepStrictEqual } from "node:util"
import { WAIT_MS, injectLate, launchOpts, tools } from "../tests/lib.mjs"

const REPO = path.resolve(import.meta.dirname, "..")
const { loadTable, runnable, checkShape, runRow } =
  await import("../tests/judgement.mjs")

/** 두 곳의 보기 값이 처음 갈리는 위치 — 글이면 처음 다른 줄을 보인다(접근 트리처럼 긴 값) */
function where(a, b) {
  const i = a.findIndex((x, n) => !isDeepStrictEqual(x, b[n]))
  const [x, y] = [a[i], b[i]]
  if (typeof x === "string" && typeof y === "string") {
    const xs = x.split("\n")
    const ys = y.split("\n")
    const j = xs.findIndex((l, n) => l !== ys[n])
    const at = j === -1 ? xs.length : j
    return `보기 ${i + 1} 줄 ${at + 1}: 사본 ${JSON.stringify(xs[at] ?? "(없음)")} · 패키지 ${JSON.stringify(ys[at] ?? "(없음)")}`
  }
  return `보기 ${i + 1}: 사본 ${JSON.stringify(x)?.slice(0, 200)} · 패키지 ${JSON.stringify(y)?.slice(0, 200)}`
}

/** 등록표의 컴포넌트 페이지 — app/(kui)/parts/_registry/*.ts의 slug */
function registeredParts() {
  const dir = path.join(REPO, "app/(kui)/parts/_registry")
  return readdirSync(dir)
    .filter((f) => f.endsWith(".ts"))
    .flatMap((f) =>
      [
        ...readFileSync(path.join(dir, f), "utf8").matchAll(/slug: "([^"]+)"/g),
      ].map((m) => m[1])
    )
}

const table = loadTable()
const only = process.env.ONLY?.split(",").filter(Boolean)
const [pi, pn] = (process.env.PART ?? "1/1").split("/").map(Number)
const grep = process.env.GREP ? new RegExp(process.env.GREP) : null
const slugs = [...new Set(table.줄.map((r) => r.컴포넌트.쪽))].sort()
const mySlugs = slugs
  .filter((s) => !only || only.includes(s))
  .filter((_, i) => i % pn === pi - 1)
const rows = runnable(table).filter(
  (r) =>
    mySlugs.includes(r.컴포넌트.쪽) &&
    (!grep || grep.test(r.id) || grep.test(r.요청))
)

if (!process.env.JUDGE_CHILD) {
  // ── 부모: 표의 형식을 보고, 기준 주소마다 아이를 띄워 돌고, 두 곳을 맞댄다
  // ONLY가 있으면 그 컴포넌트만 종류 넷을 갖췄는지 본다(나눠 돌 때)
  const parts = registeredParts()
  const shape = checkShape(
    table,
    parts,
    parts.filter((s) => !only || only.includes(s))
  )
  if (shape.length) {
    console.error(
      `판정 표 형식 실패 ${shape.length}건\n- ${shape.slice(0, 40).join("\n- ")}`
    )
    process.exit(1)
  }
  const unknown = (only ?? []).filter((x) => !slugs.includes(x))
  if (unknown.length || !rows.length) {
    console.error(
      `판정 표 테스트 실패 — 검사할 행이 없다(없는 컴포넌트: ${unknown.join(" · ") || "없음"} · PART=${process.env.PART ?? "1/1"})`
    )
    process.exit(1)
  }
  const sources = (
    process.env.SOURCES ??
    (process.env.KUI_BASE ? (process.env.KUI_SOURCE ?? "copy") : "copy,pack")
  )
    .split(",")
    .filter(Boolean)
  const tmp = mkdtempSync(path.join(os.tmpdir(), "kui-judgement-"))
  const results = {}
  let failed = false
  for (const src of sources) {
    const out = path.join(tmp, `${src}.json`)
    try {
      execFileSync(process.execPath, [import.meta.filename], {
        stdio: "inherit",
        env: {
          ...process.env,
          KUI_SOURCE: src,
          JUDGE_CHILD: "1",
          JUDGE_OUT: out,
        },
      })
    } catch {
      failed = true
    }
    try {
      results[src] = JSON.parse(readFileSync(out, "utf8"))
    } catch {
      console.error(`${src} — 결과 파일이 없다(아이가 테스트 전에 끝남)`)
      failed = true
    }
  }
  // 두 곳 맞대기 — 같은 행 · 같은 엔진에서 통과 여부와 보기 값이 같아야 한다
  const diffs = []
  if (results.copy && results.pack) {
    const keys = new Set([
      ...Object.keys(results.copy),
      ...Object.keys(results.pack),
    ])
    for (const k of [...keys].sort()) {
      const a = results.copy[k]
      const b = results.pack[k]
      if (!a || !b) diffs.push(`${k} — ${a ? "패키지" : "사본"}에서 돌지 않음`)
      else if (a.ok !== b.ok || !isDeepStrictEqual(a.seen, b.seen))
        diffs.push(
          `${k} — 사본 ${a.ok ? "통과" : "실패"} · 패키지 ${b.ok ? "통과" : "실패"} · ${where(a.seen, b.seen)}`
        )
    }
  }
  if (diffs.length) {
    console.error(
      `판정 표 — 사본 ↔ 패키지 다름 ${diffs.length}건\n- ${diffs.join("\n- ")}`
    )
    failed = true
  }
  const counts = Object.fromEntries(
    Object.entries(results).map(([s, r]) => [s, Object.keys(r).length])
  )
  if (failed) process.exit(1)
  console.log(
    `판정 표 통과 — 행 ${rows.length} · ${sources.join(" ↔ ")} · 건수 ${JSON.stringify(counts)}${results.copy && results.pack ? " · 두 곳 같음" : " · 맞대기 없음(한 곳만)"}`
  )
  process.exit(0)
}

// ── 아이: 기준 주소 하나(KUI_SOURCE)에서 행을 돈다
const { chromium, firefox, webkit } = await import("playwright")
const { startServer } = await import("./lib/server.mjs")
const { closeWithin, runUnit, unitLimit } =
  await import("./lib/line-timeout.mjs")
// 시간 제한 단위 = 판정 행 하나(기준 주소 · 엔진 · 행 id). 상한 = 60초 — 2026-12-01 측정한 가장 긴 행 2.6초(webkit · menu/가1 · 동시 2)의 약 23배. 행 안의 동작 · 읽기 하나의 상한은 WAIT_MS(tests/lib.mjs — 30초 · 끊는 위치일 뿐) · LINE_TIMEOUT_MS로 오버라이드
const LIMIT = unitLimit(60_000)
const ENGINES = { chromium, firefox, webkit }
const engines = (process.env.ENGINES ?? "chromium,firefox,webkit")
  .split(",")
  .filter(Boolean)
if (engines.some((e) => !ENGINES[e])) {
  console.error(`모르는 엔진 — ${engines.join(" · ")}`)
  process.exit(1)
}
const SOURCE = process.env.KUI_SOURCE ?? "copy"
const CONCURRENCY = Number(process.env.PARTS_CONCURRENCY ?? 2)
const server = process.env.KUI_BASE
  ? { base: process.env.KUI_BASE, stop() {} }
  : await startServer("JUDGE_PORT")
const results = {}
const failures = []
try {
  for (const e of engines) {
    // REPEAT=n — 고른 행을 n회 함께 돈다(고친 행을 부하를 건 채 되풀이 — 동시 수는 PARTS_CONCURRENCY · 명령 하나 안에서).
    // 첫 회의 키는 그대로(사본 ↔ 패키지 맞대기) · 둘째 회부터 「#k」
    const tasks = rows.flatMap((row) =>
      Array.from({ length: Number(process.env.REPEAT ?? 1) }, (_, k) => ({
        row,
        key: `${e} · ${row.id}${k ? `#${k + 1}` : ""}`,
      }))
    )
    let next = 0
    await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
        const browser = await ENGINES[e].launch(launchOpts(e))
        while (next < tasks.length) {
          const { row, key } = tasks[next++]
          const spec = row.테스트
          if (spec.엔진 && !spec.엔진.includes(e)) continue
          try {
            // 판정 행 하나가 시간 제한 단위(scripts/lib/line-timeout.mjs) — 안쪽 기다림이 풀리지 않아도 그 행 이름으로 실패
            // 이름에 기준 주소를 넣지 않는다 — 실패 글이 보기 값(seen)이 되어 사본 ↔ 패키지를 맞대므로
            const seen = await runUnit(key, LIMIT, async (own) => {
              const ctx = own(
                await browser.newContext({
                  viewport: {
                    width: spec.너비 ?? 1280,
                    height: spec.높이 ?? 900,
                  },
                  locale: spec.언어 ?? "ko-KR",
                  timezoneId: "Asia/Seoul",
                  ...(spec.모션 ? { reducedMotion: spec.모션 } : {}),
                })
              )
              await injectLate(ctx)
              const page = await ctx.newPage()
              // 안쪽 기다림의 상한은 공용 WAIT_MS 하나(tests/lib.mjs) — 부하에서 보통 0.2초인 기다림이 몇 초가 되어도 행 하나의 제한(60초)이 묶는다
              page.setDefaultTimeout(WAIT_MS)
              const errors = []
              const ignored =
                /Failed to load resource|downloadable font: download failed.*status=2152398850|_rsc=.* due to access control checks/
              page.on("pageerror", (x) => {
                if (!ignored.test(x.message))
                  errors.push(x.message.split("\n")[0])
              })
              page.on("console", (m) => {
                if (m.type() === "error" && !ignored.test(m.text()))
                  errors.push(m.text().split("\n")[0].slice(0, 200))
              })
              const seen = await runRow(
                tools({
                  page,
                  engine: e,
                  base: server.base,
                  slug: spec.쪽 ?? row.컴포넌트.쪽,
                }),
                row
              )
              // 오류거름 — 그 행에서만 거르는 알려진 경고(정규식). 웹킷의 react-aria 판 자리 잡기 ResizeObserver 경고처럼(tests/parts/menu.mjs와 같음)
              const left = spec.오류거름
                ? errors.filter((x) => !new RegExp(spec.오류거름).test(x))
                : errors
              if (left.length) throw new Error(`브라우저 오류 — ${left[0]}`)
              return seen
            })
            results[key] = { ok: true, seen }
          } catch (x) {
            const msg = String(x.message)
              .split("\n")[0]
              .slice(0, Number(process.env.JUDGE_MSG ?? 300))
            results[key] = { ok: false, seen: [msg] }
            failures.push(`${SOURCE} · ${key} (${row.요청}) — ${msg}`)
          }
        }
        await closeWithin(browser)
      })
    )
  }
} finally {
  server.stop()
}
if (process.env.JUDGE_OUT)
  writeFileSync(process.env.JUDGE_OUT, JSON.stringify(results))
const count = Object.keys(results).length
if (!count) failures.push("돌린 행이 0건")
if (failures.length) {
  console.error(
    `판정 표 테스트 실패(${SOURCE}) ${failures.length}/${count}\n- ${failures.sort().join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `판정 표 테스트 통과(${SOURCE}) — ${mySlugs.length}컴포넌트 · ${engines.join(" · ")} · ${count}건`
)
