// 104 useAttemptKey — 명세 70의 시험 줄 · UC-104 · 05 60·70-20
import { pick } from "../behavior-lib.mjs"
import { hydrated } from "../overlay-lib.mjs"
import { WAIT_MS } from "../lib.mjs"

const keys = async (t, id = "keys") =>
  ((await t.$(`@${id}`).textContent()) ?? "").split(" ").filter(Boolean)
const answer = (t, label) => pick(t, "answer", label)
/** 결과가 n개 올 때까지 */
const settled = (t, n) =>
  t.page.waitForFunction(
    (k) =>
      (document.querySelector('[data-testid="results"]')?.textContent ?? "")
        .split(" ")
        .filter(Boolean).length >= k,
    n,
    { timeout: WAIT_MS }
  )
const start = async (t) => {
  await t.open()
  await hydrated(t, '[data-testid="send"]')
}

export default {
  slug: "attempt-key",
  tests: {
    "UC-104-01 · 05 같은 내용으로 두 번 — 같은 키 · 서버 효과 하나": async (
      t
    ) => {
      // 가짜 서버의 답 0.3초(setTimeout) — 쥔 시계로. 두 번 누름이 답 앞에 드는지를 실제 시간에 맡기면 부하에서 둘째 누름이 답 뒤로 나가 새 키가 된다
      await t.openHeld()
      await hydrated(t, '[data-testid="send"]')
      await t.$("@send").click()
      await t.$("@send").click()
      await t.tick(300)
      await settled(t, 2)
      const k = await keys(t)
      t.eq(k.length, 2, "보낸 수")
      t.eq(k[0], k[1], "같은 키")
      t.ok(/^[0-9a-f-]{36}$/.test(k[0]), `무작위 UUID ${k[0]}`)
      t.eq(await t.$("@effects").textContent(), "1", "서버 효과")
    },
    "UC-104-05 빠르게 열 번(동시 요청) — 모두 같은 키 · 효과 하나": async (
      t
    ) => {
      await start(t)
      await t.$("@send-10").click()
      await settled(t, 10)
      const k = await keys(t)
      t.eq(k.length, 10, "보낸 수")
      t.eq(new Set(k).size, 1, "키 하나")
      t.eq(await t.$("@effects").textContent(), "1", "서버 효과")
      // 제출 단추를 응답 전(300ms 안)에 열 번
      await t.open()
      await hydrated(t, '[data-testid="send"]')
      await t.$("@send").evaluate((b) => {
        for (let i = 0; i < 10; i++) b.click()
      })
      await settled(t, 10)
      t.eq(new Set(await keys(t)).size, 1, "누름 열 번의 키 하나")
      t.eq(await t.$("@effects").textContent(), "1", "누름 열 번의 효과")
    },
    "UC-104-02 · 05-20 내용이 바뀌면 새 키 · A → B → A도 새 키": async (t) => {
      await start(t)
      await answer(t, "끊김").click()
      const memo = t.$("@attempt-memo")
      await t.$("@send").click()
      await settled(t, 1)
      await memo.fill("경비실")
      await t.$("@send").click()
      await settled(t, 2)
      await memo.fill("문 앞")
      await t.$("@send").click()
      await settled(t, 3)
      const [a, b, a2] = await keys(t)
      t.ok(a !== b, "B는 새 키")
      t.ok(a2 !== a && a2 !== b, "다시 A도 새 키")
    },
    "UC-104-03 끊김 · 500 → settle(false) → 다시 시도는 같은 키": async (t) => {
      await start(t)
      for (const label of ["끊김", "500"]) {
        await t.open()
        await hydrated(t, '[data-testid="send"]')
        await answer(t, label).click()
        await t.$("@send").click()
        await settled(t, 1)
        await t.$("@send").click()
        await settled(t, 2)
        const [a, b] = await keys(t)
        t.eq(a, b, `${label} 뒤 같은 키`)
        // 다음에 성공하면 그 키로 효과 하나
        await answer(t, "성공").click()
        await t.$("@send").click()
        await settled(t, 3)
        t.eq((await keys(t))[2], a, `${label} 뒤 성공도 같은 키`)
        t.eq(await t.$("@effects").textContent(), "1", "효과")
      }
    },
    "UC-104-04 성공 · 거절 → settle(true) → 같은 내용도 새 키": async (t) => {
      for (const label of ["성공", "거절"]) {
        await start(t)
        await answer(t, label).click()
        await t.$("@send").click()
        await settled(t, 1)
        await t.$("@send").click()
        await settled(t, 2)
        const [a, b] = await keys(t)
        t.ok(a !== b, `${label} 뒤 새 키`)
      }
    },
    "UC-104-06 crypto.randomUUID가 없어도 죽지 않음 · createKey를 주면 그것":
      async (t) => {
        await t.page.addInitScript(() => {
          Object.defineProperty(Crypto.prototype, "randomUUID", {
            value: undefined,
            configurable: true,
          })
        })
        await start(t)
        await t.$("@send").click()
        await settled(t, 1)
        const [k] = await keys(t)
        t.ok(/^[0-9a-z]+-[0-9a-z]+$/.test(k), `시각 + 난수 ${k}`)
        // 앱이 준 만들기
        await t.$("@custom-send").click()
        await t.$("@custom-send").click()
        await t.$("@custom-a").click()
        await t.$("@custom-send").click()
        await t.$("@custom-settle").click()
        await t.$("@custom-send").click()
        t.eq(
          await keys(t, "custom-keys"),
          ["app-1", "app-1", "app-2", "app-3"],
          "앱의 키"
        )
      },
    "UC-104-08 시계를 하루 옮겨도 내용이 같으면 같은 키(시각으로 갈리지 않음)":
      async (t) => {
        // 쥔 시계(심기만 한 시계는 실제 시간을 따라 흐른다 — check:test-waits ⑬) · 하루는 쪽의 시각에서 센다
        await t.openHeld()
        await hydrated(t, '[data-testid="send"]')
        await answer(t, "끊김").click()
        await t.$("@send").click()
        await t.page.clock.runFor(400)
        await settled(t, 1)
        const now = await t.page.evaluate(() => Date.now())
        await t.page.clock.setSystemTime(now + 86_400_000)
        await t.$("@send").click()
        await t.page.clock.runFor(400)
        await settled(t, 2)
        const [a, b] = await keys(t)
        t.eq(a, b, "하루 뒤 같은 키")
      },
    "05-20 새로고침하면 새 키(화면에 있는 동안만)": async (t) => {
      await start(t)
      await answer(t, "끊김").click()
      await t.$("@send").click()
      await settled(t, 1)
      const [a] = await keys(t)
      await t.page.reload()
      await hydrated(t, '[data-testid="send"]')
      await answer(t, "끊김").click()
      await t.$("@send").click()
      await settled(t, 1)
      const [b] = await keys(t)
      t.ok(a !== b, "새로고침 뒤 새 키")
    },
  },
}
