// 73 Meter — 명세 50의 테스트 케이스 · UC-73
import { axe } from "../axe.mjs"
import { K, holdTransition } from "../lib.mjs"

// 역할 · 값은 바(Track)에 — 라벨이 역할 밖 글로 읽히게(결정 174 C7). 루트에는 역할이 없다
const meter = (t, id) =>
  t.$(`@${id}`).evaluate((root) => {
    const el = root.querySelector('[role="meter"]')
    return {
      role: el?.getAttribute("role") ?? null,
      now: el?.getAttribute("aria-valuenow") ?? null,
      min: el?.getAttribute("aria-valuemin") ?? null,
      max: el?.getAttribute("aria-valuemax") ?? null,
      text: el?.getAttribute("aria-valuetext") ?? null,
      name: el?.getAttribute("aria-label") ?? null,
    }
  })
/** 지금 채움 너비의 몫(%) — 차오르는 중에도 그 자리에서 읽는다 */
const shareNow = (t, id) =>
  t.$(`@${id}`).evaluate((el) => {
    const a = el.querySelector(".kui-progress-fill").getBoundingClientRect()
    const b = el.querySelector(".kui-progress-track").getBoundingClientRect()
    return (a.width / b.width) * 100
  })
/** 채움 너비의 몫(%) — 차오름(0.3초 · W2 D2 73)이 끝나 멈춘 뒤 */
const share = async (t, id) => {
  await t.still(`[data-testid="${id}"] .kui-progress-fill`)
  return shareNow(t, id)
}
/** 지연 주입 — 차오름(처음 · 바뀜)을 60초로 늘리거나 끈다. 문서가 그려지기 전에 넣어 처음 그림부터 받는다 */
const slowFill = (t, css) =>
  t.page.addInitScript((rule) => {
    document.addEventListener("DOMContentLoaded", () => {
      const st = document.createElement("style")
      st.textContent = `.kui-meter .kui-progress-fill{${rule}}`
      document.head.append(st)
    })
  }, css)

export default [
  {
    slug: "meter",
    tests: {
      "정원 7 / 30 — 이름 왼쪽 · 값 오른쪽 · 바 8 · radius 4 · 채움 23%":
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
            t.eq(track.h, 8, "바 8")
            t.eq(
              await t.css(
                '[data-testid="seats"] .kui-progress-track',
                "border-radius"
              ),
              "4px",
              "radius"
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
              await t.token("@seats", "accent"),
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
      "읽기 — role=meter 하나 · 값 속성 · 값 텍스트가 이름과 함께": async (
        t
      ) => {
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
        // 라벨 · 값 텍스트는 역할 밖 — 루트에 역할이 없고 라벨은 바 앞 글(결정 174 C7)
        t.eq(await t.$("@seats").getAttribute("role"), null, "루트 역할 없음")
        t.eq(
          await t
            .$("@seats")
            .evaluate(
              (el) => !!el.querySelector('[role="meter"] .kui-progress-label')
            ),
          false,
          "라벨은 역할 밖"
        )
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
      "넘침 · 음수 — 값은 자르고 준 글은 그대로 · 바가 템플릿을 넘지 않음":
        async (t) => {
          await t.open()
          const over = await meter(t, "over")
          t.eq([over.now, over.text], ["100", "120 / 100 — 한도 넘음"], "넘침")
          t.near(await share(t, "over"), 100, 0.1, "템플릿 안")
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
      "값이 바뀌면 · 처음 그려질 때 0.3초 차오름(HeroUI 300ms · ease-out) · 저절로 읽지 않음(W2 D2 73)":
        async (t) => {
          await t.open()
          const F = '[data-testid="seats"] .kui-progress-fill'
          t.eq(
            [
              await t.css(F, "transition-property"),
              await t.css(F, "transition-duration"),
              await t.css(F, "transition-timing-function"),
              await t.css(F, "animation-name"),
              await t.css(F, "animation-duration"),
            ],
            [
              "width",
              "0.3s",
              "cubic-bezier(0, 0, 0.2, 1)",
              "kui-meter-fill",
              "0.3s",
            ],
            "차오름"
          )
          await t.$("@add").click()
          t.near(await share(t, "seats"), 26.67, 0.5, "바뀐 값까지")
          t.eq((await meter(t, "seats")).now, "8", "값")
          t.eq(
            await t.page
              // 표 셀 안 섹션의 표(rooms)가 가진 건수 읽기 영역은 표의 것 — 미터가 만든 것만 센다
              .locator(
                '[data-demo] :is([role="status"],[role="alert"],[aria-live]):not([data-testid="rooms"] *)'
              )
              .count(),
            0,
            "라이브 리전 없음"
          )
        },
      "지연 주입 — 처음 그림은 0에서 차오르는 중(W2 D2 73)": async (t) => {
        // 처음 그림: 차오름을 60초로 — 다 그린 뒤에도 아직 차오르는 중(옛 패턴은 바로 23%)
        await slowFill(t, "animation-duration:60s !important")
        await t.open()
        await t.frames(5)
        const first = await shareNow(t, "seats")
        t.ok(first < 20, `처음 그림이 0에서 차오르는 중(${first})`)
      },
      "지연 주입 — 값이 바뀌면 옛 값에서 새 값으로 차오르는 중(W2 D2 73)":
        async (t) => {
          await slowFill(
            t,
            "animation:none !important;transition-duration:60s !important"
          )
          await t.open()
          t.near(await shareNow(t, "seats"), 23.33, 0.5, "처음은 바로")
          // 모션 붙잡기 — 전환을 길이의 2% 지점에 멈춰 읽는다. 몇 프레임 뒤 읽으면 클릭부터의 실제 시간만큼 더 차서(빠른 시작 곡선 — 부하 1.4초쯤이면 한도 0.3을 넘음)
          // 시각에 매인다(79 stepper와 같은 패턴 · 2026-12-04 훑기 — tests/lib.mjs holdTransition)
          const [add] = await holdTransition(t.page, {
            target: '[data-testid="seats"] .kui-progress-fill',
            prop: "width",
            steps: [{ press: '[data-testid="add"]', at: 0.02 }],
          })
          t.eq(add.n, 1, "전환 하나")
          const mid = await shareNow(t, "seats")
          t.ok(mid >= 23.33 && mid < 26.67 - 0.3, `옛 값과 새 값 사이(${mid})`)
        },
      "동작 줄이기 — 차오름 없이 바로(W2 D2 73)": Object.assign(
        async (t) => {
          await t.open()
          const F = '[data-testid="seats"] .kui-progress-fill'
          t.eq(await t.css(F, "animation-name"), "none", "처음 그림 없음")
          t.eq(await t.css(F, "transition-property"), "none", "바뀜 없음")
          t.near(await shareNow(t, "seats"), 23.33, 0.5, "처음 바로")
          await t.$("@add").click()
          await t.frames(2)
          t.near(await shareNow(t, "seats"), 26.67, 0.5, "바뀜 바로")
        },
        { context: { reducedMotion: "reduce" } }
      ),
      "이름 감춤 — 안 보이되 읽힘": async (t) => {
        await t.open()
        t.eq((await meter(t, "hidden")).name, "이번 달 한도", "이름")
        t.ok(
          (await t.rect('[data-testid="hidden"] .kui-sr-only')).w <= 1,
          "안 보임"
        )
        t.ok(/meter "이번 달 한도"/.test(await t.aria("@hidden")), "읽힘")
      },
      "포커스가 가지 않음": async (t) => {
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
      "작은 바 · 한 줄(size sm · layout inline) — 바 4 · 이름 왼쪽 · 바 · 값 오른쪽 · 세로 가운데 · 읽기 그대로 · sm 쌓음은 값 아래 바 4":
        async (t) => {
          for (const density of ["compact", "regular", "roomy"]) {
            await t.open({ theme: "web", density })
            const at = (id, part) =>
              t.rect(
                `[data-testid="${id}"]${part ? ` .kui-progress-${part}` : ""}`
              )
            const mid = (r) => r.y + r.h / 2
            const root = await at("inline")
            const label = await at("inline", "label")
            const track = await at("inline", "track")
            const value = await at("inline", "value")
            t.eq(track.h, 4, `${density} 바 4`)
            t.near(label.x, root.x, 0.6, `${density} 이름 왼쪽`)
            t.ok(label.right <= track.x, `${density} 이름 · 바 차례`)
            t.ok(track.right <= value.x, `${density} 바 · 값 차례`)
            t.near(value.right, root.right, 0.6, `${density} 값 오른쪽`)
            t.near(
              mid(track),
              mid(value),
              0.6,
              `${density} 바 · 값 세로 가운데`
            )
            t.near(
              mid(label),
              mid(value),
              0.6,
              `${density} 이름 · 값 세로 가운데`
            )
            t.near(root.h, value.h, 0.6, `${density} 한 줄 높이 = 값 줄`)
            const hidden = await at("inline-hidden")
            const hiddenTrack = await at("inline-hidden", "track")
            t.near(
              hiddenTrack.x,
              hidden.x,
              0.6,
              `${density} 이름 숨김 — 바가 왼쪽 끝부터`
            )
            const sm = await at("sm", "track")
            const smValue = await at("sm", "value")
            t.eq(sm.h, 4, `${density} sm 쌓음 바 4`)
            t.ok(smValue.bottom <= sm.y, `${density} sm 쌓음 값 아래 바`)
          }
          t.eq(
            await meter(t, "inline"),
            {
              role: "meter",
              now: "68",
              min: "0",
              max: "100",
              text: "68%",
              name: "저장 공간",
            },
            "한 줄 읽기 그대로"
          )
          t.ok(
            /meter "저장 공간"/.test(await t.aria("@inline-hidden")),
            "이름 숨김 읽힘"
          )
        },
      "표 셀 안(size sm · layout inline) — 행 높이는 기본 행 높이 그대로 · 바 위아래 여백 > 0 · 값 텍스트가 바 오른쪽 · 값 텍스트는 셀 텍스트 크기":
        async (t) => {
          for (const density of ["compact", "regular", "roomy"]) {
            await t.open({ theme: "web", density })
            const rows = await t.$("@rooms").evaluate((table) => {
              const box = (e) => e.getBoundingClientRect()
              const rowH = parseFloat(
                getComputedStyle(table).getPropertyValue("--kui-row-h")
              )
              const grid = table.querySelector(".kui-table-wide")
              return [...grid.querySelectorAll("[data-row-id]")].map((tr) => {
                const r = box(tr)
                const tk = box(tr.querySelector(".kui-progress-track"))
                const v = box(tr.querySelector(".kui-progress-value"))
                return {
                  rowH,
                  h: r.height,
                  above: tk.top - r.top,
                  below: r.bottom - tk.bottom,
                  valueAfter: v.left - tk.right,
                  valueFs: getComputedStyle(
                    tr.querySelector(".kui-progress-value")
                  ).fontSize,
                  cellFs: getComputedStyle(tr.querySelector("td")).fontSize,
                  name: tr
                    .querySelector('[role="meter"]')
                    .getAttribute("aria-label"),
                }
              })
            })
            t.eq(rows.length, 3, `${density} 행 셋`)
            for (const r of rows) {
              t.near(
                r.h,
                r.rowH,
                0.6,
                `${density} ${r.name} 행 높이 ${r.h} = ${r.rowH}`
              )
              t.ok(r.above > 0, `${density} ${r.name} 바 위 여백 ${r.above}`)
              t.ok(r.below > 0, `${density} ${r.name} 바 아래 여백 ${r.below}`)
              t.ok(
                r.valueAfter >= 0,
                `${density} ${r.name} 값 텍스트가 바 오른쪽 ${r.valueAfter}`
              )
              t.eq(
                r.valueFs,
                r.cellFs,
                `${density} ${r.name} 값 텍스트 크기 = 셀 텍스트 크기`
              )
            }
          }
        },
      "강제 색상 — 채움과 테두리가 보임 · 크기 그대로": Object.assign(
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
