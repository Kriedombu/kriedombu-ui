// 70 CountBadge — 명세 50의 테스트 케이스 · UC-70 · UC-라-06
import { axe } from "../axe.mjs"

const SLOT = '[data-slot="count-badge"]'
const text = (t, id) =>
  t.page.locator(`[data-testid="${id}"] ${SLOT}`).allTextContents()
const b = (id) => `[data-testid="${id}"] ${SLOT}`

export default [
  {
    slug: "count-badge",
    tests: {
      "0 · 1 · 9 · 99 · 100 · max · 음수 · 소수": async (t) => {
        await t.open()
        for (const [id, want] of [
          ["in-0", []],
          ["in-1", ["1"]],
          ["in-9", ["9"]],
          ["in-99", ["99"]],
          ["in-100", ["99+"]],
          ["in-1234", ["99+"]],
          ["max-9", ["9"]],
          ["max-10", ["9+"]],
          ["negative", []],
          ["fraction", ["2"]],
          ["over-0", []],
          ["over-100", ["99+"]],
        ])
          t.eq(await text(t, id), want, id)
      },
      "줄 안 — 높이 20 · 최소 20 · 12/16 · 둥글게 · 너비가 늘면 필 · 숫자 너비 고정":
        async (t) => {
          await t.open({ theme: "web" })
          const r = await t.rect(b("in-1"))
          t.eq([r.w, r.h], [20, 20], "한 자리 동그라미")
          t.ok((await t.rect(b("in-100"))).w > 20, "필")
          t.eq((await t.rect(b("in-100"))).h, 20, "높이 그대로")
          t.eq(await t.css(b("in-1"), "border-radius"), "10px", "둥글게")
          t.eq(await t.css(b("in-1"), "padding-left"), "4px", "좌우 4")
          t.eq(
            [
              await t.css(b("in-1"), "font-size"),
              await t.css(b("in-1"), "line-height"),
              await t.css(b("in-1"), "font-variant-numeric"),
            ],
            ["12px", "16px", "tabular-nums"],
            "글자"
          )
          t.eq(
            await t.css(b("in-1"), "background-color"),
            await t.token(b("in-1"), "action"),
            "바탕"
          )
          t.eq(
            await t.css(b("in-1"), "color"),
            await t.token(b("in-1"), "action-foreground"),
            "글"
          )
        },
      "겹침 — 16 · 11/16 600 · 아이콘(20) 오른쪽 위로 6 · 길어지면 왼쪽으로 · 아이콘 아래 절반은 늘 보임":
        async (t) => {
          for (const density of ["compact", "regular", "roomy"]) {
            await t.open({ density })
            for (const n of [1, 9, 100]) {
              const id = `over-${n}`
              const icon = await t.rect(`[data-testid="${id}"] svg`)
              const c = await t.rect(b(id))
              t.eq(c.h, 16, `${density} ${n} 높이`)
              t.near(
                icon.y + icon.h / 2 - 10 - c.y,
                6,
                0.6,
                `${density} ${n} 위로 6`
              )
              const center = icon.x + icon.w / 2
              if (n < 10) t.eq(c.w, 16, `${density} ${n} 너비`)
              t.near(
                c.right - (center + 10),
                6,
                0.6,
                `${density} ${n} 오른쪽으로 6`
              )
              t.ok(
                c.bottom <= icon.y + icon.h / 2 + 0.6,
                `${density} ${n} 아래 절반`
              )
            }
            t.eq(
              [
                await t.css(b("over-1"), "font-size"),
                await t.css(b("over-1"), "line-height"),
                await t.css(b("over-1"), "font-weight"),
              ],
              ["11px", "16px", "600"],
              "글자"
            )
          }
        },
      "이름 — 개수가 한 번 · 0이면 이름만 · 100은 실제 수 · 앱의 글 · 제 id":
        async (t) => {
          await t.open()
          for (const [id, name, role] of [
            ["over-0", "장바구니", "button"],
            ["over-9", "장바구니 9개", "button"],
            ["over-100", "장바구니 100개", "button"],
            ["over-1234", "장바구니 1,234개", "button"],
            ["own-label", "찜한 상품 상품 4개", "link"],
            ["own-id", "필터 2개", "button"],
          ]) {
            const snap = await t.$(`@${id}`).ariaSnapshot()
            t.ok(
              snap.trim().startsWith(`- ${role} "${name}"`),
              `${id}: ${snap}`
            )
            // 숫자 그림이 또 읽히지 않음
            t.eq(
              (snap.match(/99\+|\d+개/g) ?? []).length,
              id === "over-0" ? 0 : 1,
              `${id} 한 번`
            )
          }
          t.eq(
            await t.$(b("over-9")).getAttribute("aria-hidden"),
            "true",
            "그림은 장식"
          )
          t.eq(
            await t.$('[data-testid="own-id"] button').getAttribute("id"),
            "filter-button",
            "제 id"
          )
        },
      "바뀌어도 저절로 읽지 않음 · 아이콘 위치와 크기 변화 0 · 숫자 너비 고정":
        async (t) => {
          await t.open()
          const s = '[data-testid="live"]'
          t.eq(
            await t.page
              .locator(
                '[data-demo="change"] :is([role="status"],[role="alert"],[aria-live])'
              )
              .count(),
            0,
            "라이브 리전 없음"
          )
          const a = [await t.rect(s), await t.rect(`${s} svg`)]
          const w = (await t.rect(b("digit"))).w
          await t.$("@add").click()
          t.eq(await text(t, "live"), ["4"], "4")
          t.eq((await t.rect(b("digit"))).w, w, "숫자 너비")
          t.eq([await t.rect(s), await t.rect(`${s} svg`)], a, "담은 뒤")
          await t.$("@clear").click()
          t.eq(await text(t, "live"), [], "사라짐")
          t.eq([await t.rect(s), await t.rect(`${s} svg`)], a, "비운 뒤")
        },
      "올림 · 누름 — 배지는 그대로, 감싼 것만": async (t) => {
        await t.open()
        const s = b("over-9")
        const a = [
          await t.rect(s),
          await t.css(s, "background-color"),
          await t.css(s, "color"),
        ]
        await t.$('[data-testid="over-9"] button').hover()
        await t.page.mouse.down()
        await t.wait(120)
        t.eq(
          [
            await t.rect(s),
            await t.css(s, "background-color"),
            await t.css(s, "color"),
          ],
          a,
          "그대로"
        )
        await t.page.mouse.up()
      },
      "헤더 320 — 옆 버튼의 터치 영역을 덮지 않음 · 배지를 눌러도 제 버튼 · 넘침 0":
        async (t) => {
          for (const w of [320, 360]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            t.eq(await t.overflow(), 0, `${w} 넘침`)
            const c = await t.rect(b("h-cart"))
            const f = await t.rect('[data-testid="h-filter"] button')
            t.ok(c.right <= f.x + 0.6, `${w} ${c.right} ≤ ${f.x}`)
            const own = await t.rect(b("h-filter"))
            await t.page.mouse.click(own.x + own.w / 2, own.y + own.h / 2)
            t.eq(await t.$("@pressed").textContent(), "1", `${w} 제 버튼`)
          }
        },
      "겹친 배지 — 배경색 2px 고리(크기 그대로) · 줄 안은 고리 없음 · 데모 찜 · 필터 버튼은 ghost(W2 D2 70)":
        async (t) => {
          for (const mode of ["light", "dark"]) {
            await t.open({ theme: "web", mode })
            for (const id of ["over-1", "over-100", "own-label", "own-id"]) {
              t.eq(
                await t.css(b(id), "box-shadow"),
                `${await t.token(b(id), "background")} 0px 0px 0px 2px`,
                `${mode} ${id} 고리`
              )
              t.eq((await t.rect(b(id))).h, 16, `${mode} ${id} 높이 그대로`)
            }
            t.eq(await t.css(b("in-9"), "box-shadow"), "none", `${mode} 줄 안`)
          }
          for (const id of ["own-label", "own-id"])
            t.eq(
              await t
                .$(`[data-testid="${id}"] :is(a, button)`)
                .getAttribute("data-variant"),
              "ghost",
              `${id} ghost`
            )
        },
      "axe — 겹친 이름 · 네 테마 대비": async (t) => {
        if (t.engine !== "chromium") return
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open({ theme, mode })
            t.eq(await axe(t.page), "", `${theme} ${mode}`)
          }
      },
      "강제 색상 — 숫자와 테두리가 보임": Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open()
          t.eq(await t.css(b("in-9"), "border-top-width"), "1px", "테두리")
          t.ok(
            (await t.css(b("in-9"), "color")) !==
              (await t.css(b("in-9"), "background-color")),
            "숫자"
          )
          t.eq((await t.rect(b("in-9"))).h, 20, "크기 그대로")
        },
        { context: { forcedColors: "active" } }
      ),
    },
  },
]
