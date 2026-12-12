// 32 ComboBox — 명세 10의 테스트 케이스와 유즈케이스(대런 동작 여섯을 마우스와 키보드로)
import { beforeHydration } from "../input-tools.mjs"
import { openAxe } from "../open-axe.mjs"
import { WAIT_MS } from "../lib.mjs"

const DENS = [
  ["compact", 32],
  ["regular", 40],
  ["roomy", 48],
]
const box = (id) => `[data-testid="${id}"] .kui-combo-input`
const field = (id) => `[data-testid="${id}"] .kui-combo-field`
const clear = (id) => `[data-testid="${id}"] .kui-combo-clear`
const arrow = (id) => `[data-testid="${id}"] .kui-combo-trigger`
const panel = ".kui-list-panel"
const lines = (t) =>
  t.page
    .locator(`${panel} .kui-option .kui-option-text > span:first-child`)
    .allTextContents()
const val = (t, id) => t.$(box(id)).inputValue()
const out = (t, id = "base") => t.$(`@${id}-value`).textContent()
const opened = async (t) => {
  await t.page.locator(panel).waitFor({ timeout: WAIT_MS })
  // 나타나는 모션(0.15초)이 끝나고 패널이 제자리에 멈춘 뒤(시각을 세지 않는다)
  await t.still(panel)
}
const closed = (t) =>
  t.page.locator(panel).waitFor({ state: "detached", timeout: WAIT_MS })
const isFocus = (t, sel) =>
  t.$(sel).evaluate((el) => el === document.activeElement)
/** 패널은 화면이 스크롤되면 닫힌다(react-aria) — 먼저 가운데로 */
const settle = async (t, id) => {
  await t
    .$(field(id))
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    )
  await t.wait(200)
}
/** 앞 필드에서 Tab으로 — 키보드로 들어간다 */
const tabInto = async (t, id) => {
  await t.$(box(id)).focus()
  await t.page.keyboard.press("Escape")
  await t.page.keyboard.press("Shift+Tab")
  await t.page.keyboard.press("Tab")
  // ×에서 앞으로 온 경우까지
  if (!(await isFocus(t, box(id)))) await t.$(box(id)).focus()
}
const desc = (t, sel) =>
  t.$(sel).evaluate((el) =>
    (el.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .filter(Boolean)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join("|")
  )
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })
const reduced = (f) =>
  Object.assign(f, { context: { reducedMotion: "reduce" } })

export default [
  {
    slug: "combo-box",
    tests: {
      "05 20-5 하이드레이션 전에 친 글 — 머물면 그 글로 거르고 패널이 열림 · 떠났으면 닫힌 것처럼(③ 고른 이름 · ④ 비우면 emptyValue)":
        async (t) => {
          const typeIn = async (id, text) => {
            await t.$(box(id)).focus()
            await t.$(box(id)).evaluate((el) => el.select())
            if (text) await t.type(text)
            else await t.page.keyboard.press("Backspace")
          }
          await beforeHydration(t, "combo-box", async () => {
            await typeIn("early-left", "도담")
            await typeIn("early-empty", "")
            await typeIn("early", "가온")
          })
          // 머문 필드 — 친 글이 남고, 값은 그대로(고른 것이 없음), 패널은 그 글로 거른 보기
          await opened(t)
          t.eq(await val(t, "early"), "가온", "머문 필드 — 친 글")
          t.eq(
            await t.$("@early-out").textContent(),
            "hanbit|0",
            "머문 필드 — 값 그대로"
          )
          t.eq(await lines(t), ["가온물류 남동센터"], "머문 필드 — 거른 보기")
          t.ok(await isFocus(t, box("early")), "머문 필드 — 포커스 그대로")
          // 이어 치면 그 글에서 이어짐 · 고르면 onChange 한 번
          await t.page.keyboard.press("Backspace")
          t.eq(await val(t, "early"), "가", "이어 침")
          await t.page.keyboard.press("ArrowDown")
          await t.page.keyboard.press("Enter")
          await closed(t)
          t.eq(await t.$("@early-out").textContent(), "gaon|1", "고름")
          t.eq(await val(t, "early"), "가온물류 남동센터", "고른 이름")
          // 떠난 필드 — 안 고르고 닫은 것과 같음(③), 비우고 떠난 필드는 ④
          t.eq(await val(t, "early-left"), "한빛상사", "떠난 필드 — 고른 이름")
          t.eq(
            await t.$("@early-left-out").textContent(),
            "hanbit|0",
            "떠난 필드 — 값 그대로"
          )
          t.eq(
            await val(t, "early-empty"),
            "전체",
            "비운 필드 — emptyValue의 이름"
          )
          t.eq(
            await t.$("@early-empty-out").textContent(),
            "ALL|1",
            "비운 필드 — onChange 한 번"
          )
        },
      "UC-32-01 누르면 비고 모든 보기 · 고른 이름은 자리 표시자": async (t) => {
        await t.open()
        t.eq(await val(t, "base"), "한빛상사", "처음")
        await t.$(box("base")).click()
        await opened(t)
        t.eq(await val(t, "base"), "", "빔")
        t.eq(
          await t.$(box("base")).getAttribute("placeholder"),
          "한빛상사",
          "자리 표시자"
        )
        t.eq((await lines(t)).length, 6, "모든 보기")
      },
      // 결정 182 — 포커스만으로는 열지 않는다(열린 동안 react-aria가 패널 밖을 숨겨 VoiceOver 커서가 갇혔다). Tab · 스크립트 포커스(스크린 리더 커서가 옮긴 포커스)
      // 모두 닫힌 채 · ↓로 열면 안 비고 모든 보기
      "UC-32-02 키보드로 들어오면 열지 않음 · ↓로 안 비고 모든 보기": async (
        t
      ) => {
        // 포커스를 react-aria가 받은 그림(data-focused) 뒤에 읽는다 — 포커스에 여는 패턴이면 같은 그림에서 aria-expanded가 true
        const focusedClosed = async (id, what) => {
          await t.page
            .locator(`${box(id)}[data-focused]`)
            .waitFor({ timeout: WAIT_MS })
          t.eq(
            await t.$(box(id)).getAttribute("aria-expanded"),
            "false",
            `${what} — 접힘`
          )
          t.eq(await t.page.locator(panel).count(), 0, `${what} — 패널 없음`)
        }
        await t.open()
        await tabInto(t, "base")
        await focusedClosed("base", "Tab")
        await t.$(box("plain")).focus()
        await focusedClosed("plain", "스크립트 포커스")
        await tabInto(t, "base")
        await t.page.keyboard.press("ArrowDown")
        await opened(t)
        t.eq(await val(t, "base"), "한빛상사", "그대로")
        t.eq((await lines(t)).length, 6, "모든 보기(이름 그대로면)")
      },
      "UC-32-03 안 치고 바깥을 누르면 이름과 값 그대로 · onChange 0": async (
        t
      ) => {
        await t.open()
        await t.$(box("base")).click()
        await opened(t)
        await t.page.mouse.click(1270, 10)
        await closed(t)
        t.eq(await val(t, "base"), "한빛상사", "이름")
        t.eq(await out(t), "hanbit", "값")
        t.eq(await t.$("@base-count").textContent(), "0", "onChange")
      },
      "UC-32-04 이름으로 걸러 ↓ Enter로 고름 · onChange 1 · 닫힘": async (
        t
      ) => {
        await t.open()
        await t.$(box("base")).click()
        await t.type("상사")
        await t.wait(100)
        t.eq(await lines(t), ["나란상사", "한빛상사"], "걸러진 보기")
        await t.page.keyboard.press("ArrowDown")
        await t.page.keyboard.press("Enter")
        await closed(t)
        t.eq(await out(t), "naran", "값")
        t.eq(await val(t, "base"), "나란상사", "글")
        t.eq(await t.$("@base-count").textContent(), "1", "onChange")
        t.ok(await isFocus(t, box("base")), "포커스")
      },
      "마우스로 고름 — 값 · 글 · 오른쪽 체크": async (t) => {
        await t.open()
        await t.$(box("base")).click()
        await opened(t)
        await t.page
          .locator(`${panel} .kui-option`, { hasText: "도담문구" })
          .click()
        await closed(t)
        t.eq(await out(t), "dodam", "값")
        t.eq(await val(t, "base"), "도담문구", "글")
        await t.$(box("base")).click()
        await opened(t)
        t.eq(
          await t.page
            .locator(`${panel} .kui-option`, { hasText: "도담문구" })
            .locator(".kui-option-check")
            .evaluate((el) => getComputedStyle(el).visibility),
          "visible",
          "체크"
        )
      },
      "UC-32-05 숫자 3자리부터 보조 글의 숫자끼리 · 2자리는 이름만": async (
        t
      ) => {
        await t.open()
        await t.$(box("base")).click()
        await t.type("123")
        await t.wait(80)
        t.eq(await lines(t), ["나란상사"], "123")
        await t.$(box("base")).fill("12")
        await t.wait(80)
        t.eq(await lines(t), ["12호 창고"], "12")
        await t.$(box("base")).fill("123-45")
        await t.wait(80)
        t.eq(await lines(t), ["나란상사"], "하이픈")
        await t.$(box("base")).fill("2210293")
        await t.wait(80)
        t.eq(await lines(t), ["한빛상사"], "하이픈 없이")
      },
      "UC-32-06 한글 조합 — 조합 중 글로 거르고 중간 값은 안 골라짐 · 자모 비교 없음":
        async (t) => {
          await t.open()
          await t.$(box("base")).click()
          await opened(t)
          if (t.engine === "chromium") {
            const cdp = await t.page.context().newCDPSession(t.page)
            for (const s of ["ㅎ", "하", "한", "한ㅂ"])
              await cdp.send("Input.imeSetComposition", {
                text: s,
                selectionStart: s.length,
                selectionEnd: s.length,
              })
            await t.wait(80)
            t.eq(await val(t, "base"), "한ㅂ", "조합 글")
            t.eq(await out(t), "hanbit", "값 그대로")
            t.eq(await lines(t), [], "자모 비교 없음")
            await cdp.send("Input.insertText", { text: "한빛" })
          } else await t.$(box("base")).fill("한빛")
          await t.wait(80)
          t.eq(await lines(t), ["한빛상사"], "조합 끝")
          t.eq(await t.$("@base-count").textContent(), "0", "onChange")
        },
      "UC-32-07 맞는 옵션 없음 — 앱의 글 · 기본 글 · 읽힘": async (t) => {
        await t.open()
        await t.$(box("base")).click()
        await t.type("없는곳")
        await t.wait(100)
        t.eq(
          await t.page.locator(`${panel} [role="status"]`).textContent(),
          "맞는 거래처가 없습니다",
          "앱의 글"
        )
        await t.page.keyboard.press("Escape")
        await t.$(box("plain")).click()
        await t.type("없는곳")
        await t.wait(100)
        t.eq(
          await t.page.locator(`${panel} [role="status"]`).textContent(),
          "일치하는 항목이 없습니다",
          "기본 글"
        )
        await t.page.keyboard.press("Enter")
        await t.wait(200)
        t.eq(await out(t, "plain"), "", "Enter는 값을 안 바꿈")
        t.eq(await t.$("@submits").textContent(), "0", "폼이 안 나감")
      },
      "UC-32-08 × — emptyValue · 포커스 · 이름 · 24 · 안 겹침": async (t) => {
        await t.open()
        t.ok(/button "거래처 선택 해제"/.test(await t.aria("@base")), "× 이름")
        t.ok(
          /button "거래처 옵션 열기"/.test(await t.aria("@base")),
          "화살표 이름"
        )
        for (const s of [clear("base"), arrow("base")]) {
          const r = await t.rect(s)
          t.eq([r.w, r.h], [24, 24], "24")
        }
        const i = await t.rect(box("base"))
        const x = await t.rect(clear("base"))
        const a = await t.rect(arrow("base"))
        const f = await t.rect(field("base"))
        t.ok(i.right <= x.x && x.right <= a.x && a.right <= f.right, "안 겹침")
        t.ok(a.y >= f.y && a.bottom <= f.bottom, "화살표 세로")
        await t.$(clear("base")).click()
        t.eq(await out(t), "ALL", "emptyValue")
        t.ok(await isFocus(t, box("base")), "포커스")
        await t.page.keyboard.press("Tab")
        await closed(t)
        t.eq(await val(t, "base"), "전체", "닫으면 그 이름")
        t.eq(await t.page.locator(clear("base")).count(), 0, "× 없음")
        t.eq(await t.$("@base-count").textContent(), "1", "onChange 한 번")
      },
      "UC-32-08 × — 목록이 번쩍이지 않음 · 페이지 밀림 0 · 다시 열면 패널이 필드 바로 아래(W2 D2 32)":
        async (t) => {
          for (const width of [1280, 390]) {
            await t.page.setViewportSize({ width, height: 800 })
            await t.open()
            await settle(t, "base")
            // 누른 뒤 프레임 30개 동안 목록(패널 · listbox)과 문서 스크롤을 페이지 안에서 적는다
            await t.page.evaluate(() => {
              window.__log = []
              window.__watch = () => {
                const tick = () => {
                  window.__log.push([
                    document.querySelectorAll(
                      '.kui-list-panel, [role="listbox"]'
                    ).length,
                    scrollY,
                  ])
                  if (window.__log.length < 30) requestAnimationFrame(tick)
                }
                requestAnimationFrame(tick)
              }
            })
            const y0 = await t.page.evaluate(() => scrollY)
            await t.page.evaluate(() => window.__watch())
            await t.$(clear("base")).click()
            await t.page.waitForFunction(() => window.__log.length >= 30)
            const log = await t.page.evaluate(() => window.__log)
            t.eq(
              log.filter(([n]) => n > 0).length,
              0,
              `${width} 목록이 뜬 템플릿 0 ${JSON.stringify(log)}`
            )
            t.eq(
              log.filter(([, y]) => y !== y0).length,
              0,
              `${width} 페이지 밀림 0 ${JSON.stringify(log)}`
            )
            t.eq(await out(t), "ALL", `${width} emptyValue`)
            t.ok(await isFocus(t, box("base")), `${width} 포커스`)
            t.eq(
              await val(t, "base"),
              "전체",
              `${width} 필드는 emptyValue의 이름`
            )
            // 다시 열면 패널이 필드 바로 아래 · 왼쪽이 필드와 같음 · 페이지 그대로
            await t.$(arrow("base")).click()
            await opened(t)
            const f = await t.rect(field("base"))
            const p = await t.rect(panel)
            t.near(p.x, f.x, 1, `${width} 패널 왼쪽 = 필드`)
            t.ok(
              p.y >= f.bottom && p.y - f.bottom <= 16,
              `${width} 패널이 필드 아래(${p.y} · 필드 아래 ${f.bottom})`
            )
            t.eq(
              await t.page.evaluate(() => scrollY),
              y0,
              `${width} 열어도 페이지 그대로`
            )
          }
        },
      "UC-32-09 다 지우고 Tab · Esc는 emptyValue · 치다 닫으면 고른 이름":
        async (t) => {
          for (const k of ["Tab", "Escape"]) {
            await t.open()
            await tabInto(t, "base")
            await t.$(box("base")).fill("")
            await t.wait(50)
            await t.page.keyboard.press(k)
            await closed(t)
            t.eq(await out(t), "ALL", `${k} 값`)
            t.eq(await val(t, "base"), "전체", `${k} 글`)
          }
          for (const k of ["Tab", "Escape"]) {
            await t.open()
            await t.$(box("base")).click()
            await t.type("가온")
            await t.wait(50)
            await t.page.keyboard.press(k)
            await closed(t)
            t.eq(await out(t), "hanbit", `치다 ${k} 값`)
            t.eq(await val(t, "base"), "한빛상사", `치다 ${k} 글`)
            t.eq(await t.$("@base-count").textContent(), "0", "onChange")
          }
        },
      "UC-32-10 Tab — 필드 → × → 다음(화살표 건너뜀)": async (t) => {
        await t.open()
        await tabInto(t, "base")
        await t.page.keyboard.press("Tab")
        t.ok(await isFocus(t, clear("base")), "×")
        t.eq(
          await t
            .$(clear("base"))
            .evaluate((el) => Boolean(el.closest('[aria-hidden="true"]'))),
          false,
          "감춘 것에 포커스가 앉지 않음"
        )
        await t.page.keyboard.press("Tab")
        t.eq(await t.focused(), "after", "다음")
        t.eq(await t.$(arrow("base")).getAttribute("tabindex"), "-1", "화살표")
      },
      "화살표 버튼으로 열고 닫음 · ↓로 열고 옵션으로": async (t) => {
        await t.open()
        await t.$(arrow("plain")).click()
        await opened(t)
        t.ok(await isFocus(t, box("plain")), "포커스는 필드")
        await t.page.keyboard.press("Escape")
        await closed(t)
        await t.page.keyboard.press("ArrowDown")
        await opened(t)
        await t.wait(100)
        t.ok(
          await t.$(box("plain")).getAttribute("aria-activedescendant"),
          "줄로"
        )
      },
      "UC-32-11 역할 combobox · 이름 · 별표 안 읽힘 · 거절이면 입력에 포커스 · 이어짐":
        async (t) => {
          await t.open()
          t.ok(/combobox "출고 거래처"/.test(await t.aria("@req")), "이름")
          t.eq(
            await t.$(box("req")).getAttribute("aria-required"),
            "true",
            "aria-required"
          )
          t.ok(
            /combobox "숨긴 라벨"/.test(await t.aria("@hidden")),
            "숨긴 라벨"
          )
          await t.page
            .locator('[data-testid="req-form"] button[type="submit"]')
            .click()
          await t.wait(200)
          t.ok(await isFocus(t, box("req")), "포커스")
          t.ok(
            /거래처를 선택해 주십시오/.test(await desc(t, box("req"))),
            "이어짐"
          )
          t.eq(
            await t.css(field("req"), "border-top-color"),
            await t.token("@req", "danger"),
            "선"
          )
          t.ok(
            !/출고 담당 거래처입니다/.test(await t.$("@req").innerText()),
            "도움말 감춤"
          )
        },
      "UC-32-12 360 · 320 — 줄이 꺾이고 패널이 화면 안 · 넘침 0": async (t) => {
        for (const [d] of DENS)
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ density: d })
            t.eq(await t.overflow(), 0, `${d} ${w}`)
          }
        await settle(t, "long")
        await t.$(box("long")).click()
        await opened(t)
        await t.wait(200)
        const p = await t.rect(panel)
        t.ok(p.x >= 0 && p.right <= 320, "화면 안")
        t.ok((await t.rect(`${panel} .kui-option`)).h > 60, "꺾임")
        t.eq(await t.overflow(), 0, "열린 채")
      },
      "UC-32-13 비활성 · 읽기 전용 · 저장 중 — 안 열림 · 값 그대로 · 모양":
        async (t) => {
          await t.open()
          t.eq(await t.css("@dis", "opacity"), "0.5", "비활성")
          t.ok(await t.$(box("dis")).isDisabled(), "비활성")
          for (const id of ["pend"]) {
            await t.$(box(id)).click()
            await t.type("나")
            await t.page.keyboard.press("ArrowDown")
            await t.$(arrow(id)).click({ force: true })
            await t.wait(150)
            t.eq(await t.page.locator(panel).count(), 0, `${id} 안 열림`)
            t.eq(await val(t, id), "가온물류 남동센터", `${id} 값`)
            t.eq(await t.page.locator(clear(id)).count(), 0, `${id} × 없음`)
          }
          // 읽기 전용은 입력 칸 대신 글(결정 182 B6) — 필드 · 버튼 없이 값 텍스트 · 오류 글은 그대로
          for (const id of ["ro", "ro-bad"]) {
            t.eq(
              await t.page
                .locator(`${field(id)},${arrow(id)},${box(id)}`)
                .count(),
              0,
              `${id} 칸 없음`
            )
            t.eq(
              await t.$(`[data-testid="${id}"] .kui-combo-value`).innerText(),
              "가온물류 남동센터",
              `${id} 값 텍스트`
            )
            t.eq(
              await t.css(`[data-testid="${id}"] .kui-combo-value`, "color"),
              await t.token(`@${id}`, "foreground"),
              `${id} 글 색`
            )
          }
          t.eq(
            await t.page
              .locator(
                '[data-testid="ro-bad"] .kui-field-note[data-kind="error"]'
              )
              .innerText(),
            "거래가 멈춘 곳입니다.",
            "오류 + 읽기 전용 — 오류 글"
          )
          t.eq(
            await t.css(field("pend"), "background-color"),
            await t.token("@pend", "surface"),
            "저장 중 모양"
          )
          t.eq(
            await t.css(field("warn"), "background-color"),
            await t.token("@warn", "warning-soft"),
            "주의"
          )
        },
      "UC-32-13 밀도 · 패널도 스코프의 밀도 · 글 시작 맞춤": async (t) => {
        for (const [d, h] of DENS) {
          await t.open({ density: d })
          t.eq((await t.rect(field("base"))).h, h, d)
          const note = await t.rect('[data-testid="base"] .kui-field-note')
          const pad = await t
            .$(box("base"))
            .evaluate(
              (el) =>
                el.getBoundingClientRect().x +
                parseFloat(getComputedStyle(el).paddingLeft)
            )
          t.near(note.x, pad, 0.5, `${d} 글 시작`)
        }
        await t.open({ density: "compact" })
        await settle(t, "roomy")
        await t.$(box("roomy")).click()
        await opened(t)
        await t.wait(200)
        t.eq(await t.$(panel).getAttribute("data-density"), "roomy", "패널")
        t.ok((await t.rect(`${panel} .kui-option`)).h >= 48, "보기 항목")
      },
      "포커스 링 2 · 띄움 -1 · 올림 선 muted": async (t) => {
        await t.open()
        await t.$(field("plain")).hover()
        t.eq(
          await t.css(field("plain"), "border-top-color"),
          await t.token("@plain", "muted"),
          "올림"
        )
        await t.$(box("plain")).focus()
        t.eq(await t.css(field("plain"), "outline-width"), "2px", "고리")
        t.eq(await t.css(field("plain"), "outline-offset"), "-1px", "띄움")
        t.eq(
          await t.css(box("plain"), "outline-style"),
          "none",
          "안쪽 고리 없음"
        )
      },
      "UC-32-14 보기 0개는 글 · 바깥 값이 바뀌면 글도": async (t) => {
        await t.open()
        await settle(t, "none")
        await t.$(box("none")).click()
        await opened(t)
        t.ok(/항목이 없습니다/.test(await t.$(panel).innerText()), "0개")
        await t.page.keyboard.press("Escape")
        await t.$("@outside").click()
        t.eq(await val(t, "base"), "도담문구", "밖에서 바뀐 값")
      },
      "UC-32-14 폼 값 · 처음 값 · 폼 동작": async (t) => {
        await t.open()
        const f = t.page.locator('[data-testid="echo"]')
        await f.locator('button[type="submit"]').click()
        t.eq(await t.$("@echo-out").textContent(), "acc=naran", "값")
        await t.$(box("f")).click()
        await t.type("도담")
        await t.page.keyboard.press("ArrowDown")
        await t.page.keyboard.press("Enter")
        await closed(t)
        await f.locator('button[type="submit"]').click()
        t.eq(await t.$("@echo-out").textContent(), "acc=dodam", "바뀐 값")
        await f.locator('button[type="reset"]').click()
        await t.wait(100)
        t.eq(await val(t, "f"), "나란상사", "처음 값")
        await f.locator('button[type="submit"]').click()
        t.eq(
          await t.$("@echo-out").textContent(),
          "acc=naran",
          "처음 값이 나감"
        )
        await t.page
          .locator('[data-testid="echo-action"] button[type="submit"]')
          .click()
        await t.wait(100)
        t.eq(
          await t.$("@echo-action-out").textContent(),
          "acc=dodam",
          "폼 동작"
        )
      },
      "UC-32-14 자바스크립트 없이도 처음 값이 나감": noJs(async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/combo-box`)
        await t.page
          .locator('[data-testid="echo"] button[type="submit"]')
          .click()
        await t.page.waitForURL(/acc=/)
        t.eq(new URL(t.page.url()).searchParams.get("acc"), "naran", "값")
      }),
      // aria-hidden-focus — react-aria는 패널이 열린 동안 필드와 패널 말고를 aria-hidden으로 숨긴다(1.21.1). 포커스가 나가면 패널이 닫히고
      // 숨김도 풀리므로 숨긴 것에 포커스가 앉지 않는다 — UC-32-10이 그것을 검사한다
      "열린 패널 axe 0 — 네 테마": openAxe(
        async (t) => {
          await t.$(box("base")).click()
          await opened(t)
        },
        ["aria-hidden-focus"]
      ),
      "맞는 옵션 없는 패널 axe 0 — 네 테마": openAxe(
        async (t) => {
          await t.$(box("base")).click()
          await t.type("없는곳")
          await opened(t)
        },
        ["aria-hidden-focus"]
      ),
      "UC-32-13 강제 색상 — 선이 보임": forced(async (t) => {
        await t.open()
        t.eq(await t.css(field("base"), "border-top-width"), "1px", "선")
      }),
      "UC-32-13 동작 줄이기": reduced(async (t) => {
        await t.open()
        const d = await t.css(
          '[data-testid="base"] .kui-combo-trigger svg',
          "transition-duration"
        )
        t.ok(parseFloat(d) < 0.001, d)
      }),
    },
  },
]
