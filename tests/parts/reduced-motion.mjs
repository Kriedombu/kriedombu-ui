// 107 useReducedMotion · ScrollTop — 명세 70의 테스트 · UC-107 · 05 60·70-34(ScrollTop은 앱이 고름 — 데모 셸에 둠)
import { hydrated } from "../overlay-lib.mjs"
import { WAIT_MS } from "../lib.mjs"

const scrollY = (t) => t.page.evaluate(() => Math.round(window.scrollY))
const start = async (t, q = "") => {
  await t.page.goto(`${t.base}/parts/reduced-motion${q}`, { waitUntil: "load" })
  await hydrated(t, '[data-testid="to-other"]')
}
/** 이동 링크 줄이 화면 가운데쯤 오게 내린다(약 800 이상) */
const scrollDown = async (t) => {
  await t.page.evaluate(() => {
    const el = document.querySelector('[data-testid="moves"]')
    window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 300)
  })
  // 스크롤 · 헤더가 멈춘 뒤의 위치
  await t.scrolledTo(null)
  const y = await scrollY(t)
  t.ok(y >= 800, `내린 위치 ${y}`)
  return y
}

export default {
  slug: "reduced-motion",
  tests: {
    "UC-107-01 서버 · 하이드레이션 전은 true(모션 없음) · 붙은 뒤 설정값":
      Object.assign(
        async (t) => {
          const page = await (
            await t.page.request.get(`${t.base}/parts/reduced-motion`)
          ).text()
          t.ok(/data-testid="rm"[^>]*>true</.test(page), "서버 HTML은 true")
          t.ok(/transition:none/.test(page), "서버 HTML은 모션 없음")
          await start(t)
          t.eq(await t.$("@rm").textContent(), "false", "붙은 뒤(설정 없음)")
        },
        { context: { reducedMotion: "no-preference" } }
      ),
    "UC-107-02 설정을 켰다 끄면 바로 따름 · 모션도 따름": Object.assign(
      async (t) => {
        await start(t)
        t.eq(await t.$("@rm").textContent(), "false", "처음")
        t.eq(await t.css("@mover", "transition-duration"), "0.3s", "모션 있음")
        await t.page.emulateMedia({ reducedMotion: "reduce" })
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="rm"]')?.textContent === "true"
        )
        t.eq(await t.css("@mover", "transition-property"), "none", "모션 없음")
        await t.page.emulateMedia({ reducedMotion: "no-preference" })
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="rm"]')?.textContent ===
            "false"
        )
      },
      { context: { reducedMotion: "no-preference" } }
    ),
    "UC-107-03 · 04 내린 채 다른 경로로 → 맨 위 · 뒤로 → 전 위치": async (
      t
    ) => {
      await start(t)
      const y = await scrollDown(t)
      await t.$("@to-other").click()
      await t.page.waitForURL("**/parts/focus-ring")
      await t.page.locator("h1").filter({ hasText: "포커스 링" }).waitFor()
      await t.page.waitForFunction(() => window.scrollY === 0, null, {
        timeout: WAIT_MS,
      })
      t.eq(await scrollY(t), 0, "새 경로는 맨 위")
      await t.page.goBack()
      await t.page.waitForURL("**/parts/reduced-motion")
      await t.page.locator("h1").filter({ hasText: "동작 줄이기" }).waitFor()
      await t.page.waitForFunction(
        (want) => Math.abs(window.scrollY - want) <= 2,
        y,
        { timeout: WAIT_MS }
      )
      t.near(await scrollY(t), y, 2, "뒤로는 전 위치")
    },
    "해시 뒤로(경로 그대로) 다음의 다른 경로 → 맨 위": async (t) => {
      // 뒤로 · 앞으로 표시(popstate)를 경로가 바뀐 그림에서만 지우면, 경로가 바뀌지 않는 popstate(해시 뒤로 · 그림 전에 되돌아온 뒤로)의
      // 표시가 남아 다음 링크 이동이 맨 위로 가지 않았다 — 표시는 그 popstate의 경로와 맞을 때만 쓴다(리눅스 기계 맞추기 같은 패턴 훑기 2026-12-03)
      await start(t)
      await t.$("@to-hash").click()
      await t.page.waitForURL(/#scroll-end$/)
      await t.page.goBack()
      await t.page.waitForURL((u) => !u.hash)
      await scrollDown(t)
      await t.$("@to-other").click()
      await t.page.waitForURL("**/parts/focus-ring")
      await t.page.locator("h1").filter({ hasText: "포커스 링" }).waitFor()
      await t.page.waitForFunction(() => window.scrollY === 0, null, {
        timeout: WAIT_MS,
      })
      t.eq(await scrollY(t), 0, "새 경로는 맨 위")
    },
    "UC-107-05 조건 바꾸기 · 해시 · 첫 렌더는 스크롤을 건드리지 않음": async (
      t
    ) => {
      await start(t)
      const y = await scrollDown(t)
      await t.$("@to-query").click()
      await t.page.waitForURL("**/parts/reduced-motion?sort=name")
      await t.wait(300)
      t.eq(await scrollY(t), y, "조건 바꾸기 — 그대로")
      await t.$("@to-hash").click()
      await t.page.waitForURL(/#scroll-end$/)
      await t.wait(300)
      const atHash = await scrollY(t)
      t.ok(atHash > y, `해시 — 그 위치로(${atHash})`)
      // 해시 주소로 들어온 첫 렌더 — 맨 위로 되돌리지 않는다
      await t.page.goto(`${t.base}/parts/reduced-motion#scroll-end`, {
        waitUntil: "load",
      })
      await hydrated(t, '[data-testid="to-other"]')
      await t.wait(300)
      t.ok((await scrollY(t)) > 800, "첫 렌더의 해시 위치")
    },
  },
}
