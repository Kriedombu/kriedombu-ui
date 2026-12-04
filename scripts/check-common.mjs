// 모든 부품의 공통 시험(명세 00-공통 10) — 등록표의 부품 쪽마다
//  ① axe WCAG 2.2 AA 0 — 네 테마 × 세 밀도 전부 + 뽑은 15종 × 두 모드는 색 대비(촘촘) ② 폭 320 · 360 · 768 · 1280 × 세 밀도 가로 넘침 0
//  ③ 한 줄이어야 할 것의 두 줄 꺾임 · 같은 줄 세로 가운데 1px(C-027 — data-one-line · data-align-row) ④ 올림 크기 변화 0 ⑤ 초점이 보임(Tab마다 outline 2px)
//  ⑥ 눌리는 자리 24 ⑦ 강제 색 · 움직임 줄이기에서 오류 0
// 환경: ONLY=slug,… · PART=1/3 · FAST=1(네 테마 · 촘촘만) · KUI_BASE
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { chromium } from "playwright"

import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { startServer } from "./lib/server.mjs"
import { openReady, setViewport } from "../tests/lib.mjs"

/** 올림을 해 볼 한도 — 가려진 단추는 올릴 수 없어 넘기는 것이 정상이다(끝까지 기다리는 것이 통과의 길 · WAIT_MS가 아님) */
const TRY_MS = 1500

const require = createRequire(import.meta.url)
const axe = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8")
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
const only = process.env.ONLY?.split(",").filter(Boolean)
const [pi, pn] = (process.env.PART ?? "1/1").split("/").map(Number)
const FAST = process.env.FAST === "1"
const CONCURRENCY = Number(process.env.COMMON_CONCURRENCY ?? 4)
const DENSITIES = FAST ? ["compact"] : ["compact", "regular", "roomy"]
const seeds = JSON.parse(readFileSync("app/_themes/seeds.json", "utf8"))
// 시간 제한 단위 = 한 쪽의 한 모드(라이트 · 다크 — axe · 폭 · 올림 · 초점) 또는 한 미디어(강제 색 · 움직임 줄이기).
//   상한 = 180초 — 2026-12-01 잰 가장 긴 단위 11.3초(screen-1 light — axe 21번 · 폭 12 · 올림 60 · Tab 40 · 동시 4)의 약 16배 · LINE_TIMEOUT_MS로 덮음
const LIMIT = unitLimit(180_000)

const server = process.env.KUI_BASE
  ? { base: process.env.KUI_BASE, stop() {} }
  : await startServer("COMMON_PORT")
const failures = []
let axeRuns = 0
try {
  const browser = await chromium.launch()
  const { parts, screens } = await runUnit("목차", LIMIT, async (own) => {
    const home = own(await browser.newPage())
    // 붙기 전 읽기: 목차 링크 주소만
    await home.goto(server.base)
    // 부품 쪽(/parts/<slug>)과 견본 화면 · 틀(목차의 [data-screen] 링크 — 주소는 그 화면의 것)
    const parts = await home
      .locator('a[href^="/parts/"]')
      .evaluateAll((a) => a.map((x) => x.getAttribute("href").slice(7)))
    const screens = await home
      .locator("a[data-screen]")
      .evaluateAll((a) =>
        a.map((x) => [x.getAttribute("data-screen"), x.getAttribute("href")])
      )
    return { parts, screens }
  })
  const pathOf = new Map([
    ...parts.map((s) => [s, `/parts/${s}`]),
    ...screens.map(([s, href]) => [s, href]),
  ])
  const all = [...pathOf.keys()]
  const unknown = (only ?? []).filter((s) => !all.includes(s))
  if (unknown.length) throw new Error(`없는 이름 ${unknown.join(" · ")}`)
  const slugs = all
    .filter((s) => !only || only.includes(s))
    .filter((_, i) => i % pn === pi - 1)
  if (!slugs.length) throw new Error("견본 쪽이 없다")

  const runAxe = async (page, at, rules) => {
    axeRuns++
    const v = await page.evaluate(
      ([tags, r]) =>
        window.axe
          .run(
            document,
            r
              ? { runOnly: { type: "rule", values: r } }
              : { runOnly: { type: "tag", values: tags } }
          )
          .then((x) =>
            x.violations.map((y) => [
              y.id,
              y.nodes.length,
              y.nodes[0].target.join(" "),
              y.nodes[0].failureSummary?.split("\n")[1]?.trim() ?? "",
            ])
          ),
      [TAGS, rules]
    )
    for (const [id, n, t, why] of v)
      failures.push(`${at} — axe ${id} ×${n} ${t} ${why.slice(0, 160)}`)
  }
  // 한 쪽의 한 모드 — ① axe ② 폭 ③ 한 줄 · 가운데(라이트) ④ 올림 ⑥ 24 ⑤ 초점(라이트)
  const oneMode = async (own, slug, mode) => {
    {
      const ctx = own(
        await browser.newContext({
          viewport: { width: 1280, height: 900 },
          locale: "ko-KR",
          colorScheme: mode,
          timezoneId: "Asia/Seoul",
        })
      )
      const page = await ctx.newPage()
      const errors = []
      page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]))
      page.on(
        "console",
        (m) =>
          m.type() === "error" &&
          !/Failed to load resource/.test(m.text()) &&
          errors.push(m.text().split("\n")[0].slice(0, 160))
      )
      const res = await openReady(page, server.base + pathOf.get(slug))
      if (!res || res.status() >= 400)
        failures.push(`${slug} — 응답 ${res?.status()}`)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(500)
      await page.addScriptTag({ content: axe })
      const set = (theme, density) =>
        page.evaluate(
          ([t, d]) => {
            for (const el of [
              document.documentElement,
              ...document.querySelectorAll(".kui-scope"),
            ]) {
              el.dataset.kuiTheme = t
              el.dataset.density = d
              el.dataset.radius = t === "admin" ? "base" : "up"
            }
          },
          [theme, density]
        )
      for (const t of ["web", "admin"])
        for (const d of DENSITIES) {
          await set(t, d)
          await page.waitForTimeout(120)
          await runAxe(page, `${slug} ${t}-${mode} ${d}`)
        }
      if (!FAST)
        for (const s of seeds) {
          await set(s.id, "compact")
          await page.waitForTimeout(120)
          await runAxe(page, `${slug} ${s.name}-${mode}`, ["color-contrast"])
        }
      if (mode === "light") {
        for (const d of DENSITIES)
          for (const w of [320, 360, 768, 1280]) {
            await setViewport(page, { width: w, height: 900 })
            await set("web", d)
            await page.waitForTimeout(120)
            const m = await page.evaluate(() => {
              const over =
                document.documentElement.scrollWidth -
                document.documentElement.clientWidth
              // 넘친 것의 이름
              let who = ""
              if (over > 0)
                for (const el of document.querySelectorAll("main *"))
                  if (
                    el.getBoundingClientRect().right >
                      document.documentElement.clientWidth + 0.5 &&
                    !el.closest("[data-scroll-x]")
                  ) {
                    who =
                      `${el.tagName.toLowerCase()}.${el.className} ${el.closest("[data-slot]")?.dataset.slot ?? ""}`.slice(
                        0,
                        90
                      )
                    break
                  }
              const two = [
                ...document.querySelectorAll("[data-one-line]"),
              ].filter((el) => {
                const lh = parseFloat(getComputedStyle(el).lineHeight)
                const r = document.createRange()
                r.selectNodeContents(el)
                return r.getBoundingClientRect().height > lh * 1.6
              }).length
              const row = [
                ...document.querySelectorAll("[data-align-row]"),
              ].filter((el) => {
                const c = [...el.children]
                  .filter((x) => x.getBoundingClientRect().height)
                  .map((x) => {
                    const b = x.getBoundingClientRect()
                    return b.top + b.height / 2
                  })
                return c.length > 1 && Math.max(...c) - Math.min(...c) > 1
              }).length
              return { over, who, two, row }
            })
            if (m.over > 0)
              failures.push(
                `${slug} ${w}px ${d} — 가로 넘침 ${m.over} ${m.who}`
              )
            if (m.two)
              failures.push(`${slug} ${w}px ${d} — 두 줄로 꺾인 한 줄 ${m.two}`)
            if (m.row)
              failures.push(
                `${slug} ${w}px ${d} — 세로 가운데 1px 넘음 ${m.row}`
              )
          }
        await setViewport(page, { width: 1280, height: 900 })
        await set("web", "compact")
        // ④ 올림 크기 변화 · ⑥ 24
        const btns = page.locator(
          '[data-demo] :is(button, a[href], [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"]):visible'
        )
        const n = Math.min(await btns.count(), 60)
        for (let i = 0; i < n; i++) {
          const b = btns.nth(i)
          const before = await b.boundingBox().catch(() => null)
          if (!before) continue
          if (
            (before.width < 23.5 || before.height < 23.5) &&
            !(await b.evaluate((el) =>
              Boolean(
                el.closest("[data-inline-target], p, li p") ||
                el.closest("label")?.getBoundingClientRect().height >= 24 ||
                (getComputedStyle(el).position === "absolute" &&
                  el.parentElement?.getBoundingClientRect().height >= 24)
              )
            )) &&
            // 보이는 상자는 작아도 누르는 자리(가상 요소 ::after 24 등 — 37 상태 칩 × 칸 7 · W2 판정 1)가 24면 통과.
            // 가운데에서 네 쪽으로 11을 눌러 그 요소가 받는지 본다(tests/parts/choice-line.mjs 누르는 자리와 같은 법 — 끝 0.5는 엔진마다 픽셀 맞춤이 달라 재지 않음)
            !(await b.evaluate((el) => {
              el.scrollIntoView({ block: "center", behavior: "instant" })
              const r = el.getBoundingClientRect()
              const cx = r.left + r.width / 2
              const cy = r.top + r.height / 2
              return [
                [-11, 0],
                [11, 0],
                [0, -11],
                [0, 11],
              ].every(([dx, dy]) => {
                const e = document.elementFromPoint(cx + dx, cy + dy)
                return !!e && el.contains(e)
              })
            }))
          )
            failures.push(
              `${slug} — 눌리는 자리 ${before.width.toFixed(0)}×${before.height.toFixed(0)} ${(await b.textContent())?.slice(0, 20)}`
            )
          if (!(await b.isEnabled().catch(() => false))) continue
          await b.hover({ timeout: TRY_MS }).catch(() => {})
          const after = await b.boundingBox().catch(() => null)
          if (
            after &&
            (Math.abs(after.width - before.width) > 0.5 ||
              Math.abs(after.height - before.height) > 0.5)
          )
            failures.push(
              `${slug} — 올리면 크기가 바뀜 ${(await b.textContent())?.slice(0, 20)}`
            )
        }
        await page.mouse.move(0, 0)
        // ⑤ 초점
        await page.evaluate(() => {
          document.activeElement?.blur?.()
          window.scrollTo(0, 0)
        })
        for (let i = 0; i < 40; i++) {
          await page.keyboard.press("Tab")
          const f = await page.evaluate(() => {
            let el = document.activeElement
            if (!el || el === document.body || !el.closest("[data-demo]"))
              return null
            // 같은 출처 iframe(셸 틀 데모 — D10 ④)은 그 안 문서의 초점 요소를 본다 — 고리는 iframe 안에 그려진다
            while (el?.tagName === "IFRAME" && el.contentDocument)
              el = el.contentDocument.activeElement
            if (!el) return "iframe 안 초점 없음"
            const doc = el.ownerDocument
            const win = doc.defaultView
            if (el === doc.body) return "iframe 안 초점이 문서 몸통(고리 없음)"
            let seen = false
            for (let x = el; x && x !== doc.body; x = x.parentElement) {
              const s = win.getComputedStyle(x)
              if (
                s.outlineStyle !== "none" &&
                parseFloat(s.outlineWidth) >= 2
              ) {
                seen = true
                break
              }
            }
            // 감춘 입력의 고리는 옆 · 자식(표시)에 그린다
            if (!seen)
              for (const x of el
                .closest("label, [data-slot]")
                ?.querySelectorAll("*") ?? []) {
                const s = win.getComputedStyle(x)
                if (
                  s.outlineStyle !== "none" &&
                  parseFloat(s.outlineWidth) >= 2
                ) {
                  seen = true
                  break
                }
              }
            return seen
              ? null
              : `${el.tagName.toLowerCase()} ${el.getAttribute("aria-label") ?? el.textContent?.slice(0, 20)}`
          })
          if (f) {
            failures.push(`${slug} — 초점이 안 보임 ${f}`)
            break
          }
        }
      }
      for (const e of [...new Set(errors)])
        failures.push(`${slug} ${mode} — 브라우저 오류 ${e}`)
    }
  }
  // 한 쪽의 한 미디어 — ⑦ 강제 색 · 움직임 줄이기에서 오류 0
  const oneMedia = async (own, slug, media) => {
    {
      const ctx = own(
        await browser.newContext({
          viewport: { width: 1280, height: 900 },
          locale: "ko-KR",
          ...media,
        })
      )
      const page = await ctx.newPage()
      const errors = []
      page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]))
      await openReady(page, server.base + pathOf.get(slug))
      await page.waitForTimeout(300)
      if (errors.length)
        failures.push(`${slug} ${JSON.stringify(media)} — ${errors[0]}`)
    }
  }
  // 단위 하나가 시간 제한 단위(scripts/lib/line-timeout.mjs) — 멈추면 그 단위 이름으로 빨강
  const tasks = slugs.flatMap((s) => [
    ...["light", "dark"].map((mode) => ({
      name: `${s} ${mode}`,
      run: (own) => oneMode(own, s, mode),
    })),
    ...[{ forcedColors: "active" }, { reducedMotion: "reduce" }].map(
      (media) => ({
        name: `${s} ${JSON.stringify(media)}`,
        run: (own) => oneMedia(own, s, media),
      })
    ),
  ])
  let next = 0
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < tasks.length) {
        const t = tasks[next++]
        try {
          await runUnit(t.name, LIMIT, t.run)
        } catch (e) {
          failures.push(failLine(`${t.name} — 실행 오류`, e))
        }
      }
    })
  )
  await closeWithin(browser)
  if (!failures.length)
    console.log(
      `공통 시험 통과 — ${slugs.length}부품 · axe ${axeRuns}번 · 폭 320/360/768/1280 × 밀도 ${DENSITIES.length}`
    )
} catch (e) {
  // 목차 단위가 넘거나 쪽이 없음 — 이름 있는 실패 한 줄로
  failures.push(failLine("실행 오류", e))
} finally {
  server.stop()
}
if (failures.length) {
  console.error(
    `공통 시험 실패 ${failures.length}\n- ${failures.slice(0, 80).join("\n- ")}`
  )
  process.exit(1)
}
