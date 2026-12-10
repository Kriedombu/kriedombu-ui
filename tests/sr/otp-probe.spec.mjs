// OTP 탐침(D17 · VoiceOver R4) — otp-field 견본 「상태 · 채움」(6칸 중 「123」) 칸에서 VoiceOver 다음 이동이 「123」 ↔ 빈 말을 맴돌아
// 페이지 끝으로 못 간다(맥 2026-12-10 · 옛 기록도 같은 자리 · 바로 앞 「빈 칸」은 지나감). 원인 꼴을 가르려고 칸 하나만 남긴 꼴 다섯을 듣는다:
//   채움-그대로(지금) · 채움-정적복제(같은 DOM을 복제 — input-otp 스크립트 없음) · 채움-칸감춤걷음(슬롯 묶음 aria-hidden 뺌 — 결정 174 C5 앞 꼴) ·
//   가득-그대로(6칸 다 참) · 빈칸-그대로(지나가던 꼴 — 대조)
// 정적복제만 지나가면 겹친 구조가 아니라 스크립트(초점 · 선택 영역 처리) 탓이다
// 돌리기: `SR_SKIP_BUILD=1 pnpm sr:record otp-probe` → .sr-out/<낭독기>-probe/otp-<꼴>.json
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { openReady } from "../lib.mjs"
import { READER, enterWebContent, test, walk } from "./reader.mjs"

const OUT = path.resolve(`.sr-out/${READER}-probe`)
mkdirSync(OUT, { recursive: true })

test.use({ extraHTTPHeaders: { "x-kui-view": "canvas" } })

// [꼴, 남길 칸 data-testid, 바꾸기]
const CASES = [
  ["채움-그대로", "s-part", "none"],
  ["채움-정적복제", "s-part", "clone"],
  ["채움-칸감춤걷음", "s-part", "unhide"],
  ["가득-그대로", "s-invalid", "none"],
  ["빈칸-그대로", "s-empty", "none"],
]

for (const [name, id, how] of CASES)
  test(`OTP 탐침 — ${name}`, async ({ page, sr, browserName }) => {
    await openReady(page, "/parts/otp-field")
    // 칸 하나만 남긴다 — 다른 절 · 칸은 hidden(읽히지 않음). 칸 앞에 제목 · 뒤에 다음 제목과 글을 둔다
    await page.evaluate(
      ([id, how]) => {
        const field = document.querySelector(`[data-testid="${id}"]`)
        const main = document.querySelector("main")
        for (const el of main.querySelectorAll("*"))
          if (
            !el.contains(field) &&
            !field.contains(el) &&
            el.parentElement &&
            el.parentElement.contains(field)
          )
            el.hidden = true
        let target = field
        if (how === "clone") {
          target = field.cloneNode(true)
          // React가 속성으로 남기지 않은 값은 속성으로 옮긴다(복제는 value 속성만 따라감)
          const from = field.querySelector("input")
          const to = target.querySelector("input")
          to.setAttribute("value", from.value)
          to.value = from.value
          field.after(target)
          field.hidden = true
        }
        if (how === "unhide")
          target
            .querySelector('[aria-hidden="true"].kui-otp-group')
            ?.removeAttribute("aria-hidden")
        const before = document.createElement("h2")
        before.textContent = "앞 제목"
        const next = document.createElement("h2")
        next.textContent = "다음 제목"
        const tail = document.createElement("p")
        tail.textContent = "뒤 글"
        target.before(before)
        target.after(next, tail)
      },
      [id, how]
    )
    const first = await enterWebContent(page, sr, browserName)
    const { said, end, repeated, stalled } = await walk(sr, 150, first)
    writeFileSync(
      path.join(OUT, `otp-${name}.json`),
      JSON.stringify(
        { reader: READER, name, id, how, end, repeated, stalled, said },
        null,
        1
      ) + "\n"
    )
  })
