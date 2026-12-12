// OTP 탐침(D17 · VoiceOver R4) — otp-field 데모 「상태 · 채움」(6칸 중 「123」) 칸에서 VoiceOver 다음 이동이 「123」 ↔ 빈 말을 맴돌아
// 페이지 끝으로 못 간다(맥 2026-12-10 · 옛 기록도 같은 위치 · 바로 앞 「빈 칸」은 지나감). 원인 패턴을 가르려고 칸 하나만 남긴 variant 다섯을 듣는다:
//   채움-그대로(지금) · 채움-정적복제(같은 DOM을 복제 — input-otp 스크립트 없음) · 채움-칸감춤제거(슬롯 그룹 aria-hidden 뺌 — 결정 174 C5 앞 패턴) ·
//   가득-그대로(6칸 다 참) · 빈칸-그대로(지나가던 variant — 대조)
// 정적복제만 지나가면 겹친 구조가 아니라 스크립트(포커스 · 선택 영역 처리) 탓이다
// 2차(2026-12-11 · 결정 183 OTP): 1차에서 정적복제만 지나갔다 → 스크립트의 어느 것인지 가른다. 후보 셋(input-otp 1.5.0 src/input.tsx):
//   포커스 때 선택 다시 잡기(_focusListener 313–322줄) · selectionchange 때 다시 잡기(102–164줄) · 값 · 포커스가 바뀐 뒤 input 사건 보내기(250–268줄)
//   선택끔(setSelectionRange를 모두 무시) · 포커스선택끔(포커스 사건 안에서 호출한 것만 무시) · 사건끔(input 사건 보내기를 무시) ·
//   복제-포커스선택(정적 복제에 「포커스 때 끝으로 선택」만 더함 — 갇히면 그것만으로 충분하다는 뜻)
//   variant마다 페이지 안 사건(포커스 · 선택 · setSelectionRange 호출)을 log에 남긴다
// variant 고르기: OTP_CASES=이름,…(기본은 2차 variant)
// 돌리기: `SR_SKIP_BUILD=1 pnpm sr:record otp-probe` → .sr-out/<스크린 리더>-probe/otp-<꼴>.json
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { openReady } from "../lib.mjs"
import { READER, enterWebContent, test, walk } from "./reader.mjs"

const OUT = path.resolve(`.sr-out/${READER}-probe`)
mkdirSync(OUT, { recursive: true })

test.use({ extraHTTPHeaders: { "x-kui-view": "canvas" } })

// [variant, 남길 칸 data-testid, 바꾸기]
const ALL = [
  ["채움-그대로", "s-part", "none"],
  ["채움-정적복제", "s-part", "clone"],
  ["채움-칸감춤제거", "s-part", "unhide"],
  ["가득-그대로", "s-invalid", "none"],
  ["빈칸-그대로", "s-empty", "none"],
  ["채움-선택끔", "s-part", "noselect"],
  ["채움-포커스선택끔", "s-part", "nofocusselect"],
  ["채움-사건끔", "s-part", "noevent"],
  ["채움-복제-포커스선택", "s-part", "cloneselect"],
  ["가득-선택끔", "s-invalid", "noselect"],
  ["가득-포커스선택끔", "s-invalid", "nofocusselect"],
]
const PICK = (
  process.env.OTP_CASES ??
  "채움-그대로,채움-선택끔,채움-포커스선택끔,채움-사건끔,채움-복제-포커스선택,가득-선택끔,가득-포커스선택끔"
).split(",")
const CASES = ALL.filter(([name]) => PICK.includes(name))

for (const [name, id, how] of CASES)
  test(`OTP 탐침 — ${name}`, async ({ page, sr, browserName }) => {
    await openReady(page, "/parts/otp-field")
    // 칸 하나만 남긴다 — 다른 섹션 · 칸은 hidden(읽히지 않음). 칸 앞에 제목 · 뒤에 다음 제목과 글을 둔다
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
        if (how === "clone" || how === "cloneselect") {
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

        // 페이지 안 사건 기록과 끄기
        const el = target.querySelector("input")
        const t0 = performance.now()
        const log = (window.__otpLog = [])
        const put = (what, more = "") => {
          if (log.length < 400)
            log.push(
              `${Math.round(performance.now() - t0)} ${what} ${el.selectionStart}-${el.selectionEnd}${document.activeElement === el ? " 포커스" : ""} ${more}`.trim()
            )
        }
        let inFocus = false
        window.addEventListener(
          "focusin",
          (e) => {
            inFocus = e.target === el
            put("focusin", e.target.tagName + "#" + e.target.id)
          },
          true
        )
        window.addEventListener("focusin", () => (inFocus = false))
        window.addEventListener(
          "focusout",
          (e) => put("focusout", e.target.tagName + "#" + e.target.id),
          true
        )
        document.addEventListener(
          "selectionchange",
          () => put("selectionchange"),
          true
        )
        el.addEventListener("input", (e) => put("input", String(e.isTrusted)))
        const select = HTMLInputElement.prototype.setSelectionRange
        el.setSelectionRange = (...a) => {
          const off = how === "noselect" || (how === "nofocusselect" && inFocus)
          put(`setSelectionRange(${a.join(",")})`, off ? "끔" : "")
          if (!off) select.apply(el, a)
        }
        if (how === "noevent") el.dispatchEvent = () => true
        if (how === "cloneselect")
          el.addEventListener("focus", () =>
            el.setSelectionRange(el.value.length, el.value.length)
          )
      },
      [id, how]
    )
    const first = await enterWebContent(page, sr, browserName)
    const { said, end, repeated, stalled } = await walk(sr, 150, first)
    const log = await page.evaluate(() => window.__otpLog)
    writeFileSync(
      path.join(OUT, `otp-${name}.json`),
      JSON.stringify(
        { reader: READER, name, id, how, end, repeated, stalled, said, log },
        null,
        1
      ) + "\n"
    )
  })
