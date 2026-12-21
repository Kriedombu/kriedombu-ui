// 58 Drawer — 명세 50의 테스트 케이스 · UC-58
import { FIXED } from "../../components/tokens/source.mjs"
import { SZ } from "../lib.mjs"
import { openAxe } from "../open-axe.mjs"
import {
  comeFrom,
  count,
  focus,
  focusIs,
  gone,
  isCovered,
  named,
  num,
  openBy,
  shown,
  alone,
} from "../overlay-lib.mjs"

const S = "drawer"
/** 다이얼로그(role=dialog) — 이 컴포넌트의 이름(data-slot)은 안쪽 패널에 있다 */
const DLG = '[data-slot="drawer-dialog"]'
const X = '[data-slot="dialog-close"]'
const open = (t, id) => openBy(t, id, S)
/** 드로어 반대쪽 빈 영역 */
const beside = async (t) => {
  const d = await t.rect(DLG)
  const w = await t.page.evaluate(() => innerWidth)
  await t.page.mouse.click(d.x > 4 ? 4 : w - 4, 300)
}
const drag = async (t, dx, steps, isSlow = false) => {
  const h = await t.rect(`${DLG} .kui-dialog-title`)
  await t.page.mouse.move(h.x + 10, h.y + 10)
  await t.page.mouse.down()
  for (let i = 1; i <= steps; i++) {
    await t.page.mouse.move(h.x + 10 + (dx * i) / steps, h.y + 10)
    await t.wait(40)
  }
  // 멈췄다가 놓음 — 엔진이 모션을 몰아 보내도 빠른 튕김으로 세지 않게
  if (isSlow) {
    await t.wait(300)
    await t.page.mouse.move(h.x + 9 + dx, h.y + 10)
  }
}

const suites = [
  {
    slug: "drawer",
    tests: {
      "필터 드로어 — 역할 · 이름 · 처음 포커스 다이얼로그 · 오른쪽 · 높이 전체 · radius 0 · 아래 버튼(UC-58-01)":
        async (t) => {
          await t.open({ theme: "web" })
          await open(t, "filter")
          const n = await named(t, DLG)
          t.eq([n.role, n.name], ["dialog", "필터"], "역할 · 이름")
          t.eq(await t.$(DLG).getAttribute("aria-label"), "필터", "aria-label")
          t.eq(await focus(t), "drawer-dialog", "포커스 다이얼로그")
          const d = await t.rect(DLG)
          t.near(d.right, 1280, 0.5, "오른쪽")
          t.near(d.h, 900, 0.5, "높이 전체")
          t.eq(await t.css(DLG, "border-top-left-radius"), "0px", "radius")
          t.near(d.w, 384, 0.5, "panel 384")
          t.eq(
            await t.css(DLG, "background-color"),
            await t.token(DLG, "overlay"),
            "바탕"
          )
          t.ok((await t.css(DLG, "box-shadow")) !== "none", "그림자")
          const b = t.page.locator(`${DLG} .kui-dialog-footer button`)
          t.eq(await b.allInnerTexts(), ["초기화", "20개 보기"], "아래 버튼")
          const [p, q] = [
            await b.nth(0).boundingBox(),
            await b.nth(1).boundingBox(),
          ]
          t.near(q.x - (p.x + p.width), 8, 0.5, "사이 8")
          t.eq(await isCovered(t), true, "표지")
        },
      "× · 바깥 · Esc — 닫히고 트리거로 · × 이름(UC-58-02)": async (t) => {
        await t.open()
        for (const [k, go] of [
          ["×", () => t.$(X).click()],
          ["바깥", () => beside(t)],
          ["Esc", () => t.page.keyboard.press("Escape")],
        ]) {
          await open(t, "filter")
          t.eq(await t.$(X).getAttribute("aria-label"), "필터 닫기", "× 이름")
          const x = await t.rect(X)
          t.eq([x.w, x.h], [28, 28], "× 28")
          await go()
          await gone(t, S)
          await focusIs(t, "filter", k)
          t.eq(await isCovered(t), false, "표지")
        }
      },
      "링크 · 폼을 보내면 닫히고 이동 — closeOnLink={false}는 열린 채(UC-58-03)":
        async (t) => {
          await t.open()
          await open(t, "menu")
          await t.$("@menu-link").click()
          await gone(t, S)
          await t.page.waitForURL("**/parts/drawer?to=1")
          await open(t, "menu")
          await t.page.locator('[data-testid="menu-form"] button').click()
          await gone(t, S)
          t.eq(await num(t, "menu-sent"), "1", "제출")
          await focusIs(t, "menu")
          await open(t, "stay")
          await t.page.locator('[data-testid="stay-form"] button').click()
          await t.wait(400)
          t.eq(await count(t, S), 1, "열린 채")
          t.eq(await num(t, "stay-sent"), "1", "제출은 됨")
        },
      "동작 줄이기에서도 링크와 주소 폼이 나감 — 먼저 제거하지 않음": async (
        t
      ) => {
        await t.page.emulateMedia({ reducedMotion: "reduce" })
        await t.open()
        await t.$("@menu").click()
        await t.page.locator(DLG).waitFor()
        await t.$("@menu-plain").click()
        await t.page.waitForURL("**/parts/drawer?to=2")
        await t.page.waitForLoadState("load")
        await t.wait(500)
        await t.$("@menu").click()
        await t.page.locator(DLG).waitFor()
        await t.$("@menu-get").click()
        await t.page.waitForURL("**/parts/drawer?q=box")
      },
      "모드 줄은 연 채 바뀌고 드로어 바탕도 새 값(UC-58-04)": async (t) => {
        await t.page.emulateMedia({ colorScheme: "light" })
        await t.open()
        await open(t, "menu")
        const bg = await t.css(DLG, "background-color")
        await t.$("@menu-mode").click()
        await t.wait(300)
        t.eq(await count(t, S), 1, "열린 채")
        t.ok((await t.css(DLG, "background-color")) !== bg, "새 바탕")
        t.eq(
          await t.css(DLG, "background-color"),
          await t.token(DLG, "overlay"),
          "overlay"
        )
      },
      "조건은 바꾸는 즉시 · 「n개 보기」는 닫기만(UC-58-05)": async (t) => {
        await t.open()
        await open(t, "filter")
        const see = t.page.locator(`${DLG} .kui-dialog-footer button`).nth(1)
        await t.page.getByText("묶음 할인").click()
        t.eq(await see.innerText(), "12개 보기", "즉시")
        await see.click()
        await gone(t, S)
        await focusIs(t, "filter")
        await open(t, "filter")
        t.eq(await see.innerText(), "12개 보기", "그대로")
      },
      "트리거의 조건 수 — 0 · 1 · 99 · 100 · 아이콘(UC-58-06)": async (t) => {
        await t.open()
        for (const [n, name, badge] of [
          [0, "필터", null],
          [1, "필터 적용된 필터 1개", "1"],
          [99, "필터 적용된 필터 99개", "99"],
          [100, "필터 적용된 필터 100개", "99+"],
        ]) {
          t.eq(
            await t.page
              .getByRole("button", { name, exact: true })
              .evaluateAll(
                (a, id) => a.some((x) => x.dataset.testid === id),
                `count-${n}`
              ),
            true,
            `이름 ${n}`
          )
          const b = t.page.locator(
            `[data-testid="count-${n}"] [data-slot="count-badge"]`
          )
          t.eq(await b.count(), badge ? 1 : 0, `배지 ${n}`)
          if (badge) {
            t.eq(await b.innerText(), badge, `글 ${n}`)
            t.eq(await b.getAttribute("aria-hidden"), "true", "장식")
          }
        }
        t.eq(
          (await named(t, '[data-testid="count-icon"]')).name,
          "필터",
          "제 이름"
        )
        t.ok(
          /button "필터 적용된 필터 3개"/.test(await t.aria("@count-icon")),
          "아이콘 이름"
        )
        await open(t, "count-99")
        await t.$(X).click()
        await gone(t, S)
        await focusIs(t, "count-99")
      },
      "Tab은 드로어 안에서만(UC-58-07)": async (t) => {
        await t.open()
        await open(t, "filter")
        for (let i = 0; i < 9; i++) {
          await t.page.keyboard.press("Tab")
          t.eq(
            await t.page.evaluate(() =>
              Boolean(document.activeElement?.closest('[data-slot="drawer"]'))
            ),
            true,
            `Tab ${i}`
          )
        }
      },
      "너비와 여백 — menu 288 · panel 320/384 · 좁으면 85% · 본문만 스크롤 · 아래 버튼 보임(UC-58-08)":
        async (t) => {
          for (const [w, menu, panel] of [
            [1280, 288, 384],
            [639, 288, 320],
            [360, 288, 306],
            [320, 272, 272],
          ]) {
            await t.page.setViewportSize({ width: w, height: 700 })
            for (const [size, want] of [
              ["menu", menu],
              ["panel", panel],
            ]) {
              await t.open()
              await open(t, `long-${size}`)
              const d = await t.rect(DLG)
              t.near(d.w, want, 0.6, `${w} ${size}`)
              t.eq(await t.overflow(), 0, `${w} ${size} 화면 넘침`)
              const body = `${DLG} [data-slot="drawer-body"]`
              t.eq(
                await t
                  .$(body)
                  .evaluate((e) => [
                    e.scrollWidth - e.clientWidth,
                    e.scrollHeight > e.clientHeight,
                  ]),
                [0, true],
                `${w} ${size} 본문`
              )
              const f = await t.rect(`${DLG} .kui-dialog-footer`)
              t.ok(f.bottom <= 700 && f.h > 0, `${w} ${size} 아래 버튼`)
              const pad = await t.css(`[data-slot="${S}"]`, "padding-left")
              t.eq(pad, "16px", "여백")
            }
          }
        },
      "끌어 닫기 — 30% 넘게 · 조금은 돌아옴(UC-58-09)": async (t) => {
        await t.open()
        await open(t, "filter")
        await drag(t, 60, 6, true)
        await t.page.mouse.up()
        await t.wait(500)
        t.eq(await count(t, S), 1, "조금은 그대로")
        await drag(t, 200, 8)
        await t.page.mouse.up()
        await gone(t, S)
        await focusIs(t, "filter")
      },
      "본문에서 시작한 끌기는 닫지 않음": async (t) => {
        await t.open()
        await open(t, "long-panel")
        const b = await t.rect(`${DLG} [data-slot="drawer-body"]`)
        await t.page.mouse.move(b.x + 100, b.y + 100)
        await t.page.mouse.down()
        await t.page.mouse.move(b.x - 150, b.y + 100, { steps: 6 })
        await t.page.mouse.up()
        await t.wait(400)
        t.eq(await count(t, S), 1, "그대로")
      },
      "너비마다 다른 드로어 — defaultOpen은 트리거가 보이는 쪽만(UC-58-10)":
        async (t) => {
          for (const [w, title] of [
            [1280, "넓은 너비 드로어"],
            [600, "좁은 너비 드로어"],
          ]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ first: 1 })
            await shown(t, S)
            await t.wait(200)
            t.eq(await count(t, S), 1, `${w} 하나`)
            t.eq((await named(t, DLG)).name, title, `${w}`)
          }
        },
      "연 채 넓어져 트리거가 사라지면 닫히고 첫 메뉴 링크로(05 50-7)": async (
        t
      ) => {
        await t.page.setViewportSize({ width: 600, height: 800 })
        await t.open()
        await open(t, "narrow")
        await t.page.setViewportSize({ width: 1000, height: 800 })
        await gone(t, S)
        await focusIs(t, "wide-link")
        t.eq(await isCovered(t), false, "표지")
      },
      "바깥에서 연 드로어 — 닫으면 연 버튼": async (t) => {
        await t.open()
        await open(t, "outside")
        await t.$(X).click()
        await gone(t, S)
        await focusIs(t, "outside")
      },
      "넉넉 밀도 스코프 — × c-h-sm 정사각 · 위와 끝에서 8 · 헤더 행이 ×를 비킴":
        async (t) => {
          await t.open({ density: "compact" })
          await open(t, "scoped")
          const r = SZ.roomy
          const x = await t.rect(X)
          t.eq([x.w, x.h], [r["c-h-sm"], r["c-h-sm"]], "×")
          const d = await t.rect(DLG)
          t.near(x.y - d.y, 8, 0.6, "위 8")
          t.near(d.right - x.right, 8, 0.6, "끝 8")
          t.eq(
            await t.css(`${DLG} .kui-dialog-header`, "padding-right"),
            `${8 + r["c-h-sm"] + 4 - r.dlg}px`,
            "헤더 행 끝 여백"
          )
          await t.page.keyboard.press("Escape")
          await gone(t, S)
        },
      "넓은 드로어(size wide) — 1280에서 640 · 360에서 화면 85% · 너비 토큰":
        async (t) => {
          for (const [w, want] of [
            [1280, FIXED["sheet-wide"][0]],
            [360, 306],
          ]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            await open(t, "size-wide")
            const d = await t.rect(DLG)
            t.near(d.w, want, 0.6, `${w} 너비`)
            t.near(d.right, w, 0.5, `${w} 오른쪽`)
            t.eq(await t.overflow(), 0, `${w} 넘침`)
            t.eq(await t.$(DLG).getAttribute("data-size"), "wide", "data-size")
            await t.page.keyboard.press("Escape")
            await gone(t, S)
          }
          const SIZES = ["menu", "panel", "panel-up", "wide"]
          t.eq(
            await t.page.evaluate(
              (ks) =>
                ks.map((k) =>
                  getComputedStyle(document.documentElement)
                    .getPropertyValue(`--kui-sheet-${k}`)
                    .trim()
                ),
              SIZES
            ),
            SIZES.map((k) => `${FIXED[`sheet-${k}`]?.[0]}px`),
            "너비 토큰"
          )
        },
      "목록 항목에서 연 드로어 — 닫으며 그 항목을 삭제하면 returnFocus(첫 메뉴 링크가 아님)":
        async (t) => {
          await t.open()
          await open(t, "rows-가")
          await t.$("@rows-remove").click()
          await gone(t, S)
          t.eq(await t.page.locator('[data-testid="rows-가"]').count(), 0, "줄")
          await focusIs(t, "rows-tab", "returnFocus")
          t.eq(await isCovered(t), false, "표지")
        },
      "뒤로 가기에 화면이 옮겨지고 닫힘": async (t) => {
        await comeFrom(t, "drawer")
        await open(t, "filter")
        await t.page.evaluate(() => history.back())
        await t.page.waitForURL(`${t.base}/`)
        await gone(t, S)
        t.eq(await isCovered(t), false, "표지")
      },
      "모션 — 열림 250 · 닫힘 200 · 줄이기면 0(UC-58-11)": async (t) => {
        await t.open()
        await open(t, "filter")
        t.ok(/0\.25s/.test(await t.css(DLG, "transition-duration")), "열림 250")
        await t.page.keyboard.press("Escape")
        await t.page.waitForFunction(() =>
          document.querySelector(".kui-sheet-content[data-exiting]")
        )
        t.ok(/0\.2s/.test(await t.css(DLG, "transition-duration")), "닫힘 200")
        await gone(t, S)
        await t.page.emulateMedia({ reducedMotion: "reduce" })
        await t.$("@filter").click()
        await t.page.locator(DLG).waitFor()
        t.eq(
          await t.page.evaluate(
            () =>
              [
                ...document.querySelectorAll(".kui-backdrop, .kui-sheet"),
              ].flatMap((e) => e.getAnimations()).length
          ),
          0,
          "열기"
        )
        await t.page.keyboard.press("Escape")
        await t.wait(40)
        t.eq(await count(t, S), 0, "바로 닫힘")
      },
      "스코프의 밀도 — panel 32 · menu 16(UC-58-12)": async (t) => {
        await t.open({ density: "compact" })
        for (const [id, pad] of [
          ["scoped", "32px"],
          ["scoped-menu", "16px"],
        ]) {
          await open(t, id)
          t.eq(
            await t.page.locator(".kui-backdrop").getAttribute("data-density"),
            "roomy",
            "루트"
          )
          t.eq(await t.css(`[data-slot="${S}"]`, "padding-left"), pad, id)
          await t.page.keyboard.press("Escape")
          await gone(t, S)
        }
      },
      "D9-58-01 위 드로어(placement top) — 역할 · 이름 · 위에 붙음 · 너비 100% · 높이 내용만큼 · 아래 radius --dlg-r · 여백 --gut · 처음 포커스 검색 필드":
        async (t) => {
          for (const w of [1280, 360]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ theme: "web" })
            await open(t, "top")
            const n = await named(t, DLG)
            t.eq([n.role, n.name], ["dialog", "사이트 검색"], "역할 · 이름")
            t.eq(
              await t.page.evaluate(() =>
                Boolean(
                  document.activeElement?.closest('[data-testid="top-field"]')
                )
              ),
              true,
              `${w} 처음 포커스 = 검색 필드`
            )
            const d = await t.rect(DLG)
            t.near(d.y, 0, 0.5, `${w} 위에 붙음`)
            t.near(d.w, w, 0.5, `${w} 너비 100%`)
            t.ok(d.h < 800 * 0.85, `${w} 높이 내용만큼 ${d.h}`)
            const r = await t
              .$(DLG)
              .evaluate((el) => [
                getComputedStyle(el).borderTopLeftRadius,
                getComputedStyle(el).borderBottomLeftRadius,
                getComputedStyle(el).borderBottomRightRadius,
                getComputedStyle(el).getPropertyValue("--kui-dlg-r").trim(),
              ])
            t.eq(r.slice(0, 3), ["0px", r[3], r[3]], `${w} 아래 radius만`)
            t.eq(
              await t.css(`[data-slot="${S}"]`, "padding-left"),
              await t
                .$(DLG)
                .evaluate((el) =>
                  getComputedStyle(el).getPropertyValue("--kui-gut").trim()
                ),
              `${w} 여백 --gut`
            )
            t.eq(
              await t.css(DLG, "background-color"),
              await t.token(DLG, "overlay"),
              "바탕"
            )
            t.eq(
              await t.page.locator(`${DLG} .kui-sheet-handle`).count(),
              0,
              "손잡이 없음"
            )
            t.eq(await t.overflow(), 0, `${w} 넘침`)
            t.eq(await isCovered(t), true, "표지")
          }
        },
      "D9-58-02 위 드로어 — × · 아래 바깥 · 빈 필드의 Esc로 닫히고 연 버튼으로 · 글이 있으면 Esc는 글을 먼저 지움":
        async (t) => {
          await t.open()
          for (const [k, go] of [
            ["×", () => t.$(X).click()],
            [
              "바깥",
              async () => {
                const d = await t.rect(DLG)
                await t.page.mouse.click(d.w / 2, d.bottom + 40)
              },
            ],
            ["Esc", () => t.page.keyboard.press("Escape")],
          ]) {
            await open(t, "top")
            t.eq(
              await t.$(X).getAttribute("aria-label"),
              "사이트 검색 닫기",
              "× 이름"
            )
            await go()
            await gone(t, S)
            await focusIs(t, "top", k)
            t.eq(await isCovered(t), false, "표지")
          }
          await open(t, "top")
          await t.type("상자")
          await t.page.keyboard.press("Escape")
          t.eq(
            await t.$('[data-testid="top-field"] input').inputValue(),
            "",
            "Esc — 글을 지움"
          )
          t.eq(await count(t, S), 1, "열린 채")
          await t.page.keyboard.press("Escape")
          await gone(t, S)
          await focusIs(t, "top", "두 번째 Esc")
        },
      "D9-58-03 위 드로어 — 검색을 보내면 닫히고 연 버튼으로(앱이 받음) · 주소로 보내면 닫히고 이동":
        async (t) => {
          await t.open()
          await open(t, "top")
          await t.type("상자")
          await t.page.keyboard.press("Enter")
          await gone(t, S)
          t.eq(await num(t, "top-sent"), "상자", "앱이 받은 글")
          await focusIs(t, "top")
          await open(t, "top-get")
          await t.$('[data-testid="top-get-field"] input').fill("box")
          await t.page.keyboard.press("Enter")
          await t.page.waitForURL("**/parts/drawer?q=box")
          await gone(t, S)
        },
      "D9-58-04 위 드로어 — Tab은 드로어 안에서만 · 모션은 위에서(열림 250) · 줄이기면 모션 없음":
        async (t) => {
          await t.open()
          await open(t, "top-get")
          for (let i = 0; i < 6; i++) {
            await t.page.keyboard.press("Tab")
            t.eq(
              await t.page.evaluate(() =>
                Boolean(document.activeElement?.closest('[data-slot="drawer"]'))
              ),
              true,
              `Tab ${i}`
            )
          }
          t.ok(
            /0\.25s/.test(await t.css(DLG, "transition-duration")),
            "열림 250"
          )
          await t.page.keyboard.press("Escape")
          await gone(t, S)
          await t.page.emulateMedia({ reducedMotion: "reduce" })
          await t.$("@top").click()
          await t.page.locator(DLG).waitFor()
          t.eq(
            await t.page.evaluate(
              () =>
                [
                  ...document.querySelectorAll(".kui-backdrop, .kui-sheet"),
                ].flatMap((e) => e.getAnimations()).length
            ),
            0,
            "열기 — 모션 없음"
          )
          await t.page.keyboard.press("Escape")
          await gone(t, S)
        },
      "D9-58-05 위 드로어 — 위로 끌어 닫기(아래 버튼 그룹의 빈 영역에서 · 화면 안에서만 모션)":
        async (t) => {
          // 화면 밖(y < 0)으로 끌면 파이어폭스는 모션을 보내지 않는다(측정 2026-12-02 — 헤더에서 드로어 높이만큼 위로 끌면 파이어폭스만 닫히지 않음).
          // 그래서 드로어 아래쪽 버튼 그룹의 빈 영역에서 시작해 화면 안에서 높이의 60%를 올린다
          await t.open()
          await open(t, "top-get")
          const f = await t.rect(`${DLG} .kui-dialog-footer`)
          const d = await t.rect(DLG)
          const [x, y] = [f.x + 4, f.y + f.h / 2]
          await t.page.mouse.move(x, y)
          await t.page.mouse.down()
          await t.page.mouse.move(x, y - d.h * 0.6, { steps: 8 })
          await t.page.mouse.up()
          await gone(t, S)
          await focusIs(t, "top-get")
        },
      "열린 채 axe — 위 드로어": openAxe((t) => open(t, "top")),
      "열린 채 axe — 필터": openAxe((t) => open(t, "filter")),
      "열린 채 axe — 메뉴": openAxe((t) => open(t, "menu")),
      "열린 채 axe — 긴 본문": openAxe((t) => open(t, "long-panel")),
      "열린 채 axe — 넓은 드로어": openAxe((t) => open(t, "size-wide")),
      "안의 패널은 선 · 바탕 없음 · 얼럿은 상태 바탕 그대로(네 테마 — 드로어 바탕과 패널 바탕이 다크에서 다름)":
        async (t) => {
          for (const theme of ["web", "admin"])
            for (const mode of ["light", "dark"]) {
              await t.open({ theme, mode })
              await open(t, "inner")
              const p = '[data-testid="inner-panel"]'
              const a = '[data-testid="inner-alert"]'
              const k = `${theme} ${mode}`
              t.eq(
                await t.css(p, "background-color"),
                "rgba(0, 0, 0, 0)",
                `${k} 패널 바탕`
              )
              t.eq(
                await t.css(p, "border-top-color"),
                "rgba(0, 0, 0, 0)",
                `${k} 패널 선`
              )
              t.eq(await t.css(p, "box-shadow"), "none", `${k} 그림자`)
              const bg = await t.css(a, "background-color")
              t.ok(bg !== "rgba(0, 0, 0, 0)", `${k} 얼럿 바탕 ${bg}`)
              await t.page.keyboard.press("Escape")
              await gone(t, S)
            }
        },
      "열린 채 axe — 안의 패널 · 얼럿": openAxe((t) => open(t, "inner")),
      "터치로 — 열고 바깥을 눌러 닫음 · 터치 영역 24": Object.assign(
        async (t) => {
          await t.open()
          await t.$("@filter").tap()
          await shown(t, S)
          t.ok((await t.rect(X)).w >= 24, "×")
          await t.page.touchscreen.tap(8, 400)
          await gone(t, S)
        },
        { context: { hasTouch: true, viewport: { width: 360, height: 800 } } }
      ),
    },
  },
]

// 끌기 테스트는 혼자 돈다(overlay-lib alone)
for (const [k, f] of Object.entries(suites[0].tests))
  if (
    ["끌어 닫기", "본문에서 시작한 끌기", "D9-58-05"].some((x) =>
      k.startsWith(x)
    )
  )
    suites[0].tests[k] = Object.assign((t, x) => alone(() => f(t, x)), f)
export default suites
