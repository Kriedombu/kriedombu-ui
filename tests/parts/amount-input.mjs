// 15 AmountInput — 명세 15의 시험 줄과 유즈케이스 UC-15
import {
  beforeHydration,
  checkStates,
  control,
  described,
  lefts,
  liveSaid,
  spyLive,
} from "../input-tools.mjs"

const INT = "숫자만 입력해 주십시오. 소수점과 글자는 쓸 수 없습니다."
const DEC = "숫자만 입력해 주십시오. 소수 2째 자리까지 쓸 수 있습니다."
const NEG = "0 이상의 숫자를 입력해 주십시오."
/** 견본 앱의 규칙(100원 이상) — 앱이 errorMessage로 넘긴 글(W2 D2 15) */
const APP = "공급 단가는 100원 이상이어야 합니다."
const err = (t, id) =>
  t.page
    .locator(`[data-testid="${id}"] .kui-field-note[data-kind="error"]`)
    .allTextContents()

export default {
  slug: "amount-input",
  tests: {
    "UC-15-01 치는 동안 쉼표 없음 · 떠나면 쉼표 · 오른쪽 · 단위 · 숨은 입력":
      async (t) => {
        await t.open({ theme: "web" })
        const el = control(t, "price")
        await el.click()
        await t.page.keyboard.type("1284500")
        t.eq(await el.inputValue(), "1284500", "치는 동안")
        t.eq(
          await t.$("@log").textContent(),
          "1|12|128|1284|12845|128450|1284500",
          "글자마다"
        )
        await t.page.keyboard.press("Tab")
        t.eq(await el.inputValue(), "1,284,500", "떠나면")
        t.eq(
          await el.evaluate((x) => (x.form ? [...new FormData(x.form)] : 0)),
          [["price", "1284500"]],
          "폼 값"
        )
        const inner = '[data-testid="price"] .kui-input-inner'
        t.eq(await t.css(inner, "text-align"), "end", "오른쪽")
        t.ok(
          (await t.css(inner, "font-variant-numeric")).includes("tabular-nums"),
          "같은 폭"
        )
        const unit = '[data-testid="price"] .kui-affix'
        t.eq(
          await t.css(unit, "color"),
          await t.token("@price", "muted"),
          "단위 색"
        )
        t.eq(
          await t.css(unit, "border-inline-start-width"),
          "0px",
          "단위 선 없음"
        )
        t.eq(
          [
            await t.css(unit, "padding-left"),
            await t.css(unit, "padding-right"),
          ],
          ["4px", "8px"],
          "단위 여백"
        )
        t.eq(await described(el), "원 / 100 이상 정수", "설명에 단위")
        // 다시 초점이 와도 쉼표를 떼지 않는다(대런)
        await el.focus()
        t.eq(await el.inputValue(), "1,284,500", "다시 초점")
      },
    "UC-15-02 「12a3」 「100.5」 「1e5」 「12원」 「-5」 — 글이 남고 NaN · 오류 글":
      async (t) => {
        await t.open()
        const el = control(t, "price")
        for (const [v, m] of [
          ["12a3", INT],
          ["100.5", INT],
          ["1e5", INT],
          ["12원", INT],
          ["-5", NEG],
          ["12-5", INT],
        ]) {
          await el.fill("")
          await el.click()
          await t.page.keyboard.type(v)
          await t.page.keyboard.press("Tab")
          t.eq(await el.inputValue(), v, `${v} 남음`)
          t.eq(await t.$("@price-out").textContent(), "NaN", `${v} 알림`)
          t.eq(await err(t, "price"), [m], `${v} 글`)
          t.eq(await el.getAttribute("aria-invalid"), "true", `${v} invalid`)
        }
        await el.fill("50")
        await el.blur()
        t.eq(await err(t, "price"), [APP], "앱의 오류")
        await el.fill("1a")
        t.eq(await err(t, "price"), [INT], "부품의 글이 앞섬")
      },
    "UC-15-03 빈 값 null · 빈칸만 null · 0은 0 · 쉼표와 빈칸이 섞인 붙여 넣기":
      async (t) => {
        await t.open()
        const el = control(t, "price")
        for (const [v, out, shown] of [
          ["0", "0", "0"],
          ["1, 234 567", "1234567", "1,234,567"],
          ["   ", "null", ""],
          ["", "null", ""],
        ]) {
          await el.fill(v)
          await el.blur()
          t.eq(await t.$("@price-out").textContent(), out, `「${v}」 값`)
          t.eq(await el.inputValue(), shown, `「${v}」 글`)
          // 0은 견본 앱의 규칙(100원 이상)에 걸림 — 부품의 오류는 없다
          t.eq(
            await err(t, "price"),
            v === "0" ? [APP] : [],
            `「${v}」 부품 오류 없음`
          )
        }
      },
    "UC-15-04 소수 — 12.34 · 12.345 · 「12.」 「.5」 「.」 · 자판 decimal":
      async (t) => {
        await t.open()
        const el = control(t, "abv")
        t.eq(await el.getAttribute("inputmode"), "decimal", "자판")
        t.eq(
          await t.css('[data-testid="abv"] .kui-input-inner', "text-align"),
          "end",
          "오른쪽"
        )
        for (const [v, out, shown, e] of [
          ["12.34", "12.34", "12.34", []],
          ["12.345", "NaN", "12.345", [DEC]],
          ["12a", "NaN", "12a", [DEC]],
          ["12.", "12", "12", []],
          [".5", "0.5", "0.5", []],
          [".", "null", "", []],
        ]) {
          await el.fill("")
          await el.click()
          await t.page.keyboard.type(v)
          t.eq(await err(t, "abv"), e, `${v} 치는 동안`)
          await el.blur()
          t.eq(await t.$("@abv-out").textContent(), out, `${v} 값`)
          t.eq(await el.inputValue(), shown, `${v} 글`)
        }
      },
    "UC-15-05 자리 수 — 15자리는 값, 16자리는 NaN과 글, maxDigits 3 · 소수 합 15":
      async (t) => {
        await t.open()
        const el = control(t, "price")
        await el.fill("999999999999999")
        await el.blur()
        t.eq(await el.inputValue(), "999,999,999,999,999", "15자리")
        await el.fill("9999999999999999")
        t.eq(await t.$("@price-out").textContent(), "NaN", "16자리")
        t.eq(
          await err(t, "price"),
          ["숫자 15자리까지 입력할 수 있습니다."],
          "16자리 글"
        )
        t.eq(await el.inputValue(), "9999999999999999", "글 남음")
        await control(t, "three").fill("1234")
        t.eq(
          await err(t, "three"),
          ["숫자 3자리까지 입력할 수 있습니다."],
          "세 자리"
        )
        await control(t, "abv").fill("99999999999999.99")
        t.eq(
          await err(t, "abv"),
          ["숫자 15자리까지 입력할 수 있습니다."],
          "소수까지 합쳐"
        )
      },
    "UC-15-06 화살표 · 휠로 값이 바뀌지 않음 · 글 칸(spinbutton 아님)": async (
      t
    ) => {
      await t.open()
      const el = control(t, "stock")
      await el.click()
      for (const k of ["ArrowUp", "ArrowDown", "PageUp"])
        await t.page.keyboard.press(k)
      await t.page.mouse.wheel(0, 120)
      await t.wait(80)
      t.eq(await el.inputValue(), "5,000", "값")
      t.eq(await el.getAttribute("type"), "text", "글 칸")
      t.eq(await el.getAttribute("inputmode"), "numeric", "자판")
      t.eq(
        await t.page
          .locator('[data-testid="stock"] [role="spinbutton"]')
          .count(),
        0,
        "spinbutton 없음"
      )
    },
    "UC-15-07 오류가 떠도 「저장」 첫 누름이 나가고 초점이 이 칸으로 · 맞는 값은 쉼표 없는 수":
      async (t) => {
        await t.open()
        const el = control(t, "price")
        await el.click()
        await t.page.keyboard.type("12a3")
        await t.$("@save").click()
        await t.wait(80)
        t.eq(await t.$("@sent").textContent(), "막음", "제출 사건 1회")
        t.ok(await el.evaluate((x) => x === document.activeElement), "초점")
        await el.fill("5000")
        await t.$("@save").click()
        await t.wait(80)
        t.eq(await t.$("@sent").textContent(), "막음|5000", "값")
      },
    "UC-15-08 밖에서 값을 바꿈 — 다르면 바뀌고 같은 수면 글과 커서를 건드리지 않음 · 초기화":
      async (t) => {
        await t.open()
        const el = control(t, "stock")
        await t.$("@set-98").click()
        t.eq(await el.inputValue(), "980,000", "바뀜")
        await el.fill("01000")
        await el.evaluate((x) => x.setSelectionRange(2, 2))
        await t.$("@set-1000").evaluate((b) => b.click())
        await t.wait(80)
        t.eq(
          await el.evaluate((x) => [x.value, x.selectionStart]),
          ["01000", 2],
          "같은 수"
        )
        const p = control(t, "price")
        await p.fill("12a3")
        await t.$("@reset").click()
        t.eq(await p.inputValue(), "", "null이면 비움")
        t.eq(await err(t, "price"), [], "오류 풀림")
      },
    "UC-15-09 초점 안에서 생긴 「수가 아님」은 한 번 읽음 · 이름에 별표 없음":
      async (t) => {
        // 읽기는 SETTLE 150(setTimeout) 뒤 — 쥔 시계로
        await t.openHeld()
        await spyLive(t, "price")
        t.ok(
          await t.page
            .getByRole("textbox", { name: "공급 단가", exact: true })
            .count(),
          "이름"
        )
        await control(t, "price").click()
        await t.page.keyboard.type("a")
        await t.page.keyboard.type("bc", { delay: 60 })
        await t.tick(400)
        t.eq(await liveSaid(t), [INT], "한 번")
      },
    "UC-15-10 상태와 겹침 — 네 테마 × 세 밀도 · 쉼표 없는 칸": async (t) => {
      await checkStates(t, [
        "plain",
        "invalid",
        "warning",
        "readonly",
        "disabled",
        "pending",
        "invalid-warning",
        "invalid-readonly",
        "warning-readonly",
        "disabled-invalid",
      ])
      const el = control(t, "plain")
      await el.fill("1284500")
      await el.blur()
      t.eq(await el.inputValue(), "1284500", "groupOnBlur=false")
    },
    "앞자리 0 — 떠나면 지워 「1」로 보임(쉼표 칸 · 쉼표 없는 칸) · 견본 설명(W2 D2 15)":
      async (t) => {
        await t.open()
        const note = await t.$('[data-demo="basic"]').innerText()
        t.ok(
          /공급 단가는 100원 이상/.test(note) &&
            /치는 동안에는 친 글을 바꾸지 않음/.test(note) &&
            /커서가 글 끝으로 튐/.test(note),
          "견본 설명"
        )
        t.ok(!/앱의 오류입니다/.test(note), "옛 설명 없음")
        for (const [id, typed, left, e] of [
          ["price", "0001", "1", [APP]],
          ["price", "0001234", "1,234", []],
          ["plain", "0001", "1", []],
          ["plain", "000", "0", []],
          ["plain", "0012a", "0012a", [INT]],
        ]) {
          const el = control(t, id)
          await el.fill(typed)
          t.eq(await el.inputValue(), typed, `${id} ${typed} 치는 동안 그대로`)
          await el.blur()
          t.eq(await el.inputValue(), left, `${id} ${typed} 떠나면`)
          t.eq(await err(t, id), e, `${id} ${typed} 떠난 뒤 오류`)
        }
      },
    "견본 앱의 규칙 — 100원 미만은 떠날 때 · 저장할 때 알림 · 치는 동안 안 뜸 · 100 이상으로 고치면 바로 거둠(W2 D2 15)":
      async (t) => {
        await t.open()
        const el = control(t, "price")
        await el.click()
        await t.page.keyboard.type("5")
        t.eq(await err(t, "price"), [], "치는 동안(5) 없음")
        await t.page.keyboard.type("0")
        t.eq(await err(t, "price"), [], "치는 동안(50) 없음")
        await t.page.keyboard.press("Tab")
        t.eq(await err(t, "price"), [APP], "떠나면 알림")
        t.eq(await el.getAttribute("aria-invalid"), "true", "invalid")
        await el.click()
        // 글 끝에 커서(맥의 End는 커서를 옮기지 않는다)
        await el.evaluate((x) =>
          x.setSelectionRange(x.value.length, x.value.length)
        )
        await t.page.keyboard.type("0")
        t.eq(await err(t, "price"), [], "500이 되면 바로 거둠")
        await t.page.keyboard.press("Tab")
        t.eq(await err(t, "price"), [], "500 떠나도 없음")
        await el.fill("99")
        await t.$("@save").click()
        await t.wait(80)
        t.eq(await err(t, "price"), [APP], "저장할 때 알림")
        t.ok(await el.evaluate((x) => x === document.activeElement), "초점")
        t.ok(/막음$/.test(await t.$("@sent").textContent()), "보내지 않음")
        await el.fill("100")
        await t.$("@save").click()
        await t.wait(80)
        t.ok(/100$/.test(await t.$("@sent").textContent()), "100은 보냄")
        await t.$("@reset").click()
        t.eq(await err(t, "price"), [], "초기화")
      },
    "UC-15-11 붙기 전에 친 글이 남고 onChange 한 번": async (t) => {
      await beforeHydration(t, "amount-input", async () => {
        await control(t, "early").click()
        await t.page.keyboard.type("3000")
      })
      t.eq(await control(t, "early").inputValue(), "3000", "글")
      t.eq(await t.$("@early-out").textContent(), "3000|1", "알림")
    },
    "UC-15-12 한글 조합 · 긴 글 — 360 · 320 넘침 0 · 단위가 밀리지 않음":
      async (t) => {
        await t.open()
        const el = control(t, "price")
        if (t.engine === "chromium") {
          await el.focus()
          const cdp = await t.page.context().newCDPSession(t.page)
          await cdp.send("Input.imeSetComposition", {
            text: "ㅁ",
            selectionStart: 1,
            selectionEnd: 1,
          })
          t.eq(await el.inputValue(), "ㅁ", "조합")
          await cdp.send("Input.insertText", { text: "ㅁ" })
        } else await el.fill("ㅁ")
        // 초점이 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 그림 틀에 굴림 — check:test-waits ⑪)
        await t.still(":focus", { frames: 3 })
        t.eq(await el.inputValue(), "ㅁ", "남음")
        t.eq(await err(t, "price"), [INT], "오류")
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          const before = await t.rect('[data-testid="price"] .kui-affix')
          await control(t, "price").fill("가".repeat(60))
          const after = await t.rect('[data-testid="price"] .kui-affix')
          t.eq([after.x, after.w], [before.x, before.w], `${w} 단위`)
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
    "UC-15-13 열리며 다음 프레임에 초점 · 밀도마다 높이 · 아래 글 맞춤": async (
      t
    ) => {
      await t.open()
      await t.$("@open").click()
      await t.wait(150)
      t.ok(
        await control(t, "auto").evaluate((x) => x === document.activeElement),
        "초점"
      )
      for (const [d, h] of [
        ["compact", 32],
        ["regular", 40],
        ["roomy", 48],
      ]) {
        await t.open({ density: d })
        t.eq((await t.rect('[data-testid="price"] .kui-box')).h, h, d)
        const l = await lefts(t, "price")
        t.eq(l.note, l.text, `${d} 아래 글은 칸의 안쪽`)
      }
    },
  },
}
