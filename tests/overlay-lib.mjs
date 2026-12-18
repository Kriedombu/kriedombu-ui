// 다이얼로그 그룹(56-63) 테스트가 함께 쓰는 도구
import { AsyncLocalStorage } from "node:async_hooks"

import { WAIT_MS, hydratedEl, hydratedPage } from "./lib.mjs"

export const SLOTS = ["confirm-dialog", "form-dialog", "drawer", "bottom-sheet"]

// 끌기 테스트는 혼자 돈다 — 파이어폭스는 한 브라우저의 페이지들이 마우스 하나를 나눠 써서, 옆 테스트의 클릭이 끌기에 섞이고
// 끌기의 포인터 붙잡기가 옆 테스트의 클릭을 삼킨다(PARTS_CONCURRENCY=2에서 측정 · 하나면 통과)
let solo = null
let using = 0
/** 혼자 도는 테스트 안에서 호출한 shared는 기다리지 않는다 */
const mine = new AsyncLocalStorage()
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
export async function alone(fn) {
  while (solo) await solo
  let done
  solo = new Promise((r) => (done = r))
  while (using > 0) await pause(20)
  try {
    return await mine.run(true, fn)
  } finally {
    solo = null
    done()
  }
}
export async function shared(fn) {
  if (mine.getStore()) return fn()
  while (solo) await solo
  using++
  try {
    return await fn()
  } finally {
    using--
  }
}

/** 버튼으로 열고 다 나타날 때까지 */
export async function openBy(t, id, slot) {
  await hydrated(t, `[data-testid="${id}"]`)
  await shared(() => t.$(`@${id}`).click())
  await shown(t, slot)
}
/** 하이드레이션 후 그 요소가 React 것일 때까지 — 페이지의 일부가 늦게 하이드레이션되면 먼저 누른 것은 사라진다(tests/lib.mjs hydratedEl) */
export const hydrated = (t, sel) => hydratedEl(t.page, sel)
export async function shown(t, slot) {
  try {
    await t.page
      .locator(`[data-slot="${slot}"]`)
      .first()
      .waitFor({ state: "visible", timeout: WAIT_MS })
  } catch {
    const why = await t.page.evaluate((s) => {
      const el = document.querySelector(`[data-slot="${s}"]`)
      const b = el?.getBoundingClientRect()
      return JSON.stringify({
        n: document.querySelectorAll(`[data-slot="${s}"]`).length,
        box: b && [b.x, b.y, b.width, b.height].map(Math.round),
        url: location.search,
        active: document.activeElement?.getAttribute("data-testid"),
      })
    }, slot)
    throw new Error(`${slot} 안 보임 ${why}`)
  }
  await settle(t)
}
/** 열고 닫는 모션이 끝날 때까지 — 가림막 · 다이얼로그 · 드로어 · 오버레이(메뉴 · 달력 포함) · 툴팁(63 — 들어올 때 scale 0.9 + 4px 0.15초) */
export async function settle(t) {
  await t.page.waitForFunction(
    () =>
      !document.querySelector("[data-entering], [data-exiting]") &&
      [
        ...document.querySelectorAll(
          ".kui-backdrop, .kui-dialog-container, .kui-sheet, .kui-popover, .kui-tooltip"
        ),
      ].every((el) => !el.getAnimations().length),
    null,
    { timeout: WAIT_MS }
  )
}
export async function gone(t, slot, n = 0) {
  await t.page.waitForFunction(
    ([s, k]) =>
      document.querySelectorAll(`[data-slot="${s}"]`).length === k &&
      !document.querySelector("[data-exiting]"),
    [slot, n],
    { timeout: WAIT_MS }
  )
}
export const count = (t, slot) =>
  t.page.locator(`[data-slot="${slot}"]`).count()

/** 포커스 있는 것의 이름 — 테스트 자리 → 조각 이름 → id → 태그 */
export const focus = (t) =>
  t.page.evaluate(() => {
    const a = document.activeElement
    return (
      a?.getAttribute("data-testid") ??
      a?.getAttribute("data-slot") ??
      (a?.id || a?.tagName.toLowerCase()) ??
      ""
    )
  })
/** 포커스가 그것이 될 때까지(다이얼로그가 닫히고 프레임을 기다려 돌려준다) — 상한은 시각(WAIT_MS)으로 센다(되풀이 수로 세면 부하에서 길이가 들쭉날쭉) */
export async function focusIs(t, want, what = "포커스") {
  let got = ""
  const end = Date.now() + WAIT_MS
  for (;;) {
    got = await focus(t)
    if (got === want || Date.now() > end) break
    await t.wait(60)
  }
  t.eq(got, want, what)
}
/**
 * focusIs의 쥔 시계 버전(t.openHeld) — 다이얼로그가 닫힌 뒤 포커스를 돌려주는 일(react-aria FocusScope · 프레임 rAF)이 쥔 시계 안이라
 * 기다리는 동안 앱 시계를 한 템플릿(16ms)씩 옮긴다. 상한은 실제 시각(WAIT_MS). read로 포커스의 다른 값(aria-label 등)을 읽을 수 있다
 */
export async function focusIsHeld(t, want, what = "포커스", read = focus) {
  let got = ""
  const end = Date.now() + WAIT_MS
  for (;;) {
    got = await read(t)
    if (got === want || Date.now() > end) break
    await t.tick(16)
    await t.wait(60)
  }
  t.eq(got, want, what)
}
export const isCovered = (t) =>
  t.page.evaluate(() =>
    document.documentElement.hasAttribute("data-kui-overlay")
  )
/** 가림막의 빈 위치를 클릭 */
export const outside = (t) => t.page.mouse.click(4, 4)
/** 이름과 설명 */
export const named = (t, sel) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((el) => {
      const text = (ids) =>
        (ids ?? "")
          .split(" ")
          .filter(Boolean)
          .map((i) => document.getElementById(i)?.textContent?.trim() ?? "?")
          .join(" ")
      return {
        role: el.getAttribute("role"),
        name:
          el.getAttribute("aria-label") ??
          text(el.getAttribute("aria-labelledby")),
        description: text(el.getAttribute("aria-describedby")),
      }
    })
/** 앞 화면을 하나 만들고 데모로 온다 — 뒤로 가기를 검사하려면 같은 문서의 앞 항목이 있어야 한다 */
export async function comeFrom(t, slug, query = "") {
  await t.page.goto(`${t.base}/`, { waitUntil: "load" })
  await hydratedPage(t.page)
  await t.page.locator(`a[href="/parts/${slug}"]`).click()
  await t.page.waitForURL(`**/parts/${slug}`)
  await t.page.locator("h1").filter({ hasText: " — " }).waitFor()
  if (query)
    await t.page.evaluate(
      (q) => history.replaceState(history.state, "", q),
      query
    )
  await t.wait(300)
}
export const path = (t) => new URL(t.page.url()).pathname
/** 쳐서 바꾸고 화면이 따라올 때까지 */
export const num = (t, id) => t.$(`@${id}`).textContent()

/**
 * 열린 드로어 · 시트의 선(결정 225) — 제목 왼쪽 끝과, 몸통 안 보이는 조작 요소(링크 · 버튼 · 입력 · 체크 · 라디오) 상자의 가장 왼쪽 끝.
 * 드로어 몸통 여백 안에 제 여백을 가진 패널(사이드 메뉴 · 목록)을 넣으면 행이 제목보다 그만큼 들어간다(어드민 드로어 32 ↔ 제목 16) —
 * 이 레포의 드로어 기준선은 「행 상자 = 제목 시작선」(SiteFrame 메뉴 · 필터 시트 · 어드민 사이드 메뉴). 쓰는 곳: t.eq(start, title)
 * dlg — 드로어 · 시트 다이얼로그(기본 첫 열린 .kui-sheet). 돌려주는 at은 가장 왼쪽 요소(실패 메시지용)
 */
export const sheetLines = (t, dlg = '[role="dialog"].kui-sheet') =>
  t.page
    .locator(dlg)
    .first()
    .evaluate((d) => {
      const title = d.querySelector(".kui-dialog-title").getBoundingClientRect()
      const body = d.querySelector(".kui-sheet-body")
      const rows = [
        ...body.querySelectorAll(
          'a[href], button, input, select, textarea, [role="checkbox"], [role="radio"], [role="switch"]'
        ),
      ]
        .filter((e) => e.checkVisibility({ visibilityProperty: true }))
        // 체크박스 · 라디오의 네이티브 입력은 행 안의 컨트롤이다 — 행 상자(감싼 label)를 잰다
        .map((e) =>
          e.matches('input[type="checkbox"], input[type="radio"]')
            ? (e.closest("label") ?? e)
            : e
        )
        .map((e) => [e, e.getBoundingClientRect()])
        .filter(([, b]) => b.width > 1 && b.height > 1)
      const [el, b] = rows.reduce((m, r) => (r[1].left < m[1].left ? r : m))
      return {
        title: Math.round(title.left),
        start: Math.round(b.left),
        at: `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} 「${el.textContent.trim().slice(0, 12)}」`,
      }
    })
