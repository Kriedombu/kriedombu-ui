// 115 EditableTable — 명세 30의 115 시험 줄 · 05 30-24 - 30-30 · UC-115
import { hydrated } from "../overlay-lib.mjs"

const cell = (id, row, col) =>
  `[data-testid="${id}"] tr[data-row-id="${row}"] input[aria-label$=" ${col}"]`
const log = (t, id) => t.page.locator(`[data-testid="${id}-log"]`).textContent()
const css = (t, s, p) =>
  t.page
    .locator(s)
    .first()
    .evaluate((e, q) => getComputedStyle(e)[q], p)
const count = (s, what) => s.split("|").filter((x) => x.startsWith(what)).length

export default [
  {
    slug: "editable-table",
    tests: {
      "늘 입력 칸 · 크기 · 메시지 글 시작 = 칸 안 글 시작(세 밀도 · 05 30-27 · 명세 시험)":
        async (t) => {
          for (const [d, h, fs] of [
            ["compact", 32, "14px"],
            ["regular", 40, "16px"],
            ["roomy", 48, "16px"],
          ]) {
            await t.open({ density: d })
            const input = cell("live", "r3", "단가")
            t.eq((await t.rect(input)).h, h, `${d} 높이`)
            t.eq(await css(t, input, "fontSize"), fs, `${d} 글`)
            const box = await t.rect(input)
            const pad = await t.page
              .locator(input)
              .evaluate((e) => parseFloat(getComputedStyle(e).paddingLeft))
            // 수 칸(오른쪽 정렬)의 메시지도 왼쪽에서 — 칸 안쪽 왼쪽(테두리 1 + --i-px)에 맞춘다
            const msg = await t.page
              .locator(
                '[data-testid="live"] tr[data-row-id="r3"] .kui-etable-msg'
              )
              .first()
              .evaluate((e) => {
                const r = document.createRange()
                r.selectNodeContents(e)
                return (
                  e.getBoundingClientRect().left +
                  parseFloat(getComputedStyle(e).paddingLeft)
                )
              })
            t.near(msg, box.x + 1 + pad, 0.6, `${d} 메시지 시작`)
            const text = await t.page
              .locator(
                '[data-testid="live"] tr[data-row-id="r1"] .kui-etable-input'
              )
              .first()
              .evaluate(
                (e) =>
                  e.getBoundingClientRect().left +
                  1 +
                  parseFloat(getComputedStyle(e).paddingLeft)
              )
            t.near(
              text,
              (await t.rect(cell("live", "r1", "품목"))).x + 1 + pad,
              0.6,
              `${d} 글 칸`
            )
          }
          t.eq(
            await css(t, '[data-testid="live"] th', "fontWeight"),
            "500",
            "머리 500(05 30-30)"
          )
          t.eq(
            await css(t, '[data-testid="live"] th', "color"),
            await t.token('[data-testid="live"]', "muted"),
            "머리 muted"
          )
          t.eq(
            await css(t, cell("live", "r1", "수량"), "textAlign"),
            "end",
            "수 칸 오른쪽"
          )
        },
      "글자마다 onChange · 떠날 때 onCommit 한 번 · Enter는 확정만(폼 제출 0) · 같은 값은 부르지 않음 · Enter 뒤 떠남은 다시 부르지 않음(UC-115-01 · 03 · 05 30-25)":
        async (t) => {
          await t.open()
          const qty = cell("live", "r5", "수량")
          await hydrated(t, qty)
          await t.page.locator(qty).click()
          await t.page.evaluate(() => {
            const e = document.activeElement
            e.setSelectionRange(e.value.length, e.value.length)
          })
          await t.page.keyboard.type("5")
          t.ok((await log(t, "live")).includes("change r5 qty 405"), "글자마다")
          await t.page.keyboard.press("Enter")
          t.eq(count(await log(t, "live"), "commit r5 qty"), 1, "Enter 확정")
          t.eq(await t.$("@submits").textContent(), "0", "폼 제출 0")
          await t.page.keyboard.press("Tab")
          t.eq(
            count(await log(t, "live"), "commit r5 qty"),
            1,
            "Enter 뒤 떠남은 다시 부르지 않음"
          )
          // 그대로 떠나면 부르지 않음
          await t.page.keyboard.press("Shift+Tab")
          await t.page.keyboard.press("Tab")
          t.eq(count(await log(t, "live"), "commit r5"), 1, "같은 값")
          // 고치고 떠나면 한 번
          const price = cell("live", "r6", "단가")
          await t.page.locator(price).fill("1.20")
          await t.page.locator(cell("live", "r6", "품목")).click()
          t.eq(
            count(await log(t, "live"), "commit r6 price"),
            1,
            "떠날 때 한 번"
          )
        },
      "Esc — 들어올 때 값으로(05 30-26) · 틀린 글자 「12a」를 지우지 않음 · aria-invalid · 설명이 이어짐(UC-115-04 · 05)":
        async (t) => {
          await t.open()
          const qty = cell("live", "r3", "수량")
          await hydrated(t, qty)
          await t.page.locator(qty).click()
          await t.page.evaluate(() => {
            const e = document.activeElement
            e.setSelectionRange(e.value.length, e.value.length)
          })
          await t.page.keyboard.type("3")
          t.eq(await t.page.locator(qty).inputValue(), "123", "친 값")
          await t.page.keyboard.press("Escape")
          t.eq(await t.page.locator(qty).inputValue(), "12", "들어올 때 값")
          await t.page.keyboard.type("a")
          await t.page.keyboard.press("Tab")
          t.eq(
            await t.page.locator(qty).inputValue(),
            "12a",
            "글자를 지우지 않음"
          )
          t.eq(
            await t.page.locator(qty).getAttribute("aria-invalid"),
            "true",
            "aria-invalid"
          )
          t.eq(
            await css(t, qty, "borderTopColor"),
            await t.token('[data-testid="live"]', "danger"),
            "오류 테두리"
          )
          const id = await t.page.locator(qty).getAttribute("aria-describedby")
          t.eq(
            await t.page.locator(`[id="${id}"]`).textContent(),
            "숫자로 입력해 주십시오",
            "설명"
          )
          t.eq(
            await t.page
              .locator(`[id="${id}"] svg[data-kind="danger"]`)
              .count(),
            1,
            "× 아이콘"
          )
        },
      "주의 — 테두리 warning 옅은 글 + 바탕 옅은 칸 · 메시지가 생겨도 열 폭 그대로 · 다른 칸은 위 정렬(UC-115-06)":
        async (t) => {
          await t.open({ theme: "web" })
          // r3은 주의가 걸린 채 시작 — 5.00 → 3.00이면 메시지가 사라진다(합계 60 → 36은 같은 폭이라 열 폭은 메시지만 본다)
          const p = cell("live", "r3", "단가")
          const msg =
            '[data-testid="live"] tr[data-row-id="r3"] .kui-etable-msg[data-tone="warning"]'
          await hydrated(t, p)
          const w = (await t.rect(p)).w
          const otherY = (await t.rect(cell("live", "r3", "품목"))).y
          await t.page.locator(p).fill("3.00")
          await t.page.locator(msg).waitFor({ state: "detached" })
          t.eq((await t.rect(p)).w, w, "메시지가 없어도 열 폭 그대로")
          await t.page.locator(p).fill("5.00")
          await t.page.locator(msg).waitFor()
          t.eq((await t.rect(p)).w, w, "메시지가 생겨도 열 폭 그대로")
          t.eq(
            (await t.rect(cell("live", "r3", "품목"))).y,
            otherY,
            "다른 칸 위 정렬"
          )
          t.eq(
            await css(t, p, "borderTopColor"),
            await t.token('[data-testid="live"]', "warning-soft-foreground"),
            "테두리"
          )
          t.eq(
            await css(t, p, "backgroundColor"),
            await t.token('[data-testid="live"]', "warning-soft"),
            "바탕"
          )
        },
      "Tab은 칸마다 왼쪽 → 오른쪽 · 다음 줄 · 읽기 칸은 건너뜀(7줄 × 4칸 = 28 · UC-115-02)":
        async (t) => {
          await t.open()
          const first = cell("live", "r1", "품목")
          await hydrated(t, first)
          await t.page.locator(first).focus()
          const seen = []
          for (let i = 0; i < 40; i++) {
            const inside = await t.page.evaluate(() => {
              const a = document.activeElement
              const td = a?.closest('[data-testid="live"] td')
              return td
                ? `${td.parentElement.dataset.rowId}:${[...td.parentElement.children].indexOf(td)}`
                : null
            })
            if (!inside) break
            seen.push(inside)
            await t.page.keyboard.press("Tab")
          }
          t.eq(seen.length, 28, "칸 수")
          t.eq(
            seen.slice(0, 5),
            ["r1:0", "r1:1", "r1:2", "r1:3", "r2:0"],
            "차례"
          )
          t.ok(!seen.some((s) => s.endsWith(":4")), "읽기 칸 없음")
        },
      "줄 저장 — 저장 중 · 저장함(muted · role=status) · 실패(× · role=alert) · 다시 시도 → 저장함(UC-115-07 · 08)":
        async (t) => {
          await t.open()
          const a = cell("live", "r1", "품목")
          await hydrated(t, a)
          await t.page.locator(a).fill("Cotton bag L")
          await t.page.keyboard.press("Enter")
          const st = '[data-testid="live"] tr[data-row-id="r1"] [role="status"]'
          await t.page.waitForFunction(
            (s) => document.querySelector(s)?.textContent === "저장 중",
            st
          )
          await t.page.waitForFunction(
            (s) => document.querySelector(s)?.textContent === "저장함",
            st
          )
          t.eq(
            await css(t, `${st} .kui-etable-msg`, "color"),
            await t.token(st, "muted"),
            "저장함 muted"
          )
          t.eq(
            await t.page.locator(a).inputValue(),
            "Cotton bag L",
            "친 값이 남음"
          )
          const f = cell("live", "r4", "품목")
          await t.page.locator(f).fill("Fail row 2")
          await t.page.keyboard.press("Enter")
          const alert =
            '[data-testid="live"] tr[data-row-id="r4"] [role="alert"]'
          await t.page.locator(alert).waitFor()
          t.ok(
            (await t.page.locator(alert).textContent()).startsWith(
              "저장하지 못했습니다"
            ),
            "실패 글"
          )
          await t.page
            .locator(alert)
            .getByRole("button", { name: "다시 시도" })
            .click()
          await t.page.waitForFunction(
            (s) => document.querySelector(s)?.textContent === "저장함",
            '[data-testid="live"] tr[data-row-id="r4"] [role="status"]'
          )
          t.eq(await t.page.locator(alert).count(), 0, "실패 걷힘")
        },
      "칸 이름 「{줄} {열}」 · 표 이름 caption · 메시지 id가 겹치지 않음(UC-115-07)":
        async (t) => {
          await t.open()
          t.eq(
            await t.page.locator('[data-testid="live"] caption').textContent(),
            "품목 표",
            "caption"
          )
          t.eq(
            await t.page
              .locator(cell("live", "r2", "수량"))
              .getAttribute("aria-label"),
            "Paper box 수량",
            "칸 이름"
          )
          const ids = await t.page
            .locator('[data-slot="editable-table"] [id]')
            .evaluateAll((a) => a.map((e) => e.id))
          t.eq(ids.length, new Set(ids).size, "id 겹침 0")
        },
      "한글 조합 중 Enter는 확정하지 않음(UC-115-03)": async (t) => {
        await t.open()
        const a = cell("live", "r7", "품목")
        await hydrated(t, a)
        await t.page.locator(a).fill("스티커")
        await t.page.locator(a).evaluate((e) => {
          e.dispatchEvent(
            new KeyboardEvent("keydown", {
              key: "Enter",
              bubbles: true,
              isComposing: true,
            })
          )
        })
        t.eq(count(await log(t, "live"), "commit r7"), 0, "조합 중")
      },
      "선택 칸 — 고르면 확정 · 줄 끝 단추와 마지막 칸 Enter가 onSubmitRow(05 30-25 · 30-29)":
        async (t) => {
          await t.open()
          const trig =
            '[data-testid="live"] tr[data-row-id="r1"] [data-slot="select"] button'
          await hydrated(t, trig)
          await t.page.locator(trig).click()
          await t.page.getByRole("option", { name: "라벨" }).click()
          await t.page.waitForFunction(() =>
            document
              .querySelector('[data-testid="live-log"]')
              .textContent.includes("commit r1 kind label")
          )
          const last = cell("row", "r2", "단가")
          await t.page.locator(last).click()
          await t.page.keyboard.press("Enter")
          t.ok((await log(t, "row")).includes("submit r2"), "마지막 칸 Enter")
          await t.page
            .locator('[data-testid="row"] tr[data-row-id="r3"]')
            .getByRole("button", { name: "Label roll 저장" })
            .click()
          t.ok((await log(t, "row")).includes("submit r3"), "줄 끝 단추")
          await t.page.locator(cell("row", "r2", "품목")).click()
          await t.page.keyboard.press("Enter")
          t.eq(
            count(await log(t, "row"), "submit r2"),
            1,
            "마지막이 아닌 칸은 줄 저장 아님"
          )
        },
      "읽기 전용은 Tab이 닿고 surface-secondary · 비활성은 0.5이고 안 닿음 · 표 전체 비활성(UC-115-11 · 05 30-24)":
        async (t) => {
          await t.open()
          const ro = cell("states", "a", "품목")
          await hydrated(t, ro)
          t.eq(
            await t.page.locator(ro).getAttribute("readonly"),
            "",
            "readonly"
          )
          t.eq(
            await css(t, ro, "backgroundColor"),
            await t.token('[data-testid="states"]', "surface-secondary"),
            "바탕"
          )
          await t.page.locator(ro).focus()
          t.eq(
            await t.page.evaluate(() =>
              document.activeElement?.getAttribute("aria-label")
            ),
            "읽기 품목",
            "Tab이 닿음"
          )
          const off =
            '[data-testid="states"] tr[data-row-id="b"] [data-slot="editable-cell"][data-disabled]'
          t.eq(await css(t, off, "opacity"), "0.5", "비활성 0.5")
          t.ok(
            await t.page.locator(cell("states", "b", "품목")).isDisabled(),
            "비활성"
          )
          t.eq(
            await css(
              t,
              '[data-testid="all-off"] [data-slot="editable-cell"]',
              "opacity"
            ),
            "0.5",
            "표 전체"
          )
          t.eq(
            await t.page
              .locator('[data-testid="none"] .kui-empty-title')
              .textContent(),
            "표시할 항목이 없습니다",
            "0줄"
          )
        },
      "입력 창 안 — 바뀐 칸의 Esc는 되돌리고 창은 열림 · 안 바뀌었으면 창이 닫힘(05 30-26)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="open-dialog"]')
          await t.$("@open-dialog").click()
          const input = cell("in-dialog", "d1", "품목")
          await t.page.locator(input).waitFor()
          await t.page.locator(input).click()
          await t.page.evaluate(() => {
            const e = document.activeElement
            e.setSelectionRange(e.value.length, e.value.length)
          })
          await t.page.keyboard.type("es")
          await t.page.keyboard.press("Escape")
          await t.wait(300)
          t.eq(await t.page.locator(input).inputValue(), "Box", "되돌림")
          t.ok(await t.page.locator(input).isVisible(), "창 열림")
          await t.page.keyboard.press("Escape")
          await t.page.locator(input).waitFor({ state: "detached" })
        },
      "360 — 표 안에서 넘김 · 쪽 넘침 0 · 인쇄에서 입력은 글로(UC-115-10 · 05 30-18)":
        async (t) => {
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            t.eq(await t.overflow(), 0, `${w}`)
          }
          const s = '[data-testid="narrow"] [data-slot="scroll-shadow"]'
          t.ok(
            await t.page
              .locator(s)
              .evaluate((e) => e.scrollWidth > e.clientWidth),
            "표 안 넘침"
          )
          await t.page.emulateMedia({ media: "print" })
          t.eq(
            await css(t, cell("live", "r1", "품목"), "borderTopColor"),
            "rgba(0, 0, 0, 0)",
            "테두리 없음"
          )
        },
    },
  },
]
