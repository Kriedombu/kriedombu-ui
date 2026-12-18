// 모든 컴포넌트의 공통 테스트(명세 00-공통 10) — 등록표의 컴포넌트 페이지마다
//  ① axe WCAG 2.2 AA 0 — 네 테마 × 세 밀도 전부 + 뽑은 15종 × 두 모드는 색 대비(촘촘) ② 너비 320 · 360 · 768 · 1280 × 세 밀도 가로 넘침 0
//  ③ 한 줄이어야 할 것의 두 줄 꺾임 · 같은 줄 세로 가운데 1px(C-027 — data-one-line · data-align-row) ④ 올림 크기 변화 0 ⑤ 포커스가 보임(Tab마다 outline 2px)
//  ⑥ 터치 영역 24 ⑦ 강제 색상 · 동작 줄이기에서 오류 0 ⑧ 페이지를 열기만 했을 때 포커스는 body 그대로 ⑨ 보이는 스켈레톤의 너비 · 높이 0 없음(② 너비마다)
// 환경: ONLY=slug,… · PART=1/3 · FAST=1(네 테마 · 촘촘만) · KUI_BASE
import { readFileSync } from "node:fs"
import { chromium } from "playwright"

import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { startServer } from "./lib/server.mjs"
import { axeViolations } from "../tests/axe.mjs"
import { flatSkeletons } from "../tests/skeleton-size.mjs"
import {
  injectLate,
  openReady,
  setLook,
  setViewport,
  trackApp,
} from "../tests/lib.mjs"

/** 올림을 해 볼 한도 — 가려진 버튼은 올릴 수 없어 넘기는 것이 정상이다(끝까지 기다리는 것이 통과의 길 · WAIT_MS가 아님) */
const TRY_MS = 1500

const only = process.env.ONLY?.split(",").filter(Boolean)
const [pi, pn] = (process.env.PART ?? "1/1").split("/").map(Number)
const FAST = process.env.FAST === "1"
const CONCURRENCY = Number(process.env.COMMON_CONCURRENCY ?? 4)
const DENSITIES = FAST ? ["compact"] : ["compact", "regular", "roomy"]
const seeds = JSON.parse(readFileSync("app/_themes/seeds.json", "utf8"))
// 시간 제한 단위 = 한 페이지의 한 모드(라이트 · 다크 — axe · 너비 · 올림 · 포커스) 또는 한 미디어(강제 색상 · 동작 줄이기).
//   상한 = 180초 — 2026-12-01 측정한 가장 긴 단위 11.3초(screen-1 light — axe 21번 · 너비 12 · 올림 60 · Tab 40 · 동시 4)의 약 16배 · LINE_TIMEOUT_MS로 오버라이드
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
    // 하이드레이션 전 읽기: 목차 링크 주소만
    await home.goto(server.base)
    // 컴포넌트 페이지(/parts/<slug>)과 샘플 화면 · 템플릿(목차의 [data-screen] 링크 — 주소는 그 화면의 것)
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
  if (!slugs.length) throw new Error("데모 페이지가 없다")

  const runAxe = async (page, at, rules) => {
    axeRuns++
    const v = (await axeViolations(page, { rules })).map((y) => [
      y.id,
      y.n,
      y.target,
      y.why,
    ])
    for (const [id, n, t, why] of v)
      failures.push(`${at} — axe ${id} ×${n} ${t} ${why.slice(0, 160)}`)
  }
  // 한 페이지의 한 모드 — ① axe ② 너비 ③ 한 줄 · 가운데(라이트) ④ 올림 ⑥ 24 ⑤ 포커스(라이트)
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
      // 지연 주입(LATE_RENDER 등 — 환경 변수가 없으면 하는 일 없음 · tests/lib.mjs injectLate)
      await injectLate(ctx)
      // 앱 요청 · 옮김 기록 — axe 전 조용함(appQuiet)이 읽는다
      const page = trackApp(await ctx.newPage())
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
      // 테마 · 밀도 · radius를 바꾸고 크기가 멈출 때까지(setLook — ResizeObserver가 건 다시 그림 뒤 · check:test-waits ㉙)
      const set = (theme, density) =>
        setLook(
          page,
          {
            kuiTheme: theme,
            density,
            radius: theme === "admin" ? "base" : "up",
          },
          { on: "all" }
        )
      for (const t of ["web", "admin"])
        for (const d of DENSITIES) {
          await set(t, d)
          await runAxe(page, `${slug} ${t}-${mode} ${d}`)
        }
      // ⑧ 열기만 했는데 포커스가 옮겨 가지 않음 — 축 검사 여섯 번(수 초) 뒤라 iframe 데모의 하이드레이션 · 효과도 지난 때
      //    (데모 iframe이 로드하며 메뉴를 열어 페이지를 연 사람의 포커스를 빼앗은 일 — 결정 214)
      //    예외는 오류로 옮긴 포커스뿐 — 오류 화면 제목(ErrorState focusTitle · 결정 198) · 서버가 준 오류의 첫 필드(EditableSection defaultErrors · 05 40-14)
      const moved = await page.evaluate(() => {
        const a = document.activeElement
        const toError =
          (a?.tabIndex === -1 &&
            /^H[1-6]$/.test(a.tagName) &&
            a.closest('[data-slot="error-state"]')) ||
          a?.closest('[data-invalid="true"], [data-invalid=""]')
        return a && a !== document.body && !toError
          ? `${a.tagName.toLowerCase()}${a.dataset.slot ? `[data-slot=${a.dataset.slot}]` : ""}${a.dataset.testid ? `[data-testid=${a.dataset.testid}]` : ""}`
          : null
      })
      if (moved)
        failures.push(`${slug} — 열기만 했는데 포커스가 ${moved}로 옮겨 감`)
      if (!FAST)
        for (const s of seeds) {
          await set(s.id, "compact")
          await runAxe(page, `${slug} ${s.name}-${mode}`, ["color-contrast"])
        }
      if (mode === "light") {
        for (const d of DENSITIES)
          for (const w of [320, 360, 768, 1280]) {
            await setViewport(page, { width: w, height: 900 })
            await set("web", d)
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
            // ⑨ 보이는 스켈레톤의 너비 · 높이 0 없음(tests/skeleton-size.mjs)
            const flat = await flatSkeletons(page)
            if (flat.length)
              failures.push(
                `${slug} ${w}px ${d} — 크기 0 스켈레톤 ${flat.length} ${[...new Set(flat.map((f) => f.where))].slice(0, 3).join(" · ")}`
              )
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
            // 보이는 상자는 작아도 터치 영역(가상 요소 ::after 24 등 — 37 상태 칩 × 칸 7 · W2 판정 1)가 24면 통과.
            // 가운데에서 네 쪽으로 11을 눌러 그 요소가 받는지 본다(tests/parts/choice-line.mjs 터치 영역과 같은 법 — 끝 0.5는 엔진마다 픽셀 맞춤이 달라 검사하지 않음)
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
              `${slug} — 터치 영역 ${before.width.toFixed(0)}×${before.height.toFixed(0)} ${(await b.textContent())?.slice(0, 20)}`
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
        // ⑤ 포커스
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
            // 같은 출처 iframe(셸 템플릿 데모 — D10 ④)은 그 안 문서의 포커스 요소를 본다 — 고리는 iframe 안에 그려진다
            while (el?.tagName === "IFRAME" && el.contentDocument)
              el = el.contentDocument.activeElement
            if (!el) return "iframe 안 포커스 없음"
            const doc = el.ownerDocument
            const win = doc.defaultView
            if (el === doc.body)
              return "iframe 안 포커스가 문서 몸통(고리 없음)"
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
            // 숨긴 입력의 고리는 옆 · 자식(표시)에 그린다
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
            failures.push(`${slug} — 포커스가 안 보임 ${f}`)
            break
          }
        }
      }
      for (const e of [...new Set(errors)])
        failures.push(`${slug} ${mode} — 브라우저 오류 ${e}`)
    }
  }
  // 한 페이지의 한 미디어 — ⑦ 강제 색상 · 동작 줄이기에서 오류 0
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
  // 단위 하나가 시간 제한 단위(scripts/lib/line-timeout.mjs) — 멈추면 그 단위 이름으로 실패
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
      `공통 테스트 통과 — ${slugs.length}컴포넌트 · axe ${axeRuns}번 · 너비 320/360/768/1280 × 밀도 ${DENSITIES.length}`
    )
} catch (e) {
  // 목차 단위가 넘거나 페이지가 없음 — 이름 있는 실패 한 줄로
  failures.push(failLine("실행 오류", e))
} finally {
  server.stop()
}
if (failures.length) {
  console.error(
    `공통 테스트 실패 ${failures.length}\n- ${failures.slice(0, 80).join("\n- ")}`
  )
  process.exit(1)
}
