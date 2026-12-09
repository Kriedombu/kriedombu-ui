// 화면 낭독기 대본 시험(D17) — 낭독기 고르기 · 웹 내용 들어가기 · 끝까지 훑기. 맥 = VoiceOver(WebKit) · Windows = NVDA(Chromium)
// 근거: Guidepup(https://www.guidepup.dev) · @guidepup/playwright 0.21 — voiceOverTest · nvdaTest가 낭독기를 켜고 끈다
//   맥: Guidepup의 navigateToWebContent는 VoiceOver가 영어로 「item chooser」 · 「web content」라고 말해야 지나가서 한국어 맥에서 멈춘다
//   (guidepup-playwright #51 「navigateToWebContent only works with VoiceOver in English」 · 2026-12-09 이 맥에서 3분 멈춤 재현).
//   같은 이슈의 방법 1 — 시작 표시 단추에 키보드 초점을 두고 VoiceOver 커서를 초점으로 옮긴 뒤 표시 이름을 읽었는지로 확인 — 은 언어와 상관없다
//   Windows: nvda.navigateToWebContent는 창 제목 · 키 입력만 써서 한국어 NVDA에서 돌았다(2026-12-09 스팀덱 탐침 0)
import { macOSActivateId } from "@guidepup/guidepup"
import { nvdaTest, voiceOverTest } from "@guidepup/playwright"
import { expect } from "@playwright/test"

import { WAIT_MS } from "../lib.mjs"

export const WIN = process.platform === "win32"
export const READER = WIN ? "nvda" : "voiceover"

/** 낭독기 하나를 `sr`로 받는 시험 — 맥은 VoiceOver, Windows는 NVDA */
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
const END = "kuisrend"

/** 웹 내용의 맨 앞에 낭독기 커서를 두고 읽은 말 기록을 비운다 — 맥은 다음 next()가 첫 요소를 읽고, NVDA는 들어가며 읽은 첫 줄을 돌려준다 */
export async function enterWebContent(page, sr, browserName) {
  let first = ""
  // 끝 표시 — 페이지 맨 뒤의 보이지 않는 글. 낭독기가 이 말을 읽으면 문서 끝.
  // 「같은 말 세 번 = 끝」은 같은 이름 단추가 이어지는 페이지에서 끝으로 오판했고(NVDA button 3걸음 · 2026-12-09 스팀덱),
  // VoiceOver는 떠 있는 「맨 위로」와 빈 말 사이를 맴돌아 끝나지 않았다(back-to-top 300걸음)
  await page.evaluate((m) => {
    const el = document.createElement("p")
    el.id = m
    el.textContent = m
    el.style.cssText =
      "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"
    document.body.append(el)
  }, END)
  if (WIN) {
    // Guidepup 창 찾기는 NVDA가 읽은 창 제목이 페이지 제목으로 시작하거나 "Google Chrome For Testing"을 담아야 지나간다.
    // 한국어 NVDA는 제목의 '-'를 「대시」로 읽고(ko symbols.dic · 기본 기호 단계 some) 창 이름은 「Chrome for Testing」이라
    // 둘 다 어긋나 견본 페이지 135개 모두 막혔다(2026-12-09 스팀덱 — 「… · kriedombu-ui 견본」) — 들어가는 동안만 기호 없는 제목
    const title = await page.title()
    await page.evaluate(() => {
      document.title = "kui sr"
    })
    await sr.navigateToWebContent()
    // navigateToWebContent는 Ctrl+Home으로 첫 줄을 읽고 끝난다 — 그 말이 첫 걸음
    first = (await sr.lastSpokenPhrase()) ?? ""
    await page.evaluate((t) => {
      document.title = t
    }, title)
  } else {
    // 시작 표시 — 쪽 맨 앞의 보이지 않는 단추. 초점을 받고 VoiceOver가 그 이름을 읽으면 웹 내용 안이다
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

// 되풀이 — 빈 말을 빼고 같은 말이 REPEAT번을 넘어 이어지면 그친다(사용자 2026-12-09 「반복이 10회를 초과하면 중단하고 로그 남기는걸로」).
// 낭독기가 더 나아가지 못하는 자리(combo-box — 열린 채 시작하는 목록 상자의 마지막 항목 「12호 창고 (6개 중 6번째)」를 146번 넘게)나
// 같은 것을 거듭 읽는 자리(password-field 「비어 있음 스크롤 영역」 97번)는 모두 고칠 것 후보로 기록에 남긴다. 정상 페이지의 최대는 8번(button 같은 이름 단추)
const REPEAT = 10

/** 다음 요소로 끝까지 — 끝 표시(END)를 읽으면 끝(end: true). 같은 말이 REPEAT번을 넘으면 repeated에 그 말 · 상한(3000걸음)에 닿으면 end: false */
export async function walk(sr, limit = 3000, first = "") {
  const said = first ? [first] : []
  let prev = null
  let run = 0
  for (let i = 0; i < limit; i++) {
    await sr.next()
    const s = (await sr.lastSpokenPhrase()) ?? ""
    if (s.includes(END)) return { said, end: true, repeated: null }
    said.push(s)
    if (!s) continue
    run = s === prev ? run + 1 : 1
    prev = s
    if (run > REPEAT) return { said, end: false, repeated: s }
  }
  return { said, end: false, repeated: null }
}
