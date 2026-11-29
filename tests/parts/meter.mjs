// 73 Meter — 명세 50의 시험 줄 · UC-73
import { axe } from "../axe.mjs"
import { K } from "../lib.mjs"

const meter = (t, id) =>
  t.$(`@${id}`).evaluate((el) => ({
    role: el.getAttribute("role"),
    now: el.getAttribute("aria-valuenow"),
    min: el.getAttribute("aria-valuemin"),
    max: el.getAttribute("aria-valuemax"),
    text: el.getAttribute("aria-valuetext"),
    name: document.getElementById(el.getAttribute("aria-labelledby"))
      ?.textContent,
  }))
/** 채움 폭의 몫(%) */
const share = (t, id) =>
  t.$(`@${id}`).evaluate((el) => {
    const a = el.querySelector(".kui-progress-fill").getBoundingClientRect()
    const b = el.querySelector(".kui-progress-track").getBoundingClientRect()
    return (a.width / b.width) * 100
  })

export default [
  {
    slug: "meter",
    tests: {
      "정원 7 / 30 — 이름 왼쪽 · 값 오른쪽 · 막대 8 · 모서리 4 · 채움 23%":
        async (t) => {
          for (const [density, k, b] of [
            ["compact", `${K.compact}px`, "14px"],
            ["regular", `${K.regular}px`, "16px"],
            ["roomy", `${K.roomy}px`, "16px"],
          ]) {
            await t.open({ theme: "web", density })
            const root = await t.rect("@seats")
            const track = await t.rect(
              '[data-testid="seats"] .kui-progress-track'
            )
            const label = await t.rect(
              '[data-testid="seats"] .kui-progress-label'
            )
            const value = await t.rect(
              '[data-testid="seats"] .kui-progress-value'
            )
            t.eq(track.h, 8, "막대 8")
            t.eq(
              await t.css(
                '[data-testid="seats"] .kui-progress-track',
                "border-radius"
              ),
              "4px",
              "모서리"
            )
            t.near(label.x, root.x, 0.6, "이름 왼쪽")
            t.near(value.right, root.right, 0.6, "값 오른쪽")
            t.eq(await t.css("@seats", "row-gap"), k, `${density} 사이`)
            t.eq(
              await t.css(
                '[data-testid="seats"] .kui-progress-label',
                "font-size"
              ),
              b,
              "글 --b"
            )
            t.near(await share(t, "seats"), 23.3, 0.5, "23%")
            t.eq(
              await t.css(
                '[data-testid="seats"] .kui-progress-fill',
                "background-color"
              ),
              await t.token("@seats", "action"),
              "채움"
            )
            t.eq(
              await t.css(
                '[data-testid="seats"] .kui-progress-track',
                "background-color"
              ),
              await t.token("@seats", "default"),
              "바탕"
            )
          }
        },
      "읽기 — role=meter 하나 · 값 속성 · 값 글이 이름과 함께": async (t) => {
        await t.open()
        t.eq(
          await meter(t, "seats"),
          {
            role: "meter",
            now: "7",
            min: "0",
            max: "30",
            text: "7 / 30명",
            name: "정원",
          },
          "속성"
        )
        t.ok(/meter "정원"/.test(await t.aria("@seats")), "이름")
      },
      "0 · 1 · 99 · 100 — 채움과 기본 퍼센트": async (t) => {
        await t.open()
        for (const v of [0, 1, 99, 100]) {
          t.near(await share(t, `v-${v}`), v, 0.5, `${v} 채움`)
          const m = await meter(t, `v-${v}`)
          t.eq([m.now, m.text], [String(v), `${v}%`], `${v}`)
          t.eq(
            await t
              .$(`[data-testid="v-${v}"] .kui-progress-value`)
              .textContent(),
            `${v}%`,
            `${v} 글`
          )
        }
      },
      "넘침 · 음수 — 값은 자르고 준 글은 그대로 · 막대가 틀을 넘지 않음":
        async (t) => {
          await t.open()
          const over = await meter(t, "over")
          t.eq([over.now, over.text], ["100", "120 / 100 — 한도 넘음"], "넘침")
          t.near(await share(t, "over"), 100, 0.1, "틀 안")
          const minus = await meter(t, "minus")
          t.eq([minus.now, minus.text], ["0", "0%"], "음수")
          const c = await meter(t, "clamped")
          t.eq([c.now, c.text], ["100", "100%"], "기본 글은 자른 값")
        },
      "가까움 · 넘음 — 채움 색과 글": async (t) => {
        await t.open({ theme: "web" })
        for (const k of ["warning", "danger"]) {
          t.eq(
            await t.css(
              `[data-testid="${k}"] .kui-progress-fill`,
              "background-color"
            ),
            await t.token(`@${k}`, k),
            k
          )
          t.ok(/—/.test((await meter(t, k)).text), `${k} 글`)
        }
      },
      "값이 바뀌어도 움직임 없음 · 저절로 읽지 않음": async (t) => {
        await t.open()
        t.eq(
          await t.css(
            '[data-testid="seats"] .kui-progress-fill',
            "transition-property"
          ),
          "none",
          "움직임 없음"
        )
        await t.$("@add").click()
        t.near(await share(t, "seats"), 26.67, 0.5, "바로 바뀜")
        t.eq((await meter(t, "seats")).now, "8", "값")
        t.eq(
          await t.page
            .locator(
              '[data-demo] :is([role="status"],[role="alert"],[aria-live])'
            )
            .count(),
          0,
          "읽는 자리 없음"
        )
      },
      "이름 감춤 — 안 보이되 읽힘": async (t) => {
        await t.open()
        t.eq((await meter(t, "hidden")).name, "이번 달 한도", "이름")
        t.ok(
          (await t.rect('[data-testid="hidden"] .kui-sr-only')).w <= 1,
          "안 보임"
        )
        t.ok(/meter "이번 달 한도"/.test(await t.aria("@hidden")), "읽힘")
      },
      "초점이 가지 않음": async (t) => {
        await t.open()
        t.eq(
          await t.page
            .locator('[data-slot="meter"], [data-slot="meter"] *')
            .evaluateAll((a) => a.filter((x) => x.tabIndex >= 0).length),
          0,
          "Tab"
        )
      },
      "긴 글 — 320 · 360에서 넘침 0 · 이름과 값이 겹치지 않음": async (t) => {
        for (const w of [320, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          for (const k of ["long-ko", "long-en"]) {
            const l = await t.rect(`[data-testid="${k}"] .kui-progress-label`)
            const v = await t.rect(`[data-testid="${k}"] .kui-progress-value`)
            t.ok(l.right <= v.x + 0.5, `${w} ${k} ${l.right} ${v.x}`)
          }
        }
      },
      "axe — 네 테마(aria-allowed-attr 0)": async (t) => {
        if (t.engine !== "chromium") return
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open({ theme, mode })
            t.eq(await axe(t.page), "", `${theme} ${mode}`)
          }
      },
      "강제 색 — 채움과 테두리가 보임 · 크기 그대로": Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open()
          const s = '[data-testid="warning"]'
          t.eq(
            await t.css(`${s} .kui-progress-track`, "border-top-width"),
            "1px",
            "테두리"
          )
          t.ok(
            (await t.css(`${s} .kui-progress-fill`, "background-color")) !==
              (await t.css(`${s} .kui-progress-track`, "background-color")),
            "채움"
          )
          t.eq((await t.rect(`${s} .kui-progress-track`)).h, 8, "크기")
        },
        { context: { forcedColors: "active" } }
      ),
    },
  },
]
