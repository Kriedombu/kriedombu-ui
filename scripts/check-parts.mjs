// 부품마다의 시험 — tests/parts/*.mjs를 세 엔진에서 돈다. 검토 빌드 뒤에(`pnpm build:review`)
// 환경: ENGINES=chromium,firefox,webkit · ONLY=button,field · PART=1/3(부품 몫) · TPART=1/3(시험 줄 몫) · GREP=정규식(시험 줄 이름) · REPEAT=n(고른 줄 n벌 — 부하 반복) · KUI_BASE=주소(기준 주소 매개변수 — 사본 · 묶음 · 빈 앱)
import { readdirSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { chromium, firefox, webkit } from "playwright"

import { injectLate, launchOpts, tools } from "../tests/lib.mjs"
import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { startServer } from "./lib/server.mjs"

const ENGINES = { chromium, firefox, webkit }
const engines = (process.env.ENGINES ?? "chromium,firefox,webkit")
  .split(",")
  .filter(Boolean)
const only = process.env.ONLY?.split(",").filter(Boolean)
const [pi, pn] = (process.env.PART ?? "1/1").split("/").map(Number)
// 2152398850 = NS_BINDING_ABORTED — 시험이 화면을 옮기며 끊긴 글꼴 내려받기(파이어폭스만 적는다)
// 웹킷의 「…?_rsc=… due to access control checks」 — 화면을 옮기며 끊긴 Next의 화면 받기(미리 받기 포함 · 웹킷만 적는다 — 견본 화면 시험)
const CONCURRENCY = Number(process.env.PARTS_CONCURRENCY ?? 4)

// 부품(tests/parts)과 견본 화면 · 틀(tests/screens — 시험 파일이 path로 화면 주소를 준다)
const files = ["tests/parts", "tests/screens"].flatMap((dir) =>
  readdirSync(dir)
    .filter((f) => f.endsWith(".mjs") && !f.startsWith("_"))
    .sort()
    .map((f) => path.resolve(dir, f))
)
const suites = []
for (const f of files) {
  const mod = await import(pathToFileURL(f).href)
  for (const s of [mod.default].flat())
    if (!only || only.includes(s.slug)) suites.push(s)
}
const mine = suites.filter((_, i) => i % pn === pi - 1)
// 하나도 재지 않은 것은 통과가 아니다
const unknown = [
  ...(only ?? []).filter((x) => !suites.some((s) => s.slug === x)),
  ...engines.filter((e) => !ENGINES[e]),
]
if (unknown.length || !mine.length || !engines.length) {
  console.error(
    `부품 시험 실패 — 잴 것이 없다(없는 이름: ${unknown.join(" · ") || "없음"} · PART=${process.env.PART ?? "1/1"})`
  )
  process.exit(1)
}
const server = process.env.KUI_BASE
  ? { base: process.env.KUI_BASE, stop() {} }
  : await startServer("PARTS_PORT")
const failures = []
// 시간 제한 단위 = 시험 줄 하나(엔진 · 부품 · 줄 이름). 상한 = 120초 — 2026-12-01 잰 가장 긴 줄 3.9초(firefox · screen-1 W2 판정 2-6 · 동시 4)의 약 30배. 부하(동시 6 · 같은 줄 열 벌)와 느린 엔진에서 몇 배 느려져도 맞는 줄을 자르지 않게 · LINE_TIMEOUT_MS로 덮음
const LIMIT = unitLimit(120_000)
let count = 0
try {
  for (const e of engines) {
    // 일꾼마다 제 브라우저 — 파이어폭스는 한 브라우저의 쪽들이 마우스를 나눠 써서 옆 시험의 누름이 섞인다(16 · 58에서 잼)
    // TPART=i/n — 시험 줄을 나눠 돈다(한 쪽의 시험이 많아 한 번에 길 때 — 견본 화면의 상태 행렬)
    const [ti, tn] = (process.env.TPART ?? "1/1").split("/").map(Number)
    const tasks = mine
      .flatMap((s) =>
        Object.entries(s.tests).map(([name, run]) => ({ s, name, run }))
      )
      .filter((_, i) => i % tn === ti - 1)
      // GREP=정규식 — 이름이 맞는 시험 줄만(위반 주입 때 그 줄만 다시 잰다)
      .filter(
        (x) => !process.env.GREP || new RegExp(process.env.GREP).test(x.name)
      )
      // REPEAT=n — 고른 줄을 n벌 함께 돈다(새 시험 · 고친 시험을 부하를 건 채 되풀이 — 동시 수는 PARTS_CONCURRENCY · 명령 하나 안에서)
      .flatMap((x) =>
        Array.from({ length: Number(process.env.REPEAT ?? 1) }, () => x)
      )
    let next = 0
    await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
        const browser = await ENGINES[e].launch(launchOpts(e))
        while (next < tasks.length) {
          const { s, name, run } = tasks[next++]
          if (s.engines && !s.engines.includes(e)) continue
          count++
          try {
            // 시험 줄 하나가 시간 제한 단위(scripts/lib/line-timeout.mjs) — 안쪽 기다림이 풀리지 않아도 명령 전체가 소리 없이 멈추지 않고 그 줄 이름으로 빨강
            await runUnit(`${e} · ${s.slug} · ${name}`, LIMIT, async (own) => {
              const ctx = own(
                await browser.newContext({
                  viewport: { width: 1280, height: 900 },
                  locale: "ko-KR",
                  timezoneId: "Asia/Seoul",
                  // 견본 판(canvas)으로 부른다 — 부품 페이지 머리의 쓰는 법 블록(D4) 없이 견본만. 부품 시험은 견본의 자리 · 누름을 재므로
                  // 문서 블록이 견본을 아래로 밀면 첫 화면 밖으로 나가 잰 값이 바뀐다(Storybook도 시험은 story canvas에서 · docs는 따로).
                  // 블록을 재는 시험(tests/parts/usage.mjs)은 묶음 context로 이 머리를 비운다
                  extraHTTPHeaders: { "x-kui-view": "canvas" },
                  ...(s.context ?? {}),
                  ...(run.context ?? {}),
                })
              )
              await injectLate(ctx)
              const page = await ctx.newPage()
              const errors = []
              const aborted = /_rsc=.* due to access control checks/
              page.on("pageerror", (x) => {
                if (!aborted.test(x.message))
                  errors.push(x.message.split("\n")[0])
              })
              page.on("console", (m) => {
                if (
                  m.type() === "error" &&
                  !/Failed to load resource|downloadable font: download failed.*status=2152398850|_rsc=.* due to access control checks/.test(
                    m.text()
                  )
                )
                  errors.push(m.text().split("\n")[0].slice(0, 200))
              })
              await run(
                tools({
                  page,
                  engine: e,
                  base: server.base,
                  slug: s.slug,
                  path: s.path,
                }),
                { ctx }
              )
              // allowErrors: true는 시험이 오류를 스스로 셈 · 정규식은 맞는 오류만 넘기고 나머지는 빨강(일부러 던지는 오류 화면 시험 — 결정 198 E3)
              const allow = run.allowErrors
              const left =
                allow instanceof RegExp
                  ? errors.filter((m) => !allow.test(m))
                  : allow
                    ? []
                    : errors
              if (left.length) throw new Error(`브라우저 오류 — ${left[0]}`)
            })
          } catch (x) {
            failures.push(failLine(`${e} · ${s.slug} · ${name}`, x))
          }
        }
        await closeWithin(browser)
      })
    )
  }
} finally {
  server.stop()
}
if (!count) failures.push("돌린 시험이 0건")
if (failures.length) {
  console.error(
    `부품 시험 실패 ${failures.length}/${count}\n- ${failures.sort().join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `부품 시험 통과 — ${mine.length}부품 · ${engines.join(" · ")} · ${count}건`
)
