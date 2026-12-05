// 시간 제한 단위(scripts/lib/line-timeout.mjs runUnit)의 엔진 쪽 사라짐 기록 시험(결정 141)
//   원인 꼴: 「page.evaluate: Target page, context or browser has been closed」만 남으면 엔진 충돌 · 브라우저 끊김 · 시험의 닫음을 가를 수 없다
//   (스팀덱 webkit tooltip UC-63-04 · 게이트 ae6ca8c). runUnit이 맡은 맥락의 쪽 충돌 · 브라우저 끊김을 실패 줄에 붙이는지 본다 — chromium으로 일부러 일으킨다
import assert from "node:assert/strict"
import { test } from "node:test"

import { chromium } from "playwright"

import { failLine, runUnit } from "./lib/line-timeout.mjs"

const fail = async (fn) => {
  try {
    await runUnit("시험 · 단위", 30_000, fn)
  } catch (err) {
    return failLine("시험 · 단위", err)
  }
  assert.fail("거절되지 않음")
}

test("페이지 충돌 — 실패 줄에 「페이지 충돌」", async () => {
  const browser = await chromium.launch()
  try {
    const line = await fail(async (own) => {
      const ctx = own(await browser.newContext())
      const page = await ctx.newPage()
      // chromium 쪽 프로세스를 죽인다(엔진의 쪽 충돌 흉내) — 뒤의 evaluate가 거절된다
      // 붙기 전: chrome://crash는 쪽 프로세스를 죽이는 주소라 붙을 앱이 없다
      await page.goto("chrome://crash").catch(() => {})
      await page.evaluate(() => 1)
    })
    assert.match(line, /엔진: .*페이지 충돌/, line)
  } finally {
    await browser.close()
  }
})

test("브라우저 끊김 — 실패 줄에 「브라우저 끊김」", async () => {
  const browser = await chromium.launch()
  const line = await fail(async (own) => {
    const ctx = own(await browser.newContext())
    const page = await ctx.newPage()
    // 브라우저 프로세스가 죽은 꼴 — 시험 밖에서 브라우저가 닫힌다
    await browser.close()
    await page.evaluate(() => 1)
  })
  assert.match(line, /엔진: .*브라우저 끊김/, line)
})

test("시험의 단언 실패 — 엔진 기록을 붙이지 않음 · 단위가 끝나며 닫는 것은 사라짐이 아님", async () => {
  const browser = await chromium.launch()
  try {
    const line = await fail(async (own) => {
      const ctx = own(await browser.newContext())
      await ctx.newPage()
      throw new Error("값이 다름")
    })
    assert.equal(line, "시험 · 단위 — 값이 다름")
    // 앞 단위의 닫음이 다음 단위에 끊김으로 남지 않음
    const ok = await runUnit("다음 단위", 30_000, async (own) => {
      const ctx = own(await browser.newContext())
      const page = await ctx.newPage()
      return page.evaluate(() => 2)
    })
    assert.equal(ok, 2)
  } finally {
    await browser.close()
  }
})
