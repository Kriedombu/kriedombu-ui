// 시스템 검사 4 — 카드 너비(W1-첫일 3절 11 · 판정 3B 「작게 · 보통 · 크게를 고르고 끝까지 채움」 — 40 공통 다 · 40 94 테스트 케이스)
// 기준(부모 = 그리드를 담은 kui 컨테이너의 안쪽 너비 P, 열 사이 16 고정, auto-fill · 최대 너비 없음):
//   P ≤ 480: 세 크기 모두 136(05 「40」 26 — 표의 140을 고침) · 481-639: sm 150 · md 200 · lg 212(05 40-1) ·
//   640 이상: sm 150 · md 200 · lg 240(05 「40」 26 — 표의 1024 이상 270을 고침)
//   줄 카드 그리드(orientation="horizontal" — 결정 162 G21-2): 너비 · 크기와 상관없이 256
// 검사한다: 데모 앱에서 CardGrid가 있는 페이지마다 두 길 —
//   가. 그려진 그대로 — 창 320 · 360 · 768 · 1024 · 1280에서 그리드마다(데모가 놓은 부모 너비 그대로)
//   나. 부모 너비를 정해서 — 그리드의 루트(kui 컨테이너) 너비를 40 94 테스트 케이스(1168 · 928 · 788 · 640 · 500 · 328)과 경계(480 · 481 · 639 · 1023 · 1024)로
//       테스트가 브라우저 안에서 정함(앱 코드는 그대로 — 데모가 고정 너비 상자에 그리드를 둔 곳도 검사한다)
//   그리드마다 —
//   ① 열 수 = max(1, ⌊(P + 16) / (최소 + 16)⌋) ② 셀 너비 = (P − 16(n − 1)) / n(끝까지 채움 · ±0.5) — 셀이 최소보다 좁지 않음
//   ③ 열 사이 16(카드 variant inset이면 12 — W2 판정 4-3 「안쪽 여백 둘레 둘꺼면 카드 gap을 줄여야」 · 그리드 data-card) ④ 셀 안의 카드가 셀 너비를 채움(±0.5)
// 환경: ONLY=slug,… · KUI_BASE
import { chromium } from "playwright"

import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { startServer } from "./lib/server.mjs"
import { openReady, setViewport } from "../tests/lib.mjs"

const MIN = (size, P, orientation) =>
  orientation === "horizontal"
    ? 256
    : P <= 480
      ? 136
      : P < 640
        ? { sm: 150, md: 200, lg: 212 }[size]
        : { sm: 150, md: 200, lg: 240 }[size]
const PARENTS = [1168, 928, 788, 640, 500, 328, 480, 481, 639, 1023, 1024]
// 열 사이 — 그리드의 카드 variant(data-card)마다(W2 판정 4-3 · 명세 40 94)
const GAPS = { flush: 16, inset: 12 }
const VIEWPORTS = [320, 360, 768, 1024, 1280]
// 시간 제한 단위 = 한 페이지(목차 · /parts/<slug> — 창 5 + 부모 11 번 측정). 상한 = 60초 — 2026-12-01 측정한 가장 긴 페이지 1.7초(/parts/grid — 그리드 39 × 16번)의 약 35배 · LINE_TIMEOUT_MS로 오버라이드
const LIMIT = unitLimit(60_000)

const only = process.env.ONLY?.split(",").filter(Boolean)
const server = process.env.KUI_BASE
  ? { base: process.env.KUI_BASE, stop() {} }
  : await startServer("CARDS_PORT")
const bad = []
let measured = 0
const pagesWith = []
try {
  const browser = await chromium.launch()
  const newPage = async (own) => {
    const ctx = own(
      await browser.newContext({
        viewport: { width: 1280, height: 900 },
        locale: "ko-KR",
      })
    )
    return ctx.newPage()
  }
  const all = await runUnit("목차", LIMIT, async (own) => {
    const page = await newPage(own)
    // 하이드레이션 전 읽기: 목차 링크 주소만
    await page.goto(server.base)
    return page
      .locator('a[href^="/parts/"]')
      .evaluateAll((a) => a.map((x) => x.getAttribute("href").slice(7)))
  })
  const slugs = all.filter((s) => !only || only.includes(s))
  if (!slugs.length) throw new Error("데모 페이지가 없다")
  // 페이지 하나가 시간 제한 단위(scripts/lib/line-timeout.mjs) — 멈추면 그 페이지 이름으로 실패
  const one = async (own, slug) => {
    const page = await newPage(own)
    await setViewport(page, { width: 1280, height: 900 })
    await openReady(page, `${server.base}/parts/${slug}`)
    const grids = await page.locator('[data-slot="card-grid"]').count()
    if (!grids) return
    pagesWith.push(`${slug}(${grids})`)
    const runs = [
      ...VIEWPORTS.map((vw) => ({ vw, force: null, how: `창 ${vw}` })),
      ...PARENTS.map((p) => ({ vw: 1280, force: p, how: `부모 ${p}` })),
    ]
    for (const { vw, force, how } of runs) {
      await setViewport(page, { width: vw, height: 900 })
      await page.evaluate((force) => {
        for (const box of document.querySelectorAll(
          '[data-slot="card-grid"]'
        )) {
          box.style.width = force === null ? "" : `${force}px`
          box.style.maxWidth = force === null ? "" : "none"
          box.style.flex = force === null ? "" : "none"
        }
      }, force)
      await page.waitForTimeout(60)
      const rows = await page.evaluate(() =>
        [...document.querySelectorAll('[data-slot="card-grid"] > ul')].map(
          (ul) => {
            const lis = [...ul.children].filter(
              (li) => li.getBoundingClientRect().width
            )
            const top = lis[0]?.getBoundingClientRect().top
            const first = lis.filter(
              (li) => Math.abs(li.getBoundingClientRect().top - top) < 1
            )
            return {
              id:
                ul.closest("[data-testid]")?.dataset.testid ??
                ul.closest("section[id]")?.id ??
                "",
              size: ul.dataset.size,
              orientation: ul.dataset.orientation,
              card: ul.dataset.card,
              P: ul.clientWidth,
              items: lis.length,
              cols: first.length,
              widths: first.map((li) => li.getBoundingClientRect().width),
              gap: parseFloat(getComputedStyle(ul).columnGap),
              fill: lis
                .map((li) => {
                  const c = li.firstElementChild
                  return c
                    ? li.getBoundingClientRect().width -
                        c.getBoundingClientRect().width
                    : 0
                })
                .filter((d) => Math.abs(d) > 0.5),
            }
          }
        )
      )
      for (const g of rows) {
        measured++
        const at = `${slug} [${g.id || "그리드"}] ${g.size} · ${how} · 부모 ${g.P.toFixed(1)}`
        const m = MIN(g.size, g.P, g.orientation)
        const GAP = GAPS[g.card]
        if (GAP === undefined) {
          bad.push(`${at} — 카드 variant 「${g.card}」를 모름`)
          continue
        }
        const n = Math.max(
          1,
          Math.floor((g.P + GAP) / (Math.min(m, g.P) + GAP))
        )
        const w = (g.P - GAP * (n - 1)) / n
        const cols = Math.min(n, g.items)
        if (g.cols !== cols)
          bad.push(`${at} — 열 ${g.cols} ≠ ${cols}(최소 ${m})`)
        const off = g.widths.filter((x) => Math.abs(x - w) > 0.5)
        if (off.length)
          bad.push(
            `${at} — 열 너비 ${off.map((x) => x.toFixed(1)).join(" · ")} ≠ ${w.toFixed(1)}(최소 ${m} · ${n}열)`
          )
        if (g.items > 1 && Math.abs(g.gap - GAP) > 0.01)
          bad.push(`${at} — 열 사이 ${g.gap} ≠ ${GAP}`)
        if (g.fill.length)
          bad.push(
            `${at} — 열을 채우지 않은 카드 ${g.fill.length}장(차 ${g.fill.map((d) => d.toFixed(1)).join(" · ")})`
          )
      }
    }
  }
  for (const slug of slugs)
    await runUnit(`/parts/${slug}`, LIMIT, (own) => one(own, slug)).catch((e) =>
      bad.push(failLine(`/parts/${slug}`, e))
    )
  await closeWithin(browser)
} catch (e) {
  // 목차 단위가 넘거나 페이지가 없음 — 이름 있는 실패 한 줄로
  bad.push(failLine("실행 오류", e))
} finally {
  server.stop()
}
if (!measured) bad.unshift("잰 그리드가 없다(데모에 CardGrid가 있는가)")
if (bad.length) {
  console.error(`카드 너비 검사 실패 ${bad.length}건`)
  for (const b of bad) console.error(`- ${b}`)
  console.error(`측정한 그리드 ${measured}번 · 페이지 ${pagesWith.join(" · ")}`)
  process.exit(1)
}
console.log(
  `카드 너비 검사 통과 — 부모 ${PARENTS.join(" · ")} × 그리드 · 측정 횟수 ${measured} · 페이지 ${pagesWith.join(" · ")}`
)
