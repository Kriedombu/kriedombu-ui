// 부품마다의 시험 — tests/parts/*.mjs를 세 엔진에서 돈다. 검토 빌드 뒤에(`pnpm build:review`)
// 환경: ENGINES=chromium,firefox,webkit · ONLY=button,field · PART=1/3(부품 몫) · TPART=1/3(시험 줄 몫) · KUI_BASE=주소(기준 주소 매개변수 — 사본 · 묶음 · 빈 앱)
import { readdirSync } from "node:fs"
import path from "node:path"
import { chromium, firefox, webkit } from "playwright"

import { tools } from "../tests/lib.mjs"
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
  const mod = await import(f)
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
const LINE_TIMEOUT_MS = Number(process.env.LINE_TIMEOUT_MS ?? 120000)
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
    let next = 0
    await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
        const browser = await ENGINES[e].launch()
        while (next < tasks.length) {
          const { s, name, run } = tasks[next++]
          if (s.engines && !s.engines.includes(e)) continue
          const ctx = await browser.newContext({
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
          const page = await ctx.newPage()
          const errors = []
          const aborted = /_rsc=.* due to access control checks/
          page.on("pageerror", (x) => {
            if (!aborted.test(x.message)) errors.push(x.message.split("\n")[0])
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
          count++
          try {
            // 시험 줄 하나의 바깥 시간 제한 — 안쪽 기다림이 풀리지 않아도 명령 전체가 소리 없이 멈추지 않고 그 줄 이름으로 빨강
            // (Playwright Test의 시험마다 timeout과 같은 생각 · 기본 30초 — 여기는 견본 화면의 긴 줄을 덮게 LINE_TIMEOUT_MS)
            let timer
            await Promise.race([
              run(
                tools({
                  page,
                  engine: e,
                  base: server.base,
                  slug: s.slug,
                  path: s.path,
                }),
                { ctx }
              ),
              new Promise((_, no) => {
                timer = setTimeout(
                  () =>
                    no(
                      new Error(
                        `시험 줄이 ${LINE_TIMEOUT_MS / 1000}초 안에 끝나지 않음(멈춤)`
                      )
                    ),
                  LINE_TIMEOUT_MS
                )
              }),
            ]).finally(() => clearTimeout(timer))
            if (errors.length && !run.allowErrors)
              throw new Error(`브라우저 오류 — ${errors[0]}`)
          } catch (x) {
            failures.push(
              `${e} · ${s.slug} · ${name} — ${String(x.message).split("\n")[0].slice(0, 300)}`
            )
          } finally {
            // 멈춘 줄의 쪽은 닫기도 멈출 수 있다 — 10초 뒤에는 기다리지 않고 다음 줄로
            await Promise.race([
              ctx.close(),
              new Promise((ok) => setTimeout(ok, 10000)),
            ])
          }
        }
        await browser.close()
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
