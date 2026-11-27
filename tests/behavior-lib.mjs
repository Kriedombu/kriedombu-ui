// 화면 없는 동작(100-108) 시험이 함께 쓰는 도구

/** 묶음(@id)의 보기를 고르고 고른 것이 될 때까지 — { click }으로 돌려준다 */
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

/** 주소가 정하는 보기(조절됨) — 누르기만 한다. 고른 것은 주소가 바뀐 뒤에 따라온다 */
export const press = (t, id, label) =>
  t.page
    .locator(`[data-testid="${id}"]`)
    .getByRole("radio", { name: label, exact: true })
    .click({ force: true })

/** 자바스크립트를 붙잡아 둔 채 연다 — 돌려준 함수를 부르면 놓고 붙을 때까지 기다린다 */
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
    await t.page.waitForFunction(
      () =>
        Object.keys(document.querySelector("main") ?? {}).some((k) =>
          k.startsWith("__react")
        ),
      null,
      { timeout: 15000 }
    )
    await t.wait(300)
  }
}
export const isHydrated = (t) =>
  t.page.evaluate(() =>
    Object.keys(document.querySelector("main") ?? {}).some((k) =>
      k.startsWith("__react")
    )
  )

/** RSC 요청(미리 받기 빼고)을 센다 — 서버에서 화면을 받은 수 */
export function countRsc(page) {
  const seen = []
  page.on("request", (r) => {
    const h = r.headers()
    if (h.rsc !== "1") return
    if (h["next-router-prefetch"] || h["next-router-segment-prefetch"]) return
    seen.push(r.url())
  })
  return {
    get n() {
      return seen.length
    },
    reset() {
      seen.length = 0
    },
    list: seen,
  }
}
