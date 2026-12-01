// 16 QuantityField — 명세 16의 시험 줄과 유즈케이스 UC-16. 단위의 기준은 최소값(대런), 가까운 쪽(같으면 위)
import { DENSITIES, THEMES, beforeHydration, control } from "../input-tools.mjs"
import { WAIT_MS } from "../lib.mjs"

const dec = (t, id) =>
  t.page.locator(`[data-testid="${id}"] button[slot="decrement"]`)
const inc = (t, id) =>
  t.page.locator(`[data-testid="${id}"] button[slot="increment"]`)
const note = (t, id) => t.$(`[data-testid="${id}"] .kui-qty-note`).textContent()
const log = (t, id) => t.$(`@${id}-log`).textContent()
const off = (b) =>
  b.evaluate((x) => x.disabled || x.getAttribute("aria-disabled") === "true")
const put = async (t, id, v, key = "Tab") => {
  const el = control(t, id)
  await el.focus()
  await el.evaluate((x) => x.select())
  if (v) await t.page.keyboard.type(v)
  else await t.page.keyboard.press("Backspace")
  await t.page.keyboard.press(key)
  await t.wait(60)
}

export default {
  slug: "quantity-field",
  tests: {
    "UC-16-01 −/+ — 한 단위 · onChange · 글 없음 · 크기 그대로 · 폭 128 · 160 · 192":
      async (t) => {
        for (const [d, w, h] of [
          ["compact", 128, 32],
          ["regular", 160, 40],
          ["roomy", 192, 48],
        ]) {
          await t.open({ density: d })
          const box = '[data-testid="ten"] .kui-box'
          const a = await t.rect(box)
          t.eq([a.w, a.h], [w, h], `${d} 칸`)
          const b = await inc(t, "ten").boundingBox()
          t.eq([b.width, b.height], [h, h - 2], `${d} 단추`)
          await inc(t, "ten").hover()
          await t.page.mouse.down()
          await t.wait(100)
          const p = await inc(t, "ten").boundingBox()
          t.eq([p.width, p.height], [b.width, b.height], `${d} 누름 크기`)
          t.eq(
            await inc(t, "ten").evaluate((x) => getComputedStyle(x).transform),
            "none",
            `${d} 줄어들지 않음`
          )
          await t.page.mouse.up()
          await inc(t, "ten").click()
          await dec(t, "ten").click()
          t.eq(await log(t, "ten"), "15|20|15", `${d} 알림`)
          t.eq(await note(t, "ten"), "", `${d} 글 없음`)
          t.eq(await t.rect(box), a, `${d} 칸 그대로`)
        }
      },
    "UC-16-02 최소면 −꺼짐 · 값이 없으면 −꺼짐, +는 최소 · 자리글 「수량」":
      async (t) => {
        await t.open()
        t.ok(await off(dec(t, "ten")), "최소")
        t.ok(await off(dec(t, "none")), "값 없음")
        t.eq(
          await control(t, "none").getAttribute("placeholder"),
          "수량",
          "자리글"
        )
        await inc(t, "none").click()
        t.eq(await log(t, "none"), "10", "+는 최소")
        t.eq(await control(t, "none").inputValue(), "10", "값")
      },
    "UC-16-03 12 → 10 · 13 → 15 · 3 → 5 · 15 그대로, 맞춤 글 한 줄, 폼 제출 0회":
      async (t) => {
        await t.open()
        for (const [v, key, out, text] of [
          ["12", "Tab", "10", "주문 단위 5묶음에 맞춰 10묶음으로 변경했습니다"],
          ["13", "Tab", "15", "주문 단위 5묶음에 맞춰 15묶음으로 변경했습니다"],
          [
            "3",
            "Enter",
            "5",
            "최소 주문 수량 5묶음에 맞춰 5묶음으로 변경했습니다",
          ],
          ["15", "Tab", "15", ""],
        ]) {
          await put(t, "five", v, key)
          t.eq(await control(t, "five").inputValue(), out, `${v} 값`)
          t.eq(await note(t, "five"), text, `${v} 글`)
          t.eq(
            await t
              .$("@five")
              .evaluate((x) =>
                x.querySelector("[aria-live]").getAttribute("aria-live")
              ),
            "polite",
            "live"
          )
        }
        t.eq(await t.$("@sent").textContent(), "0", "제출")
      },
    "단위의 기준은 최소값(대런) — 최소 1 · 단위 5는 1, 6, 11": async (t) => {
      await t.open()
      await inc(t, "offset").click()
      await inc(t, "offset").click()
      await put(t, "offset", "8")
      t.eq(await log(t, "offset"), "6|11|6", "6 · 11 · 8은 6")
      await put(t, "offset", "9")
      t.eq(await control(t, "offset").inputValue(), "11", "9는 11")
    },
    "확정해도 값이 그대로면(12 → 10) 되돌아간 까닭을 알림": async (t) => {
      await t.open()
      await put(t, "ten", "12")
      t.eq(await control(t, "ten").inputValue(), "10", "값")
      t.eq(
        await note(t, "ten"),
        "주문 단위 5묶음에 맞춰 10묶음으로 변경했습니다",
        "글"
      )
      t.eq(await log(t, "ten"), "", "알림 없음")
      await inc(t, "ten").click()
      t.eq(await note(t, "ten"), "", "−/+로 바꾸면 글이 사라짐")
    },
    "친 글이 있는 채 −/+ · 화살표 — 알리지 않음": async (t) => {
      await t.open()
      const el = control(t, "ten")
      await el.focus()
      await el.evaluate((x) => x.select())
      await t.page.keyboard.type("12")
      await t.page.keyboard.press("ArrowUp")
      await t.wait(60)
      t.eq(await el.inputValue(), "15", "위")
      await el.evaluate((x) => x.select())
      await t.page.keyboard.type("22")
      await inc(t, "ten").click()
      await t.wait(60)
      t.eq(await el.inputValue(), "25", "+")
      t.eq(await note(t, "ten"), "", "글 없음")
    },
    "UC-16-04 단위에 어긋난 저장된 값 — 그대로 보이고 바꾸는 순간 단위에":
      async (t) => {
        await t.open()
        const el = control(t, "odd")
        t.eq(await el.inputValue(), "12", "그대로")
        await el.focus()
        await t.page.keyboard.press("Tab")
        t.eq(await el.inputValue(), "12", "초점만")
        t.eq(await log(t, "odd"), "", "알림 없음")
        await inc(t, "odd").click()
        t.eq([await el.inputValue(), await note(t, "odd")], ["15", ""], "+")
        await t.open()
        await dec(t, "odd").click()
        t.eq(await control(t, "odd").inputValue(), "10", "−")
        await t.open()
        await put(t, "odd", "18")
        t.eq(await control(t, "odd").inputValue(), "20", "18은 20")
        t.eq(
          await note(t, "odd"),
          "주문 단위 5묶음에 맞춰 20묶음으로 변경했습니다",
          "글"
        )
        t.eq(await control(t, "low").inputValue(), "3", "최소보다 작은 값")
        t.ok(await off(dec(t, "low")), "−꺼짐")
        await inc(t, "low").click()
        t.eq(await control(t, "low").inputValue(), "5", "+는 최소")
      },
    "UC-16-05 · 05 20-11 비우고 떠남 — 앞 값을 되살리고 onEmpty 글 · NaN과 0은 알리지 않음":
      async (t) => {
        await t.open()
        await put(t, "empty", "")
        t.eq(await control(t, "empty").inputValue(), "10", "되살림")
        t.ok((await note(t, "empty")).startsWith("담은 수량은 그대로"), "글")
        t.eq(await log(t, "empty"), "", "알림 없음")
        await control(t, "empty-none").focus()
        await t.page.keyboard.type("7")
        await t.page.keyboard.press("Backspace")
        await t.page.keyboard.press("Tab")
        await t.wait(60)
        t.eq(await t.$("@empties").textContent(), "true|false", "had")
        t.eq(await note(t, "empty-none"), "", "null이면 글 없음")
      },
    "UC-16-06 0 · 음수 · 붙여 넣은 글 · 최대 · 다섯 자리와 여섯 자리가 잘리지 않음":
      async (t) => {
        await t.open()
        await put(t, "five", "0")
        t.eq(await control(t, "five").inputValue(), "5", "0")
        t.eq(
          await note(t, "five"),
          "최소 주문 수량 5묶음에 맞춰 5묶음으로 변경했습니다",
          "0의 글"
        )
        const paste = async (id, text) => {
          const el = control(t, id)
          await el.focus()
          await el.evaluate((x, v) => {
            x.select()
            const d = new DataTransfer()
            d.setData("text/plain", v)
            const e = new ClipboardEvent("paste", {
              clipboardData: d,
              bubbles: true,
              cancelable: true,
            })
            // 파이어폭스 · 웹킷은 만든 사건의 글이 비어 있을 수 있다
            if (e.clipboardData?.getData("text/plain") !== v)
              Object.defineProperty(e, "clipboardData", { value: d })
            x.dispatchEvent(e)
          }, text)
          await t.wait(60)
        }
        await put(t, "five", "10")
        await paste("five", "-5")
        t.eq(await control(t, "five").inputValue(), "5", "음수")
        await paste("five", "열다섯")
        t.eq(await note(t, "five"), "수량을 숫자로 입력해 주십시오", "글자")
        t.eq(
          await control(t, "five").inputValue(),
          "5",
          "글자는 값을 바꾸지 않음"
        )
        await put(t, "range", "99")
        t.eq(await control(t, "range").inputValue(), "20", "최대 23 · 단위 5")
        t.eq(
          await note(t, "range"),
          "최대 주문 수량 23묶음에 맞춰 20묶음으로 변경했습니다",
          "최대의 글"
        )
        t.ok(await off(inc(t, "range")), "최대면 +꺼짐")
        for (const d of DENSITIES) {
          await t.open({ density: d })
          for (const [n, text] of [
            [10000, "10,000"],
            [100000, "100,000"],
          ]) {
            const el = control(t, `d-${n}`)
            t.eq(await el.inputValue(), text, `${d} ${n} 글`)
            t.ok(
              await el.evaluate((x) => x.scrollWidth <= x.clientWidth),
              `${d} ${n} 잘림`
            )
            t.eq(
              await el.evaluate((x) => [
                getComputedStyle(x).textAlign,
                getComputedStyle(x).fontVariantNumeric.includes("tabular-nums"),
                getComputedStyle(x).paddingLeft,
              ]),
              ["center", true, "2px"],
              `${d} ${n} 가운데`
            )
          }
        }
      },
    "UC-16-07 글쇠 — 위 · 아래 · PageUp/Down · Home/End · Enter(읽기 전용에서도 제출 0)":
      async (t) => {
        await t.open()
        const el = control(t, "range")
        await el.focus()
        const press = async (k) => {
          await t.page.keyboard.press(k)
          await t.wait(40)
          return el.inputValue()
        }
        t.eq(await press("ArrowUp"), "15", "위")
        t.eq(await press("ArrowDown"), "10", "아래")
        t.eq(await press("PageUp"), "15", "PageUp")
        t.eq(await press("PageDown"), "10", "PageDown")
        t.eq(await press("End"), "20", "End")
        t.eq(await press("Home"), "5", "Home")
        await press("Enter")
        t.eq(await t.$("@sent").textContent(), "0", "Enter 제출 0")
        // 읽기 전용(저장 중)에도 Enter가 폼을 내지 않는다
        t.ok(
          await control(t, "s-readonly").evaluate((x) => {
            const e = new KeyboardEvent("keydown", {
              key: "Enter",
              bubbles: true,
              cancelable: true,
            })
            x.dispatchEvent(e)
            return e.defaultPrevented
          }),
          "막음"
        )
        await control(t, "s-readonly").focus()
        await t.page.keyboard.press("ArrowUp")
        t.eq(await control(t, "s-readonly").inputValue(), "5", "읽기 전용 값")
      },
    "UC-16-08 이름 — 칸 · −/+ · 최소의 까닭 · 감춘 이름표 · label만 준 꼴":
      async (t) => {
        await t.open()
        t.ok(
          await t.page
            .getByRole("textbox", {
              name: "『제주 감귤』 수량(묶음)",
              exact: true,
            })
            .count(),
          "칸"
        )
        t.eq(
          [
            await dec(t, "ten").getAttribute("aria-label"),
            await inc(t, "ten").getAttribute("aria-label"),
            await dec(t, "ten").getAttribute("aria-labelledby"),
          ],
          [
            "『제주 감귤』 수량 줄이기 — 최소 주문 수량 10묶음이라 더 줄일 수 없습니다",
            "『제주 감귤』 수량 늘리기",
            null,
          ],
          "단추"
        )
        await inc(t, "ten").click()
        t.eq(
          await dec(t, "ten").getAttribute("aria-label"),
          "『제주 감귤』 수량 줄이기",
          "최소가 아니면"
        )
        t.eq(
          await inc(t, "plain").getAttribute("aria-label"),
          "수량 늘리기",
          "label만"
        )
        t.ok(
          await t.$('[data-testid="plain"] label').isVisible(),
          "보이는 이름표"
        )
        const lb = await t.rect('[data-testid="ten"] label')
        t.ok(lb.w <= 1 && lb.h <= 1, "감춘 이름표는 자리를 차지하지 않음")
        t.eq(
          await t.$('[data-testid="ten"] .kui-qty-hint').textContent(),
          "최소 10묶음 · 5묶음 단위",
          "안내"
        )
      },
    "UC-16-09 터치 — 화면 아래에 걸친 +를 눌러도 스크롤 0 · 값 한 단위":
      Object.assign(
        async (t) => {
          await t.open()
          // 아래 가장자리에 걸치게(스크롤 여백 안) 둔다
          await t.page.evaluate(() => {
            document.documentElement.style.scrollPaddingBottom = "200px"
            const r = document
              .querySelector('[data-testid="edge"]')
              .getBoundingClientRect()
            window.scrollTo(0, scrollY + r.bottom - innerHeight + 4)
          })
          const { y } = await t.scrolledTo(null)
          const b = await inc(t, "edge").boundingBox()
          await t.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
          await t.wait(300)
          t.eq(await t.page.evaluate(() => scrollY), y, "스크롤 0")
          t.eq(await log(t, "edge"), "6", "한 단위")
          t.ok(b.width >= 24 && b.height >= 24, "24")
        },
        { context: { hasTouch: true, viewport: { width: 390, height: 700 } } }
      ),
    "UC-16-10 저장 중 + 다섯 번 — 되돌아가지 않음 · 모양 그대로 · 거절 글":
      async (t) => {
        // 견본의 저장 흉내 0.5초(setTimeout) — 쥔 시계로. 다섯 번 누름이 저장 안에 드는지를 실제 시간에 맡기면 부하에서 누름이 벌어져 저장 밖으로 나간다
        await t.openHeld({ theme: "web" })
        const el = control(t, "save")
        const bg = await t.css(
          '[data-testid="save"] .kui-box',
          "background-color"
        )
        // 저장 중은 잠깐이라 누르기 전에 지켜본다(기계가 바쁘면 다 누른 뒤엔 이미 끝나 있다)
        await el.evaluate((x) => {
          new MutationObserver(() => {
            if (x.readOnly) window.__pending ??= [x.readOnly, x.disabled]
          }).observe(x, { attributes: true })
        })
        // 앱 시간 0.04초 사이로 다섯 번(0.2초 — 저장 0.5초 안)
        for (let i = 0; i < 5; i++) {
          await inc(t, "save").click({ force: true })
          await t.tick(40)
        }
        await t.page.waitForFunction(() => window.__pending, null, {
          timeout: WAIT_MS,
        })
        t.eq(
          await t.page.evaluate(() => window.__pending),
          [true, false],
          "읽기 전용"
        )
        t.eq(
          await t.css('[data-testid="save"] .kui-box', "background-color"),
          bg,
          "모양"
        )
        await t.tick(800)
        await t.page
          .waitForFunction(
            () =>
              document.querySelector('[data-testid="saved"]')?.textContent ===
              "6",
            null,
            { timeout: WAIT_MS }
          )
          .catch(() => {})
        t.eq(await t.$("@saved").textContent(), "6", "저장된 값")
        t.eq(await el.inputValue(), "6", "칸")
        await el.focus()
        await el.evaluate((x) => x.select())
        await t.page.keyboard.type("9")
        await t.page.keyboard.press("Tab")
        await t.tick(800)
        await t.page
          .locator('[data-testid="save"] .kui-field-note', {
            hasText: "재고보다 많습니다.",
          })
          .waitFor({ timeout: WAIT_MS })
          .catch(() => {})
        t.eq(await el.inputValue(), "6", "거절되면 앞 값")
        t.eq(
          await t.$('[data-testid="save"] .kui-field-note').textContent(),
          "재고보다 많습니다.",
          "거절 글"
        )
        t.eq(await el.getAttribute("aria-invalid"), "true", "invalid")
        t.eq(
          await t.css('[data-testid="save"] .kui-box', "border-top-color"),
          await t.token("@save", "danger"),
          "테두리"
        )
      },
    "UC-16-11 재고 없음 · 꽉 참 · 긴 이름 — 360 · 320 넘침 0": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w} 넘침`)
        t.eq((await t.rect("@full")).w, 240, `${w} 꽉 참`)
      }
      t.ok(await control(t, "s-out").isDisabled(), "입력")
      t.ok((await off(dec(t, "s-out"))) && (await off(inc(t, "s-out"))), "−/+")
      t.eq(
        await control(t, "s-out").getAttribute("placeholder"),
        "재고 없음",
        "글"
      )
      t.eq(await t.css("@s-out", "opacity"), "0.5", "흐림")
      t.eq(
        await t.css('[data-testid="s-out"] .kui-box', "opacity"),
        "1",
        "두 번 흐리지 않음"
      )
    },
    "상태 — 네 테마 × 세 밀도의 바탕 · 선(오류 + 읽기 전용 포함)": async (
      t
    ) => {
      for (const th of THEMES)
        for (const density of DENSITIES) {
          await t.open({ ...th, density })
          for (const [n, bg, line] of [
            ["plain", "surface", "field-border"],
            ["invalid", "surface", "danger"],
            ["readonly", "surface-secondary", "border"],
            ["pending", "surface", "field-border"],
            ["disabled", "surface", "field-border"],
            ["invalid-readonly", "surface-secondary", "danger"],
            ["disabled-invalid", "surface", "danger"],
          ])
            t.eq(
              [
                await t.css(
                  `[data-testid="s-${n}"] .kui-box`,
                  "background-color"
                ),
                await t.css(
                  `[data-testid="s-${n}"] .kui-box`,
                  "border-top-color"
                ),
              ],
              [await t.token(`@s-${n}`, bg), await t.token(`@s-${n}`, line)],
              `${th.theme}-${th.mode} ${density} ${n}`
            )
        }
      await t.$('[data-testid="s-plain"] .kui-box').hover()
      t.eq(
        await t.css('[data-testid="s-plain"] .kui-box', "border-top-color"),
        await t.token("@s-plain", "muted"),
        "올림"
      )
      await control(t, "s-plain").click()
      t.eq(
        [
          await t.css('[data-testid="s-plain"] .kui-box', "outline-width"),
          await t.css('[data-testid="s-plain"] .kui-box', "outline-offset"),
        ],
        ["2px", "-1px"],
        "고리"
      )
    },
    "UC-16-12 영어 브라우저에서도 ko-KR 쉼표 · 폼 값은 쉼표 없음 · 조절 안 됨":
      Object.assign(
        async (t) => {
          await t.open()
          t.eq(await control(t, "d-1000").inputValue(), "1,000", "쉼표")
          await put(t, "ten", "1000")
          t.eq(
            await t.$("@form").evaluate((f) => new FormData(f).get("qty")),
            "1000",
            "폼 값"
          )
          await inc(t, "uncontrolled").click()
          t.eq(await control(t, "uncontrolled").inputValue(), "4", "조절 안 됨")
        },
        { context: { locale: "en-US" } }
      ),
    "강제 색 — 꺼진 −가 다른 단추와 갈림": Object.assign(
      async (t) => {
        if (t.engine === "webkit") return
        await t.open()
        const o = (b) =>
          b
            .locator("svg")
            .evaluate(
              (x) => getComputedStyle(x).opacity + getComputedStyle(x).color
            )
        t.ok((await o(dec(t, "ten"))) !== (await o(inc(t, "ten"))), "갈림")
      },
      { context: { forcedColors: "active" } }
    ),
    "붙기 전에 친 글 — 초점이 있으면 떠날 때 확정 · 떠났으면 붙은 직후 확정(05 20-5)":
      async (t) => {
        await beforeHydration(t, "quantity-field", async () => {
          await control(t, "early").focus()
          await t.page.keyboard.type("12")
        })
        t.eq(await control(t, "early").inputValue(), "12", "글이 남음")
        await t.page.keyboard.press("Tab")
        await t.wait(100)
        t.eq(await t.$("@early-out").textContent(), "10|1", "떠날 때 확정")
        t.eq(
          await note(t, "early"),
          "주문 단위 5묶음에 맞춰 10묶음으로 변경했습니다",
          "글"
        )
        await t.page.unrouteAll({ behavior: "ignoreErrors" })
        await beforeHydration(t, "quantity-field", async () => {
          await control(t, "early").focus()
          await t.page.keyboard.type("15")
          await t.page.evaluate(() => document.activeElement.blur())
        })
        await t.wait(200)
        t.eq(await t.$("@early-out").textContent(), "15|1", "붙은 직후 확정")
      },
  },
}
