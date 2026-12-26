// 59 BottomSheet — 명세 50의 테스트 케이스 · UC-59
import { FIXED } from "../../components/tokens/source.mjs"
import { SZ } from "../lib.mjs"
import { openAxe } from "../open-axe.mjs"
import {
  count,
  focus,
  focusIs,
  gone,
  isCovered,
  named,
  openBy,
  shown,
  alone,
} from "../overlay-lib.mjs"

const S = "bottom-sheet"
/** 다이얼로그(role=dialog) — 이 컴포넌트의 이름(data-slot)은 안쪽 패널에 있다 */
const DLG = '[data-slot="drawer-dialog"]'
const X = '[data-slot="dialog-close"]'
const HANDLE = '[data-slot="drawer-handle"]'
const open = (t, id) => openBy(t, id, S)
const phone = { viewport: { width: 360, height: 800 } }
const onPhone = (fn, extra = {}) =>
  Object.assign(fn, { context: { ...phone, ...extra } })

const suites = [
  {
    slug: "bottom-sheet",
    tests: {
      "필터 시트 — 아래에 붙음 · 너비 100% · 손잡이와 × 둘 다 · 버튼 같은 너비(UC-59-01 · 04)":
        onPhone(async (t) => {
          await t.open({ theme: "web" })
          await open(t, "filter")
          const n = await named(t, DLG)
          t.eq([n.role, n.name], ["dialog", "필터"], "역할 · 이름")
          t.eq(await focus(t), "drawer-dialog", "처음 포커스 다이얼로그")
          const d = await t.rect(DLG)
          t.near(d.bottom, 800, 0.5, "아래")
          t.near(d.w, 360, 0.5, "너비")
          t.ok(d.h <= 680.5, "85dvh")
          t.eq(await t.page.locator(HANDLE).count(), 1, "손잡이")
          t.eq(
            await t.$(HANDLE).getAttribute("aria-hidden"),
            "true",
            "손잡이는 장식"
          )
          t.eq(await t.$(X).getAttribute("aria-label"), "필터 닫기", "×")
          const b = t.page.locator(`${DLG} .kui-dialog-footer button`)
          const [p, q] = [
            await b.nth(0).boundingBox(),
            await b.nth(1).boundingBox(),
          ]
          t.near(p.width, q.width, 0.6, "같은 너비")
          t.near(q.x + q.width - p.x, 328, 1, "꽉")
          t.ok(p.x < q.x, "초기화 → 보기")
          t.eq(
            await t.css(DLG, "border-bottom-left-radius"),
            "0px",
            "아래 radius"
          )
        }),
      "넓은 화면 최대 너비(쓰는 앱 요청 · Material bottom sheet) — 834 · 1280에서 --kui-sheet-wide 640 · 가운데(좌우 여백 같음) · 아래 붙음 · radius는 위만 · 640 · 360에서 화면 너비":
        async (t) => {
          const wide = FIXED["sheet-wide"][0]
          for (const [w, want] of [
            [834, wide],
            [1280, wide],
            [640, 640],
            [360, 360],
          ]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ theme: "web" })
            await open(t, "filter")
            const d = await t.rect(DLG)
            // 위치 컨테이너(HeroUI drawer content — 화면을 덮는 fixed) 안에서 잰다
            const box = await t.rect(".kui-sheet-content")
            t.near(box.w, w, 0.5, `${w} 위치 컨테이너 = 화면`)
            t.near(d.w, want, 0.5, `${w} 너비`)
            t.near(d.x - box.x, box.right - d.right, 0.5, `${w} 좌우 여백 같음`)
            t.near(d.bottom, 800, 0.5, `${w} 아래`)
            t.eq(await t.overflow(), 0, `${w} 넘침`)
            t.ok(
              parseFloat(await t.css(DLG, "border-top-left-radius")) > 0,
              `${w} 위 radius`
            )
            t.eq(
              await t.css(DLG, "border-bottom-right-radius"),
              "0px",
              `${w} 아래 radius 0`
            )
            await t.page.keyboard.press("Escape")
            await gone(t, S)
          }
        },
      "손잡이로 끌기 · × · 바깥 · Esc — 닫히고 트리거로(UC-59-02)": onPhone(
        async (t) => {
          await t.open()
          for (const [k, go] of [
            [
              "손잡이",
              async () => {
                const h = await t.rect(HANDLE)
                await t.page.mouse.move(180, h.y + 4)
                await t.page.mouse.down()
                for (let i = 1; i <= 8; i++) {
                  await t.page.mouse.move(180, h.y + 4 + i * 20)
                  await t.wait(30)
                }
                await t.page.mouse.up()
              },
            ],
            ["×", () => t.$(X).click()],
            ["바깥", () => t.page.mouse.click(180, 40)],
            ["Esc", () => t.page.keyboard.press("Escape")],
          ]) {
            await open(t, "filter")
            await go()
            await gone(t, S)
            await focusIs(t, "filter", k)
            t.eq(await isCovered(t), false, "표지")
          }
        }
      ),
      "링크를 누르면 닫히고 이동 · 보기는 닫기만": onPhone(async (t) => {
        await t.open()
        await open(t, "filter")
        await t.$("@filter-link").click()
        await gone(t, S)
        await t.page.waitForURL("**/parts/bottom-sheet?to=1")
        await open(t, "filter")
        await t.page.locator(`${DLG} .kui-dialog-footer button`).nth(1).click()
        await gone(t, S)
        await focusIs(t, "filter")
      }),
      "본문 · 버튼 · 필드에서 시작한 끌기는 닫지 않고 본문은 스크롤됨(UC-59-03)":
        onPhone(async (t) => {
          await t.open()
          await open(t, "long")
          const body = `${DLG} [data-slot="drawer-body"]`
          const b = await t.rect(body)
          await t.page.mouse.move(180, b.y + 60)
          await t.page.mouse.down()
          await t.page.mouse.move(180, b.y + 360, { steps: 8 })
          await t.page.mouse.up()
          await t.wait(400)
          t.eq(await count(t, S), 1, "본문 끌기")
          await t.page.mouse.move(180, b.y + 60)
          await t.page.mouse.wheel(0, 300)
          await t.page.waitForFunction(
            (s) => document.querySelector(s).scrollTop > 50,
            body
          )
          t.eq(await count(t, S), 1, "스크롤")
          t.eq(
            await t.$(body).evaluate((e) => getComputedStyle(e).touchAction),
            "pan-y",
            "터치 스크롤"
          )
          const f = await t.rect(`${DLG} .kui-dialog-footer button`)
          await t.page.mouse.move(f.x + 20, f.y + 10)
          await t.page.mouse.down()
          await t.page.mouse.move(f.x + 20, f.y + 300, { steps: 6 })
          await t.page.mouse.up()
          await t.wait(300)
          t.eq(await count(t, S), 1, "버튼 끌기")
        }),
      "Tab은 시트 안에서만(UC-59-05)": onPhone(async (t) => {
        await t.open()
        await open(t, "filter")
        for (let i = 0; i < 9; i++) {
          await t.page.keyboard.press("Tab")
          t.eq(
            await t.page.evaluate(() =>
              Boolean(
                document.activeElement?.closest('[data-slot="bottom-sheet"]')
              )
            ),
            true,
            `Tab ${i}`
          )
        }
      }),
      "손잡이 없음 — ×는 남음(UC-59-06)": onPhone(async (t) => {
        await t.open()
        await open(t, "plain")
        t.eq(await t.page.locator(HANDLE).count(), 0, "손잡이")
        t.eq(await t.page.locator(X).count(), 1, "×")
      }),
      "긴 본문 — 360 · 320 넘침 0 · 85dvh까지 · 본문만 스크롤 · 아래 버튼 보임(UC-59-07)":
        async (t) => {
          for (const [w, h] of [
            [360, 800],
            [320, 640],
            [1280, 900],
          ]) {
            await t.page.setViewportSize({ width: w, height: h })
            await t.open()
            await open(t, "long")
            const d = await t.rect(DLG)
            t.near(d.h, h * 0.85, 1, `${w} 85dvh`)
            t.near(d.bottom, h, 0.5, `${w} 아래`)
            t.eq(await t.overflow(), 0, `${w} 화면 넘침`)
            t.eq(
              await t
                .$(`${DLG} [data-slot="drawer-body"]`)
                .evaluate((e) => e.scrollWidth - e.clientWidth),
              0,
              `${w} 본문 넘침`
            )
            const f = await t.rect(`${DLG} .kui-dialog-footer`)
            t.ok(f.h > 0 && f.bottom <= h, `${w} 아래 버튼`)
          }
        },
      "아래 여백에 안전 영역을 더함 — 규칙에 env(UC-59-07)": onPhone(
        async (t) => {
          await t.open()
          await open(t, "filter")
          t.eq(
            await t.css(`[data-slot="${S}"]`, "padding-bottom"),
            "16px",
            "안전 영역 0"
          )
          const has = await t.page.evaluate(() => {
            const walk = (rules) =>
              [...rules].some((r) =>
                r.cssRules?.length && !r.selectorText
                  ? walk(r.cssRules)
                  : /kui-sheet/.test(r.selectorText ?? "") &&
                    /safe-area-inset-bottom/.test(r.cssText)
              )
            return [...document.styleSheets].some((s) => {
              try {
                return walk(s.cssRules)
              } catch {
                return false
              }
            })
          })
          t.eq(has, true, "env(safe-area-inset-bottom)")
        }
      ),
      "가상 키보드만큼 낮아진 화면 — 아래 버튼이 보임(실제 휴대폰은 확인 못 함 · UC-59-08)":
        onPhone(async (t) => {
          await t.open()
          await open(t, "filter")
          await t.$("@filter-q").focus()
          // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪)
          await t.still(":focus", { frames: 3 })
          await t.page.setViewportSize({ width: 360, height: 360 })
          await t.wait(300)
          const f = await t.rect(`${DLG} .kui-dialog-footer`)
          const d = await t.rect(DLG)
          t.ok(f.bottom <= 360.5 && f.y > 0, `아래 버튼 ${f.bottom}`)
          t.ok(d.y >= -0.5, "위로 안 넘침")
          t.eq(await count(t, S), 1, "닫히지 않음")
        }),
      "입력 다이얼로그 · 확인 다이얼로그는 휴대폰에서도 시트가 아님(UC-59-09)":
        onPhone(async (t) => {
          await t.open()
          for (const [id, slot] of [
            ["confirm", "confirm-dialog"],
            ["form", "form-dialog"],
          ]) {
            await openBy(t, id, slot)
            t.eq(await count(t, S), 0, `${id} 시트 0`)
            const d = await t.rect(`[data-slot="${slot}"]`)
            t.near(d.y + d.h / 2, 400, 2, `${id} 가운데`)
            await t.page
              .locator(
                '[data-slot="confirm-cancel"], [data-slot="form-cancel"]'
              )
              .click()
            await gone(t, slot)
          }
        }),
      "밀도 · radius · 다크 · 동작 줄이기(UC-59-10)": onPhone(async (t) => {
        await t.page.emulateMedia({ reducedMotion: "reduce" })
        await t.open({ density: "compact", radius: "base", theme: "web" })
        await t.$("@scoped").click()
        await t.page.locator(DLG).waitFor()
        t.eq(
          await t.page.evaluate(
            () =>
              [
                ...document.querySelectorAll(".kui-backdrop, .kui-sheet"),
              ].flatMap((e) => e.getAnimations()).length
          ),
          0,
          "모션"
        )
        t.eq(
          await t.page.locator(".kui-backdrop").getAttribute("data-density"),
          "roomy",
          "루트"
        )
        t.eq(await t.css(DLG, "border-top-left-radius"), "12px", "radius")
        t.eq(
          await t.css(`[data-slot="${S}"]`, "padding-left"),
          "16px",
          "여백 --gut"
        )
        const bg = await t.css(DLG, "background-color")
        await t.page.evaluate(() => {
          for (const el of [
            document.documentElement,
            ...document.querySelectorAll(".kui-backdrop"),
          ])
            el.dataset.theme = "dark"
        })
        await t.wait(100)
        t.ok((await t.css(DLG, "background-color")) !== bg, "새 바탕")
        t.eq(await count(t, S), 1, "열린 채")
      }),
      "목록 항목에서 연 시트 — 닫으며 그 항목을 삭제하면 returnFocus(첫 메뉴 링크가 아님)":
        onPhone(async (t) => {
          await t.open()
          await open(t, "rows-가")
          await t.$("@rows-remove").click()
          await gone(t, S)
          t.eq(await t.page.locator('[data-testid="rows-가"]').count(), 0, "줄")
          await focusIs(t, "rows-tab", "returnFocus")
          t.eq(await isCovered(t), false, "표지")
        }),
      "넉넉 밀도 스코프 — × c-h-sm 정사각 · 헤더 행이 ×를 비킴 · 손잡이 토큰 36×4":
        onPhone(async (t) => {
          await t.open({ density: "compact" })
          await open(t, "scoped")
          const r = SZ.roomy
          const x = await t.rect(X)
          t.eq([x.w, x.h], [r["c-h-sm"], r["c-h-sm"]], "×")
          t.eq(
            await t.css(`${DLG} .kui-dialog-header`, "padding-right"),
            `${8 + r["c-h-sm"] + 4 - r.gut}px`,
            "헤더 행 끝 여백"
          )
          const bar = await t.rect(`${HANDLE} [data-slot="drawer-handle-bar"]`)
          t.eq(
            [bar.w, bar.h],
            [FIXED["sheet-handle-w"][0], FIXED["sheet-handle-h"][0]],
            "손잡이"
          )
          t.eq(
            await t.page.evaluate(() =>
              ["w", "h"].map((k) =>
                getComputedStyle(document.documentElement)
                  .getPropertyValue(`--kui-sheet-handle-${k}`)
                  .trim()
              )
            ),
            ["w", "h"].map((k) => `${FIXED[`sheet-handle-${k}`]?.[0]}px`),
            "손잡이 토큰"
          )
          await t.page.keyboard.press("Escape")
          await gone(t, S)
        }),
      "열린 채 axe": openAxe((t) => open(t, "filter")),
      "열린 채 axe — 긴 본문": openAxe((t) => open(t, "long")),
      "터치로 — 열고 손잡이 · × · 터치 영역 24": onPhone(
        async (t) => {
          await t.open()
          await t.$("@filter").tap()
          await shown(t, S)
          t.ok((await t.rect(X)).w >= 24, "× 24")
          await t.$(X).tap()
          await gone(t, S)
        },
        { hasTouch: true }
      ),
    },
  },
]

// 끌기 테스트는 혼자 돈다(overlay-lib alone)
for (const [k, f] of Object.entries(suites[0].tests))
  if (["손잡이로 끌기", "본문 · 버튼 · 필드에서"].some((x) => k.startsWith(x)))
    suites[0].tests[k] = Object.assign((t, x) => alone(() => f(t, x)), f)
export default suites
