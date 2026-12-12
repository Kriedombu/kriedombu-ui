// 25 OTPField — 명세 25의 테스트 케이스와 유즈케이스 UC-25
import {
  DENSITIES,
  THEMES,
  beforeHydration,
  described,
} from "../input-tools.mjs"
import { WAIT_MS } from "../lib.mjs"

const input = (t, id) => t.page.locator(`[data-testid="${id}"] input`)
const slots = (t, id) => t.page.locator(`[data-testid="${id}"] .kui-otp-slot`)
const shown = async (t, id) =>
  (await slots(t, id).allTextContents()).map((x) => x || "_").join("")
const paste = (t, id, text) =>
  input(t, id).evaluate((el, v) => {
    el.focus()
    const d = new DataTransfer()
    d.setData("text/plain", v)
    const e = new ClipboardEvent("paste", {
      clipboardData: d,
      bubbles: true,
      cancelable: true,
    })
    if (e.clipboardData?.getData("text/plain") !== v)
      Object.defineProperty(e, "clipboardData", { value: d })
    el.dispatchEvent(e)
  }, text)

export default {
  slug: "otp-field",
  tests: {
    "UC-25-01 여섯 자리를 침 — 차례로 참 · 고리 하나 · onComplete 한 번 · 폼은 나가지 않음":
      async (t) => {
        await t.open()
        await input(t, "a").focus()
        for (const [i, c] of [..."123456"].entries()) {
          t.eq(
            await slots(t, "a").evaluateAll(
              (x) =>
                x.filter(
                  (y) =>
                    getComputedStyle(y).outlineWidth === "2px" &&
                    getComputedStyle(y).outlineStyle === "solid"
                ).length
            ),
            1,
            `${i} 고리 하나`
          )
          t.eq(
            await slots(t, "a").evaluateAll((x) =>
              x.findIndex((y) => y.dataset.active === "true")
            ),
            i,
            `${i} 지금 슬롯`
          )
          await t.type(c)
          await t.wait(80)
        }
        t.eq(await shown(t, "a"), "123456", "보임")
        t.eq(await t.$("@done").textContent(), "123456", "onComplete")
        t.eq(
          await t.$("@log").textContent(),
          "1|12|123|1234|12345|123456",
          "onChange"
        )
        t.eq(await t.$("@sent").textContent(), "0", "폼")
      },
    "UC-25-02 빈칸 · 하이픈이 섞인 붙여 넣기 · 넘치면 앞 여섯 · 글자는 버림":
      async (t) => {
        for (const [v, want] of [
          ["123 456", "123456"],
          ["123-456", "123456"],
          ["12345678", "123456"],
          ["a1b2c3", "123___"],
        ]) {
          await t.open()
          await paste(t, "a", v)
          await t.wait(120)
          t.eq(await shown(t, "a"), want, v)
          t.eq(
            await t.$("@done").textContent(),
            want === "123456" ? want : "",
            `${v} 끝`
          )
        }
      },
    "UC-25-03 Backspace — 앞 슬롯부터 하나씩": async (t) => {
      await t.open()
      await input(t, "a").focus()
      await t.type("123", { delay: 40 })
      for (const want of ["12____", "1_____", "______", "______"]) {
        await t.page.keyboard.press("Backspace")
        await t.wait(80)
        t.eq(await shown(t, "a"), want, want)
      }
    },
    "UC-25-04 · 05 자동 채움 · 숫자 자판 · 입력은 하나 · 이름과 설명": async (
      t
    ) => {
      await t.open()
      const el = input(t, "a")
      t.eq(await el.count(), 1, "입력 하나")
      t.eq(
        [
          await el.getAttribute("autocomplete"),
          await el.getAttribute("inputmode"),
          await el.getAttribute("aria-required"),
        ],
        ["one-time-code", "numeric", "true"],
        "속성"
      )
      t.ok(
        await t.page
          .getByRole("textbox", { name: "인증번호", exact: true })
          .first()
          .count(),
        "이름"
      )
      t.eq(await described(el), "문자로 받은 숫자 6자리입니다.", "설명")
      t.ok(
        await t.page
          .getByRole("textbox", { name: "라벨 없는 인증번호" })
          .count(),
        "aria-label"
      )
      t.eq(
        await slots(t, "a").evaluateAll((x) =>
          x.every(
            (y) => !y.getAttribute("role") && !y.getAttribute("aria-label")
          )
        ),
        true,
        "슬롯마다 이름 없음"
      )
      // 문자 자동 채움은 값을 한 번에 넣고 input 사건을 낸다
      await el.evaluate((x) => {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value"
        ).set.call(x, "654321")
        x.dispatchEvent(new Event("input", { bubbles: true }))
      })
      await t.wait(120)
      t.eq(await shown(t, "a"), "654321", "한 번에")
      t.eq(await t.$("@done").textContent(), "654321", "끝")
      await t.$('[data-testid="four"] label').click()
      t.ok(
        await input(t, "four").evaluate((x) => x === document.activeElement),
        "라벨을 누르면 포커스"
      )
    },
    "UC-25-06 확인 중 잠김(모양 그대로) · 거절 — 포커스와 오류 · 비활성 + 오류":
      async (t) => {
        await t.open({ theme: "web" })
        // 거절하는 때를 테스트가 정한다(데모의 0.6초 대신) — 확인 중을 검사하는 동안 끝나지 않게
        await t.page.evaluate(() => (window.__kuiHold = true))
        await input(t, "check").focus()
        await t.type("111111", { delay: 30 })
        await t.$("@go").click()
        await t.page.waitForFunction(
          () => typeof window.__kuiReject === "function"
        )
        await input(t, "check").focus()
        await t.page.keyboard.press("Backspace")
        await t.type("9")
        // 친 글이 그려질 틈(한 프레임) 뒤에 본다
        await t.page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r))
            )
        )
        t.eq(await shown(t, "check"), "111111", "확인 중 값")
        t.eq(await t.css("@check", "opacity"), "1", "흐리지 않음")
        await t.page.evaluate(() => {
          document.activeElement.blur()
          window.__kuiReject()
        })
        await t.page
          .waitForFunction(
            () =>
              document.activeElement ===
              document.querySelector('[data-testid="check"] input'),
            null,
            { timeout: WAIT_MS }
          )
          .catch(() => {})
        t.ok(
          await input(t, "check").evaluate((x) => x === document.activeElement),
          "포커스"
        )
        t.eq(
          await described(input(t, "check")),
          "인증번호가 맞지 않습니다.",
          "설명"
        )
        t.eq(await shown(t, "check"), "111111", "친 번호가 남음")
        t.eq(await t.css("@s-disabled-invalid", "opacity"), "0.5", "흐림")
        t.eq(
          await t.css(
            '[data-testid="s-disabled-invalid"] .kui-otp-slot',
            "opacity"
          ),
          "1",
          "두 번 흐리지 않음"
        )
        t.ok(await input(t, "s-disabled").isDisabled(), "비활성")
      },
    "UC-25-07 글자 · 한글은 버림 · 네 자리 · 다시 다 채우면 다시 알림": async (
      t
    ) => {
      await t.open()
      await input(t, "a").focus()
      await t.type("a", { delay: 30 })
      await t.page.keyboard.insertText("가")
      await t.wait(80)
      t.eq(await shown(t, "a"), "______", "버림")
      t.eq(await slots(t, "four").count(), 4, "네 자리")
      await t.type("123456", { delay: 40 })
      await t.page.keyboard.press("Backspace")
      await t.wait(80)
      await t.type("7")
      await t.wait(80)
      t.eq(await t.$("@done").textContent(), "123456|123457", "두 번")
    },
    "UC-25-08 · 05 20-32 슬롯 너비 · 높이 · 사이 8, 좁으면 사이 4 · 너비가 줄고 높이는 그대로 · 넘침 0 · 숫자 굵기 400(입력 글 — HeroUI 600을 오버라이드함)":
      async (t) => {
        await t.open()
        await paste(t, "a", "123456")
        t.eq(
          await slots(t, "a").evaluateAll((x) =>
            x.map((y) => getComputedStyle(y.firstElementChild ?? y).fontWeight)
          ),
          Array(6).fill("400"),
          "숫자 400"
        )
        for (const [d, h] of [
          ["compact", 32],
          ["regular", 40],
          ["roomy", 48],
        ]) {
          await t.open({ density: d })
          const r = await slots(t, "a").evaluateAll((x) =>
            x.map((y) => {
              const b = y.getBoundingClientRect()
              return { x: b.x, w: b.width, h: b.height, right: b.right }
            })
          )
          for (const [i, s] of r.entries()) {
            t.eq([s.w, s.h], [h, h], `${d} 슬롯 ${i}`)
            if (i) t.near(s.x - r[i - 1].right, 8, 0.05, `${d} 사이 ${i}`)
          }
          for (const w of [256, 280, 288]) {
            const q = await slots(t, `w-${w}`).evaluateAll((x) =>
              x.map((y) => {
                const b = y.getBoundingClientRect()
                return { x: b.x, w: b.width, h: b.height, right: b.right }
              })
            )
            t.ok(q[5].right - q[0].x <= w + 0.05, `${d} ${w} 들어감`)
            t.ok(
              q.every((s) => s.w >= 24 && s.h === h),
              `${d} ${w} 최소 24 · 높이`
            )
            const gap = q[1].x - q[0].right
            const fits = h * 6 + 40 <= w
            t.near(
              gap,
              fits ? 8 : Math.min(8, Math.max(4, (w - h * 6) / 5)),
              0.05,
              `${d} ${w} 사이`
            )
          }
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ density: d })
            t.eq(await t.overflow(), 0, `${d} ${w} 넘침`)
          }
          await t.page.setViewportSize({ width: 1280, height: 900 })
        }
      },
    "상태 색 — 네 테마 × 세 밀도 · 올림": async (t) => {
      for (const th of THEMES)
        for (const density of DENSITIES) {
          await t.open({ ...th, density })
          for (const [n, line] of [
            ["empty", "field-border"],
            ["part", "field-border"],
            ["invalid", "danger"],
            ["pending", "field-border"],
            ["disabled", "field-border"],
          ])
            t.eq(
              [
                await t.css(
                  `[data-testid="s-${n}"] .kui-otp-slot`,
                  "background-color"
                ),
                await t.css(
                  `[data-testid="s-${n}"] .kui-otp-slot`,
                  "border-top-color"
                ),
              ],
              [
                await t.token(`@s-${n}`, "surface"),
                await t.token(`@s-${n}`, line),
              ],
              `${th.theme}-${th.mode} ${density} ${n}`
            )
        }
      await t.$('[data-testid="s-empty"] .kui-otp-slot').hover({ force: true })
      t.eq(
        await t.css(
          '[data-testid="s-empty"] .kui-otp-slot',
          "border-top-color"
        ),
        await t.token("@s-empty", "muted"),
        "올림"
      )
    },
    "W2 D2 25 숫자는 친 그때 바로 보임 — 들어오는 모션(투명도 · 크기) 없음 · 지울 때도 바로":
      async (t) => {
        await t.open()
        await input(t, "a").focus()
        await t.type("12")
        const look = await t.page
          .locator('[data-testid="a"] [data-slot="input-otp-slot-value"]')
          .evaluateAll((x) =>
            x.map((y) => {
              const s = getComputedStyle(y)
              return [
                y.textContent,
                s.animationName,
                y.getAnimations().length,
                s.opacity,
                s.transform,
              ]
            })
          )
        t.eq(
          look.filter(([text]) => text),
          [
            ["1", "none", 0, "1", "none"],
            ["2", "none", 0, "1", "none"],
          ],
          "친 숫자 — 모션 없음 · 투명도 1 · 크기 그대로"
        )
        await t.page.keyboard.press("Backspace")
        t.eq(await shown(t, "a"), "1_____", "지우면 바로 빔")
        t.eq(
          await t.page.evaluate(
            () =>
              document
                .getAnimations()
                .filter((a) =>
                  a.effect?.target?.closest?.('[data-testid="a"] .kui-otp-slot')
                )
                .filter((a) => a.animationName !== "caret-blink").length
          ),
          0,
          "슬롯 안에 커서 말고 도는 모션 없음"
        )
      },
    "UC-25-09 동작 줄이기 — 커서 · 글자의 모션 없음": Object.assign(
      async (t) => {
        await t.open()
        await input(t, "a").focus()
        await t.wait(120)
        t.ok(
          await t.page
            .locator('[data-testid="a"] .kui-otp-slot *')
            .evaluateAll((x) =>
              x.every((y) => {
                const s = getComputedStyle(y)
                return (
                  s.animationName === "none" ||
                  parseFloat(s.animationDuration) < 0.02
                )
              })
            ),
          "모션"
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "강제 색상 — 슬롯 테두리와 지금 슬롯이 갈림": Object.assign(
      async (t) => {
        if (t.engine === "webkit") return
        await t.open()
        await input(t, "a").focus()
        await t.wait(80)
        t.eq(
          await slots(t, "a").evaluateAll((x) => [
            getComputedStyle(x[0]).outlineStyle,
            getComputedStyle(x[1]).borderTopStyle,
          ]),
          ["solid", "solid"],
          "고리 · 테두리"
        )
      },
      { context: { forcedColors: "active" } }
    ),
    "UC-25-10 값이 있는 슬롯에 포커스가 남은 채 문서의 선택이 밖으로 나가면 되찾지 않음 — VoiceOver가 다음 글로 넘어감(결정 190)":
      async (t) => {
        await t.open()
        for (const typed of ["123", "123456"]) {
          await input(t, "a").focus()
          await t.type(typed, { delay: 40 })
          t.eq(await shown(t, "a"), typed.padEnd(6, "_"), "친 번호")
          // VoiceOver 커서가 다음 글로 가면 문서의 선택은 그 글로, DOM 포커스는 입력에 남는다
          const seen = await t.page.evaluate(async () => {
            const el = document.querySelector('[data-testid="a"] input')
            const p = document.createElement("p")
            p.textContent = "다음 글"
            document.querySelector("main").append(p)
            const frame = () => new Promise((r) => requestAnimationFrame(r))
            await frame()
            getSelection().collapse(p.firstChild, 0)
            const kept = document.activeElement === el
            let left = 0
            // 되찾는 쪽은 selectionchange(다음 일감)에서 호출한다 — 열 프레임 동안 밖에 있는지 본다
            for (let i = 0; i < 10; i++) {
              await frame()
              if (getSelection().anchorNode !== p.firstChild) left++
            }
            p.remove()
            return { kept, left }
          })
          t.eq(seen, { kept: true, left: 0 }, `${typed} — 선택이 밖에 남음`)
          // 다시 들어오면 끝에서 이어 친다
          await input(t, "a").evaluate((x) => x.blur())
          await input(t, "a").focus()
          await t.page.keyboard.press("Backspace")
          t.eq(
            await shown(t, "a"),
            typed.slice(0, -1).padEnd(6, "_"),
            "다시 들어와 지움"
          )
          for (let i = 1; i < typed.length; i++)
            await t.page.keyboard.press("Backspace")
        }
      },
    "05 20-5 하이드레이션 전에 친 번호가 남고 onChange 한 번": async (t) => {
      await beforeHydration(t, "otp-field", async () => {
        await input(t, "early").focus()
        await t.type("1234")
      })
      await t.wait(200)
      t.eq(await t.$("@early-out").textContent(), "1234|1", "알림")
      t.eq(await shown(t, "early"), "1234__", "슬롯")
    },
  },
}
