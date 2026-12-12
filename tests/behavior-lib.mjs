// 화면 없는 동작(100-108) 테스트가 함께 쓰는 도구
import { WAIT_MS, hydratedPage, untouched } from "./lib.mjs"

/** 그룹(@id)의 보기를 고르고 고른 것이 될 때까지 — { click }으로 돌려준다 */
export const pick = (t, id, label) => ({
  click: async () => {
    const radio = t.page
      .locator(`[data-testid="${id}"]`)
      .getByRole("radio", { name: label, exact: true })
    await radio.check({ force: true })
    await t.page.waitForFunction(
      (el) => el.checked,
      await radio.elementHandle()
    )
  },
})

/** 주소가 정하는 보기(제어됨) — 누르기만 한다. 고른 것은 주소가 바뀐 뒤에 따라온다 */
export const press = (t, id, label) =>
  t.page
    .locator(`[data-testid="${id}"]`)
    .getByRole("radio", { name: label, exact: true })
    .click({ force: true })

/** 자바스크립트를 붙잡아 둔 채 연다 — 돌려준 함수를 호출하면 놓고 하이드레이션될 때까지 기다린다 */
export async function holdScripts(t, path, waitFor) {
  let release
  const gate = new Promise((r) => (release = r))
  await t.page.route("**/_next/static/**/*.js", async (route) => {
    await gate
    await route.continue()
  })
  await t.page.goto(`${t.base}${path}`, { waitUntil: "commit" })
  await t.page.waitForSelector(waitFor)
  t.ok(!(await isHydrated(t)), "아직 붙지 않음")
  return async () => {
    release()
    await hydratedPage(t.page)
    await t.wait(300)
  }
}
export const isHydrated = async (t) => !(await untouched(t.page))

/**
 * RSC 요청(미리 받기 빼고)을 센다 — 서버에서 화면을 받은 수.
 * settled(atLeast)는 atLeast개 이상 나가고 나간 것이 모두 끝날(응답 · 실패) 때까지 기다린다 — 고정 쉼 뒤 n을 한 번 읽던 패턴 대신(check:test-waits ㉗)
 */
export function countRsc(page) {
  const seen = []
  const open = new Set()
  const waiters = new Set()
  const check = () => {
    for (const w of waiters) w()
  }
  page.on("request", (r) => {
    if (!isRscFetch(r.headers())) return
    seen.push(r.url())
    open.add(r)
  })
  const end = (r) => {
    if (open.delete(r)) check()
  }
  page.on("requestfinished", end)
  page.on("requestfailed", end)
  return {
    get n() {
      return seen.length
    },
    reset() {
      seen.length = 0
    },
    list: seen,
    settled: (atLeast = 0) =>
      within(
        new Promise((done) => {
          const w = () => {
            if (seen.length < atLeast || open.size) return
            waiters.delete(w)
            done()
          }
          waiters.add(w)
          w()
        }),
        `RSC 요청 ${atLeast}개 이상 · 모두 끝남`
      ),
  }
}

/** RSC 요청(미리 받기 빼고)인가 — countRsc와 같은 판정 */
const isRscFetch = (h) =>
  h.rsc === "1" &&
  !h["next-router-prefetch"] &&
  !h["next-router-segment-prefetch"]

/**
 * 서버에서 화면을 받는 요청(RSC · 미리 받기 빼고)을 놓을 때까지 붙잡는다 — 다른 요청(미리 받기 · 정적 파일)은 바로 보낸다.
 * 「두 번 눌러도 받기 한 번」은 첫 받기가 아직 끝나지 않았을 때 두 번째 클릭이 와야 성립한다. 붙잡지 않고 실제 시간에 맡기면
 * 부하(동시 4)에서 두 번째 클릭이 첫 받기가 끝난 뒤에 와 컴포넌트가 맞게 다시 받는다(frame-5a UC-5A-05 「한 번: 2 ≠ 1」 · 주입 SLOWMO=1500 옛 패턴 3/3 실패 2026-12-10).
 * 근거: Playwright Route — 처리기가 기다린 뒤 route.continue()로 보낼 수 있다(https://playwright.dev/docs/api/class-route)
 * 돌려줌: n(붙잡은 수) · first(첫 요청을 붙잡으면 풀리는 약속) · release()(모두 보냄) · stop()(가로채기를 제거)
 */
export async function holdRsc(page) {
  const held = []
  let release
  const gate = new Promise((r) => (release = r))
  let seen
  const first = new Promise((r) => (seen = r))
  const handler = async (route) => {
    if (!isRscFetch(route.request().headers()))
      return route.continue().catch(() => {})
    held.push(route.request().url())
    seen()
    await gate
    await route.continue().catch(() => {})
  }
  await page.route(/_rsc=/, handler)
  return {
    get n() {
      return held.length
    },
    first,
    list: held,
    release: () => release(),
    stop: () => page.unroute(/_rsc=/, handler),
  }
}

/** 약속이 WAIT_MS 안에 풀리지 않으면 what으로 실패 — 조건(사건)을 기다린다. 쉼이 아니다 */
const within = (p, what) => {
  let timer
  return Promise.race([
    p,
    new Promise((_, no) => {
      timer = setTimeout(
        () => no(new Error(`${what} — ${WAIT_MS}ms 안에 오지 않음`)),
        WAIT_MS
      )
    }),
  ]).finally(() => clearTimeout(timer))
}

/**
 * 처리 중에 다시 클릭 — 첫 클릭의 받기(RSC)를 붙잡아 둔 채 나머지를 누르고, 전제(아직 받기 하나 · 버튼 처리 중)를 확인한 뒤 놓는다.
 * 끝은 버튼의 처리 중(data-pending)이 풀린 때(조건)다. 돌려줌: 그동안 나간 RSC 요청 수(countRsc).
 * 고정 쉼 뒤 한 번 읽던 패턴(t.wait(1500) → rsc.n)을 바꾼다 — 두 번째 클릭이 첫 받기 안에 오는 것을 테스트가 보장한다(holdRsc 머리말)
 */
export async function pressWhilePending(t, locator, { times = 2 } = {}) {
  const rsc = countRsc(t.page)
  const hold = await holdRsc(t.page)
  try {
    await locator.click()
    await within(hold.first, "처리 중에 다시 누름 — 첫 누름의 받기")
    for (let i = 1; i < times; i++) await locator.click({ force: true })
    t.eq(hold.n, 1, "전제: 누르는 동안 붙잡은 받기 하나")
    t.ok(
      (await locator.getAttribute("data-pending")) !== null,
      "전제: 나머지를 누르는 동안 버튼이 처리 중"
    )
  } finally {
    hold.release()
  }
  await locator
    .and(t.page.locator(":not([data-pending])"))
    .waitFor({ timeout: WAIT_MS })
  await hold.stop()
  return rsc.n
}
