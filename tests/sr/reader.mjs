// 스크린 리더 대본 테스트(D17) — 스크린 리더 고르기 · 웹 내용 들어가기 · 끝까지 훑기. 맥 = VoiceOver(WebKit) · Windows = NVDA(Chromium)
// 근거: Guidepup(https://www.guidepup.dev) · @guidepup/playwright 0.21 — voiceOverTest · nvdaTest가 스크린 리더를 켜고 끈다
//   맥: Guidepup의 navigateToWebContent는 VoiceOver가 영어로 「item chooser」 · 「web content」라고 말해야 지나가서 한국어 맥에서 멈춘다
//   (guidepup-playwright #51 「navigateToWebContent only works with VoiceOver in English」 · 2026-12-09 이 맥에서 3분 멈춤 재현).
//   같은 이슈의 방법 1 — 시작 표시 버튼에 키보드 포커스를 두고 VoiceOver 커서를 포커스로 옮긴 뒤 표시 이름을 읽었는지로 확인 — 은 언어와 상관없다
//   Windows: nvda.navigateToWebContent는 창 제목 · 키 입력만 써서 한국어 NVDA에서 돌았다(2026-12-09 스팀덱 탐침 0)
import { macOSActivateId } from "@guidepup/guidepup"
import { nvdaTest, voiceOverTest } from "@guidepup/playwright"
import { expect } from "@playwright/test"

import { WAIT_MS } from "../lib.mjs"

export const WIN = process.platform === "win32"
export const READER = WIN ? "nvda" : "voiceover"

/** 스크린 리더 하나를 `sr`로 받는 테스트 — 맥은 VoiceOver, Windows는 NVDA */
export const test = WIN
  ? nvdaTest.extend({ sr: async ({ nvda }, provide) => provide(nvda) })
  : voiceOverTest.extend({
      sr: async ({ voiceOver }, provide) => provide(voiceOver),
    })

// Playwright가 띄운 브라우저 앱(@guidepup/playwright applicationIdMap과 같은 값)
const APP = {
  webkit: "org.webkit.Playwright",
  chromium: "com.google.chrome.for.testing",
}
const MARK = "kui-sr-start"
// 끝 표시 — 기호 없는 글자만(한국어 NVDA는 '-'를 「대시」로 읽어 「kui-sr-end」가 어긋났다 · 2026-12-09 스팀덱)
export const END = "kuisrend"
// NVDA 시작 표시 — 같은 이유로 기호 없는 글자만
const START = "kuisrstart"

/** 웹 내용의 맨 앞에 스크린 리더 커서를 두고 읽은 말 기록을 비운다 — 맥은 다음 next()가 첫 요소를 읽고, NVDA는 시작 표시에서 ↓로 읽은 첫 줄(h1)을 돌려준다 */
export async function enterWebContent(page, sr, browserName) {
  let first = ""
  // 끝 표시 — 페이지 맨 뒤의 보이지 않는 글. 스크린 리더가 이 말을 읽으면 문서 끝.
  // 「같은 말 세 번 = 끝」은 같은 이름 버튼이 이어지는 페이지에서 끝으로 오판했고(NVDA button 3걸음 · 2026-12-09 스팀덱),
  // VoiceOver는 떠 있는 「맨 위로」와 빈 말 사이를 맴돌아 끝나지 않았다(back-to-top 300걸음)
  await page.evaluate((m) => {
    const el = document.createElement("p")
    el.id = m
    el.textContent = m
    // 포커스를 받을 수 있게 — Guidepup NVDA 진입은 body 가운데를 누른 뒤 Tab을 한 번 누른다(navigateNVDAtoWebContent readNextFocusableItem).
    // 누른 위치 뒤에 포커스 받을 요소가 없으면 Tab이 문서를 나가 Chrome 툴바(「Tab Search」)로 가고, 그 뒤 ↓는 빈 말만 돌려준다
    // (aspect-ratio 등 8페이지가 30분 제한까지 멈춤 · 2026-12-09 스팀덱) — 끝 표시가 언제나 그 다음 위치가 된다
    el.tabIndex = 0
    el.style.cssText =
      "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"
    document.body.append(el)
  }, END)
  if (WIN) {
    // Guidepup 창 찾기는 NVDA가 읽은 창 제목이 페이지 제목으로 시작하거나 "Google Chrome For Testing"을 담아야 지나간다.
    // 한국어 NVDA는 제목의 '-'를 「대시」로 읽고(ko symbols.dic · 기본 기호 단계 some) 창 이름은 「Chrome for Testing」이라
    // 둘 다 어긋나 데모 페이지 135개 모두 막혔다(2026-12-09 스팀덱 — 「… · kriedombu-ui 데모」) — 들어가는 동안만 기호 없는 제목
    const title = await page.title()
    await page.evaluate(() => {
      document.title = "kui sr"
    })
    await sr.navigateToWebContent()
    await page.evaluate((t) => {
      document.title = t
    }, title)
    // 들어간 위치 확인 — navigateToWebContent의 Tab이 표 그리드 행에 닿으면 NVDA가 포커스 모드로 남아 Ctrl+Home · ↓가 그리드 안에서만 돈다
    // (data-table 「OR-1123-09, 행」 뒤 빈 말 · 2026-12-09 스팀덱). 맥과 같은 패턴 — 페이지 맨 앞 시작 표시에 DOM 포커스를 두고 NVDA가 그 글을 읽으면
    // 웹 내용 맨 앞이다
    await page.evaluate((m) => {
      // 버튼 — NVDA는 이름 없는 글 상자(div tabindex=-1)에 포커스가 와도 아무 말도 하지 않았다(2026-12-09 스팀덱)
      const el = document.createElement("button")
      el.id = m
      el.type = "button"
      el.tabIndex = -1
      el.textContent = m
      el.style.cssText =
        "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"
      document.body.prepend(el)
    }, START)
    await page.bringToFront()
    await expect
      .poll(
        async () => {
          // Guidepup은 제 명령이 낸 말만 받아 적는다 — 바깥(Playwright)에서 옮긴 포커스의 말은 capture로 감싸야 받힌다(guidepup NVDA.capture)
          const { spokenPhrase } = await sr.capture(
            async () => {
              await page.evaluate(() => document.activeElement?.blur())
              await page.focus(`#${START}`)
            },
            { capture: true }
          )
          return spokenPhrase ?? ""
        },
        { timeout: WAIT_MS, message: "NVDA가 시작 표시를 읽지 않음" }
      )
      .toContain(START)
    // 포커스 모드가 남았는지 — 시작 표시에서 ↓ 한 번. 브라우즈 모드면 다음 줄(h1)을 읽고, 포커스 모드면 ↓가 페이지로 가서 빈 말이다.
    // NVDA exitFocusMode(Esc)는 저절로 켜진 포커스 모드만 끈다 — Guidepup 진입이 NVDA+Space를 두 번 눌러, Tab이 표 그리드 행에 닿은
    // 페이지(data-table)는 수동으로 켠 포커스 모드로 남았다(2026-12-09 스팀덱). 빈 말이면 한 번 바꾸고 시작 표시로 돌아가 다시 읽는다
    await sr.next()
    first = (await sr.lastSpokenPhrase()) ?? ""
    if (!first) {
      await sr.perform(sr.keyboardCommands.toggleBetweenBrowseAndFocusMode)
      await sr.capture(async () => {
        await page.evaluate(() => document.activeElement?.blur())
        await page.focus(`#${START}`)
      })
      await sr.next()
      first = (await sr.lastSpokenPhrase()) ?? ""
    }
  } else {
    // 시작 표시 — 페이지 맨 앞의 보이지 않는 버튼. 포커스를 받고 VoiceOver가 그 이름을 읽으면 웹 내용 안이다
    await page.evaluate((m) => {
      const el = document.createElement("button")
      el.id = m
      el.type = "button"
      el.textContent = m
      el.style.cssText =
        "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"
      document.body.prepend(el)
    }, MARK)
    await expect
      .poll(
        async () => {
          await macOSActivateId(APP[browserName])
          await page.bringToFront()
          await page.focus(`#${MARK}`)
          await sr.perform(sr.keyboardCommands.moveCursorToKeyboardFocus)
          return (await sr.lastSpokenPhrase()) ?? ""
        },
        { timeout: WAIT_MS, message: "VoiceOver가 시작 표시를 읽지 않음" }
      )
      .toContain(MARK)
  }
  await sr.clearSpokenPhraseLog()
  return first
}

// 되풀이 — 같은 말이 REPEAT번을 넘어 이어지면 그친다(사용자 2026-12-09 「반복이 10회를 초과하면 중단하고 로그 남기는걸로」).
// 스크린 리더가 더 나아가지 못하는 위치(combo-box — 열린 채 시작하는 목록 상자의 마지막 항목 「12호 창고 (6개 중 6번째)」를 146번 넘게)나
// 같은 것을 거듭 읽는 위치(password-field 「비어 있음 스크롤 영역」 97번)는 모두 고칠 것 후보로 기록에 남긴다. 정상 페이지의 최대는 8번(button 같은 이름 버튼).
// 같은 말 하나뿐 아니라 같은 그룹(말 2–MAX_CYCLE개가 같은 차례로 — 가 · 나 · 가 · 나 …)과 빈 말도 REPEAT번을 넘으면 그친다(사용자 2026-12-09 「10회 반복 40초 제한」).
// 그룹은 빈 말을 빼고 센다 — VoiceOver는 버튼마다 빈 말을 끼워 낸다(맥 기록 · 빈 말이 이어진 최대는 1번 · NVDA 정상 98페이지는 0번)
const REPEAT = 10
const MAX_CYCLE = 4
// 한 걸음 상한 — 스크린 리더가 한 걸음에서 STEP_MS를 넘게 말을 돌려주지 않으면 그친다(사용자 2026-12-09 「40초 제한」).
// NVDA 전체 기록에서 8페이지가 훑는 도중 lastSpokenPhrase에서 30분 제한까지 멈췄다(2026-12-09 스팀덱 · 정상 한 걸음 평균 0.35초)
const STEP_MS = 40_000

/** 빈 말을 뺀 끝부분이 길이 k(1–MAX_CYCLE) 그룹의 REPEAT+1번 되풀이면 그 그룹 */
function cycleAtEnd(said) {
  const spoken = said.filter(Boolean)
  for (let k = 1; k <= MAX_CYCLE; k++) {
    const n = k * (REPEAT + 1)
    if (spoken.length < n) break
    const tail = spoken.slice(-n)
    if (tail.every((s, i) => s === tail[i % k])) return tail.slice(0, k)
  }
  return null
}

/** 한 걸음 — 다음 요소로 가고 읽은 말을 받는다. STEP_MS를 넘으면 null */
async function step(sr) {
  let timer
  const late = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), STEP_MS)
  })
  const work = (async () => {
    await sr.next()
    return (await sr.lastSpokenPhrase()) ?? ""
  })()
  try {
    return await Promise.race([work, late])
  } finally {
    clearTimeout(timer)
  }
}

/** 다음 요소로 끝까지 — 끝 표시(END)를 읽으면 끝(end: true). 같은 말 · 같은 그룹 · 빈 말이 REPEAT번을 넘으면 repeated(「가 → 나」 · 「(빈 말)」) ·
 *  한 걸음이 STEP_MS를 넘으면 stalled({ step, after }) · 상한(3000걸음)에 닿으면 end: false */
export async function walk(sr, limit = 3000, first = "") {
  const said = first ? [first] : []
  let emptyRun = 0
  for (let i = 0; i < limit; i++) {
    const s = await step(sr)
    if (s === null)
      return {
        said,
        end: false,
        repeated: null,
        stalled: { step: i + 1, after: said.at(-1) ?? "" },
      }
    if (s.includes(END))
      return { said, end: true, repeated: null, stalled: null }
    said.push(s)
    emptyRun = s ? 0 : emptyRun + 1
    if (emptyRun > REPEAT)
      return { said, end: false, repeated: "(빈 말)", stalled: null }
    const cycle = cycleAtEnd(said)
    if (cycle)
      return { said, end: false, repeated: cycle.join(" → "), stalled: null }
  }
  return { said, end: false, repeated: null, stalled: null }
}
