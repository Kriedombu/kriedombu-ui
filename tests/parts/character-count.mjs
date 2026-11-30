// 23 CharacterCount — 명세 23의 시험 줄과 유즈케이스 UC-23
import { control, described, liveLog, spyLive } from "../input-tools.mjs"

const count = (t, id) =>
  t.$(`[data-testid="${id}"] .kui-char-count`).textContent()

export default {
  slug: "character-count",
  tests: {
    "UC-23-01 빈 값 0 · 치는 대로 · 흐린 글 · 오른쪽 끝 · 설명에 이어짐":
      async (t) => {
        await t.open({ theme: "web" })
        t.eq(await count(t, "block"), "0 / 100", "빈 값")
        await control(t, "block").click()
        await t.page.keyboard.type("포장을 튼튼하게 부탁드립니다.")
        t.eq(await count(t, "block"), "16 / 100", "16자")
        t.eq(
          await described(control(t, "block")),
          "100자까지 적을 수 있습니다. / 16 / 100",
          "설명"
        )
        const c = '[data-testid="block"] .kui-char-count'
        t.eq(await t.css(c, "color"), await t.token("@block", "muted"), "색")
        t.ok(
          (await t.css(c, "font-variant-numeric")).includes("tabular-nums"),
          "같은 폭"
        )
        t.eq(
          (await t.rect("@block")).right - (await t.rect(c)).right,
          9,
          "오른쪽 여백"
        )
        for (const [d, fs] of [
          ["compact", "12px"],
          ["regular", "14px"],
          ["roomy", "14px"],
        ]) {
          await t.open({ density: d })
          t.eq(await t.css(c, "font-size"), fs, d)
        }
      },
    "UC-23-02 한도에서 막힘 — 친 글 · 붙여 넣은 글(오류 아님)": async (t) => {
      await t.open()
      const el = control(t, "block")
      await el.fill("가".repeat(100))
      await el.press("End")
      await t.page.keyboard.type("나")
      t.eq(await count(t, "block"), "100 / 100", "친 글")
      t.eq(await el.getAttribute("aria-invalid"), null, "오류 아님")
      await el.fill("")
      await el.evaluate((x) => {
        x.focus()
        const d = new DataTransfer()
        d.setData("text/plain", "다".repeat(130))
        x.dispatchEvent(
          new ClipboardEvent("paste", {
            clipboardData: d,
            bubbles: true,
            cancelable: true,
          })
        )
        document.execCommand("insertText", false, "다".repeat(130))
      })
      t.eq(await count(t, "block"), "100 / 100", "붙여 넣은 글")
      // 막는 것은 maxLength, 보이는 것은 countMax(05 20-30)
      await control(t, "both").fill("가".repeat(12))
      t.eq(await count(t, "both"), "10 / 8", "둘 다 준 칸")
      t.eq(await count(t, "only"), "0", "한도 없음")
    },
    "UC-23-03 넘겨 적고 오류 — 글은 남고 줄이면 바로 풀림 · 자리 높이 그대로":
      async (t) => {
        await t.open({ theme: "web" })
        const el = control(t, "over")
        const h = (await t.rect("@over")).h
        await el.click()
        await t.page.keyboard.type("가".repeat(31))
        t.eq((await el.inputValue()).length, 31, "글 남음")
        t.eq(await count(t, "over"), "31 / 30", "수")
        t.eq(await el.getAttribute("aria-invalid"), "true", "invalid")
        t.eq(
          [
            await t.css('[data-testid="over"] .kui-box', "border-top-color"),
            await t.css('[data-testid="over"] .kui-char-count', "color"),
          ],
          [await t.token("@over", "danger"), await t.token("@over", "danger")],
          "위험색"
        )
        t.ok(
          await t.$('[data-testid="over"] .kui-char-count svg').isVisible(),
          "× 아이콘"
        )
        t.eq(
          await t.css('[data-testid="over"] .kui-field-note', "visibility"),
          "hidden",
          "도움말은 감춤"
        )
        t.eq((await t.rect("@over")).h, h, "높이 그대로")
        t.eq(await described(el), "31 / 30", "설명")
        await t.page.keyboard.press("Backspace")
        t.eq(await count(t, "over"), "30 / 30", "풀림")
        t.eq(await el.getAttribute("aria-invalid"), null, "풀림 invalid")
      },
    "UC-23-04 넘친 순간과 풀린 순간만 한 번 읽음": async (t) => {
      await t.open()
      await spyLive(t, "over")
      await control(t, "over").click()
      await t.page.keyboard.type("가".repeat(33))
      for (let i = 0; i < 4; i++) await t.page.keyboard.press("Backspace")
      await t.wait(100)
      t.eq(
        await liveLog(t),
        ["30자를 넘었습니다. 31자입니다.", "30자 안입니다."],
        "읽은 글"
      )
    },
    "UC-23-05 처음부터 넘침 — 오류 모양 · 앱의 오류와 주의보다 앞섬 · 읽지 않음":
      async (t) => {
        await t.open()
        await spyLive(t, "start-over")
        await t.wait(400)
        t.eq(await count(t, "start-over"), "6 / 5", "수")
        t.eq(
          await control(t, "start-over").getAttribute("aria-invalid"),
          "true",
          "오류"
        )
        t.eq(
          await t.page
            .locator('[data-testid="start-over"] .kui-field-note')
            .allTextContents(),
          [],
          "앱의 글을 감춤"
        )
        t.eq(await liveLog(t), [], "live 없음")
        t.eq(
          await described(control(t, "app-error")),
          "이미 등록된 상호입니다. / 4 / 30",
          "넘치지 않으면 앱의 오류(견본 앱의 규칙 — W2 D2 15)"
        )
      },
    "UC-23-06 countBy — 보이는 수와 막음이 따름 · 기본은 v.length": async (
      t
    ) => {
      await t.open()
      const el = control(t, "by")
      await el.click()
      for (const c of ["🍊", "🍎", "🍇", "🍋"])
        await t.page.keyboard.insertText(c)
      t.eq(await el.inputValue(), "🍊🍎🍇", "막음")
      t.eq(await count(t, "by"), "3 / 3", "수")
      t.eq(await count(t, "default-by"), "2 / 10", "기본")
    },
    "세는 법 셋 — 👍🏽 · 가족 · 🇰🇷 · 풀어 쓴 한글(W2 D2 23)": async (t) => {
      await t.open()
      // [글, 보이는 글자, 코드 포인트, UTF-16]
      for (const [v, g, cp, u] of [
        ["👍🏽", 1, 2, 4],
        ["👨‍👩‍👧", 1, 5, 8],
        ["🇰🇷", 1, 2, 4],
        ["한글".normalize("NFD"), 2, 6, 6],
        ["한글", 2, 2, 2],
      ]) {
        await control(t, "by").fill("")
        await control(t, "by").fill(v)
        t.eq(await count(t, "by"), `${g} / 3`, `${v} 보이는 글자`)
        await control(t, "by-cp").fill("")
        if (cp <= 4) {
          await control(t, "by-cp").fill(v)
          t.eq(await count(t, "by-cp"), `${cp} / 4`, `${v} 코드 포인트`)
        }
        await control(t, "default-by").fill(v)
        t.eq(await count(t, "default-by"), `${u} / 10`, `${v} UTF-16`)
      }
    },
    "한도 — 이은 그림 글자 · 풀어 쓴 한글을 중간에서 자르지 않음(W2 D2 23)":
      async (t) => {
        await t.open()
        // 코드 포인트 4까지 — 넘치는 글자 묶음은 통째로 뺀다
        for (const [typed, kept] of [
          ["a🇰🇷👍🏽", "a🇰🇷"],
          ["ab👨‍👩‍👧", "ab"],
          ["한글".normalize("NFD"), "한".normalize("NFD")],
          ["a👍🏽🇰🇷", "a👍🏽"],
        ]) {
          await control(t, "by-cp").fill("")
          await control(t, "by-cp").fill(typed)
          t.eq(
            await control(t, "by-cp").inputValue(),
            kept,
            `코드 포인트 ${JSON.stringify(typed)}`
          )
        }
        // 보이는 글자 3까지
        await control(t, "by").fill("")
        await control(t, "by").fill("a👨‍👩‍👧🇰🇷👍🏽b")
        t.eq(await control(t, "by").inputValue(), "a👨‍👩‍👧🇰🇷", "보이는 글자")
      },
    "UC-23-07 조합 중 숫자": async (t) => {
      await t.open()
      const el = control(t, "over")
      await el.focus()
      if (t.engine === "chromium") {
        const cdp = await t.page.context().newCDPSession(t.page)
        for (const s of ["ㅇ", "아", "안"]) {
          await cdp.send("Input.imeSetComposition", {
            text: s,
            selectionStart: s.length,
            selectionEnd: s.length,
          })
          t.eq(await count(t, "over"), "1 / 30", `조합 ${s}`)
        }
        await cdp.send("Input.insertText", { text: "안녕" })
      } else {
        await el.evaluate((x) => {
          const set = Object.getOwnPropertyDescriptor(
            HTMLTextAreaElement.prototype,
            "value"
          ).set
          x.dispatchEvent(
            new CompositionEvent("compositionstart", { bubbles: true })
          )
          set.call(x, "아")
          x.dispatchEvent(new InputEvent("input", { bubbles: true }))
        })
        t.eq(await count(t, "over"), "1 / 30", "조합 중")
        await el.fill("안녕")
      }
      t.eq(await count(t, "over"), "2 / 30", "확정")
    },
    "UC-23-08 긴 도움말 · 긴 오류면 글자 수가 다음 줄 오른쪽 끝 · 넘침 0":
      async (t) => {
        for (const w of [1280, 360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          for (const id of ["long-help", "long-error"]) {
            const n = await t.rect(`[data-testid="${id}"] .kui-field-note`)
            const c = await t.rect(`[data-testid="${id}"] .kui-char-count`)
            t.ok(c.y >= n.bottom - 0.5, `${w} ${id} 다음 줄`)
            t.near(
              (await t.rect(`@${id}`)).right - c.right,
              9,
              0.5,
              `${w} ${id} 오른쪽`
            )
          }
          const n = await t.rect('[data-testid="short"] .kui-field-note')
          const c = await t.rect('[data-testid="short"] .kui-char-count')
          t.eq(n.y, c.y, `${w} 짧으면 한 줄`)
        }
      },
    "UC-23-09 읽기 전용 · 비활성 · 주의 · 저장 중에도 수가 남음": async (t) => {
      await t.open()
      t.eq(await count(t, "ro"), "5 / 30", "읽기 전용")
      t.eq(await count(t, "dis"), "5 / 30", "비활성")
      t.eq(await t.css("@dis", "opacity"), "0.5", "함께 흐림")
      t.eq(await count(t, "warn"), "1 / 30", "주의")
      t.eq(await count(t, "pend"), "6 / 30", "저장 중")
    },
  },
}
