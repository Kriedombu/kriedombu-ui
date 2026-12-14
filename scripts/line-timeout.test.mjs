// 시간 제한 단위(scripts/lib/line-timeout.mjs runUnit)의 엔진 쪽 사라짐 기록 테스트(결정 141)
//   원인 패턴: 「page.evaluate: Target page, context or browser has been closed」만 남으면 엔진 충돌 · 브라우저 끊김 · 테스트의 닫음을 가를 수 없다
//   (리눅스 기계 webkit tooltip UC-63-04 · 게이트 ae6ca8c). runUnit이 맡은 맥락의 페이지 충돌 · 브라우저 끊김을 실패 줄에 붙이는지 본다 — chromium으로 일부러 일으킨다
import assert from "node:assert/strict"
import { test } from "node:test"

import { chromium } from "playwright"

import {
  failLine,
  kernelNotes,
  osEvidence,
  runUnit,
} from "./lib/line-timeout.mjs"

const fail = async (fn) => {
  try {
    await runUnit("테스트 · 단위", 30_000, fn)
  } catch (err) {
    return failLine("테스트 · 단위", err)
  }
  assert.fail("거절되지 않음")
}

test("페이지 충돌 — 실패 줄에 「페이지 충돌」", async (t) => {
  const browser = await chromium.launch()
  try {
    const line = await fail(async (own) => {
      const ctx = own(await browser.newContext())
      const page = await ctx.newPage()
      // chromium 페이지 프로세스를 죽인다(엔진의 페이지 충돌 흉내) — 뒤의 evaluate가 거절된다
      // 하이드레이션 전: chrome://crash는 페이지 프로세스를 죽이는 주소라 붙을 앱이 없다
      await page.goto("chrome://crash").catch(() => {})
      await page.evaluate(() => 1)
    })
    t.diagnostic(`실패 줄: ${line}`) // 기계마다 붙는 증거를 로그에서 본다
    assert.match(line, /엔진: .*페이지 충돌/, line)
    // 결정 157 — 충돌이면 엔진 버전과 운영체제 쪽 증거가 같은 줄에
    assert.match(line, /버전 chromium \d+\./, line)
    assert.match(
      line,
      process.platform === "linux"
        ? / · 커널: /
        : process.platform === "darwin"
          ? / · 충돌 보고: /
          : / · 운영체제 기록: /,
      line
    )
  } finally {
    await browser.close()
  }
})

// 리눅스 기계 커널 기록(2026-12-06 22:06:30 · 게이트 e8b5736 check:parts webkit)과 같은 형식 — journalctl -k -o short-iso
const KERNEL = [
  "2026-12-06T22:06:20+0900 deck kernel: usb 1-1: new device",
  "2026-12-06T22:06:30+0900 deck kernel: eadedCompositor[10677]: segfault at 0 ip 00007f3a1c2b4e10 sp 00007f39f8bfe6a0 error 4 in libWPEWebKit-2.0.so.1.12.0[7f3a1b000000+2a00000] likely on CPU 3 (core 3, socket 0)",
  "2026-12-07T03:11:02+0900 deck kernel: chrome-headless: potentially unexpected fatal signal 11.",
  "2026-12-07T03:11:03+0900 deck kernel: WebKitWebProces/4243: potentially unexpected fatal signal 6.",
  "2026-12-06T22:07:01+0900 deck kernel: Out of memory: Killed process 4242 (WebKitWebProces) total-vm:9000000kB",
].join("\n")

test("커널 기록 줄이기 — segfault는 프로세스 · 주소 · 라이브러리, 처리되지 않은 신호는 프로세스 · 번호, OOM은 앞부분, 다른 줄은 뺌(결정 157)", () => {
  assert.deepEqual(kernelNotes(KERNEL), [
    "03:11:02 chrome-headless fatal signal 11",
    "03:11:03 WebKitWebProces/4243 fatal signal 6",
    "22:07:01 Out of memory: Killed process 4242 (WebKitWebProces) total-vm:9000000kB",
  ])
  assert.deepEqual(
    kernelNotes(KERNEL, 9)[0],
    "22:06:30 eadedCompositor[10677] segfault at 0 in libWPEWebKit-2.0.so.1.12.0"
  )
  assert.deepEqual(kernelNotes("2026-12-06T22:06:20+0900 deck kernel: usb"), [])
})

test("운영체제 증거 — 리눅스는 단위 시작 5초 전부터의 journalctl -k · 못 읽으면 그렇다고(결정 157)", async () => {
  const calls = []
  const read = async (cmd, args) => {
    calls.push([cmd, ...args])
    return KERNEL
  }
  const note = await osEvidence(1_765_026_390_000, { platform: "linux", read })
  assert.equal(
    note,
    "커널: 03:11:02 chrome-headless fatal signal 11 · 03:11:03 WebKitWebProces/4243 fatal signal 6 · 22:07:01 Out of memory: Killed process 4242 (WebKitWebProces) total-vm:9000000kB"
  )
  assert.deepEqual(calls[0].slice(0, 4), [
    "journalctl",
    "-k",
    "--since",
    "@1765026385",
  ])
  assert.equal(
    await osEvidence(0, { platform: "linux", read: async () => "" }),
    "커널: segfault · OOM 없음"
  )
  assert.equal(
    await osEvidence(0, { platform: "linux", read: async () => null }),
    "커널: 못 읽음(journalctl)"
  )
})

test("실패 줄 자르기 — 오류 글이 길어도 엔진 기록은 남음(결정 157)", () => {
  const err = new Error(`${"가".repeat(500)} — 엔진: 페이지 충돌 · 커널: x`)
  err.kuiEngine = "페이지 충돌 · 커널: x"
  const line = failLine("단위", err)
  assert.ok(line.endsWith(" — 엔진: 페이지 충돌 · 커널: x"), line)
  assert.equal(
    line.length,
    "단위 — ".length + 300 + " — 엔진: 페이지 충돌 · 커널: x".length
  )
})

test("브라우저 끊김 — 실패 줄에 「브라우저 끊김」", async () => {
  const browser = await chromium.launch()
  const line = await fail(async (own) => {
    const ctx = own(await browser.newContext())
    const page = await ctx.newPage()
    // 브라우저 프로세스가 죽은 패턴 — 테스트 밖에서 브라우저가 닫힌다
    await browser.close()
    await page.evaluate(() => 1)
  })
  assert.match(line, /엔진: .*브라우저 끊김/, line)
})

test("테스트의 단언 실패 — 엔진 기록을 붙이지 않음 · 단위가 끝나며 닫는 것은 사라짐이 아님", async () => {
  const browser = await chromium.launch()
  try {
    const line = await fail(async (own) => {
      const ctx = own(await browser.newContext())
      await ctx.newPage()
      throw new Error("값이 다름")
    })
    assert.equal(line, "테스트 · 단위 — 값이 다름")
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
