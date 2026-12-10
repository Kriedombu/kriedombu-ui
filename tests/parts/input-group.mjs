// 109 InputGroup — 명세 109의 시험 줄과 유즈케이스 UC-109
import {
  axName,
  beforeHydration,
  checkStates,
  control,
  described,
  lefts,
} from "../input-tools.mjs"
import { WAIT_MS } from "../lib.mjs"

const active = (loc) => loc.evaluate((x) => x === document.activeElement)

export default {
  slug: "input-group",
  tests: {
    "05-사람 14 혼자 쓴 상자 — 안쪽 입력의 이름은 inputLabel · 칸 안과 같은 모양":
      async (t) => {
        await t.open()
        const inner = '[data-testid="alone"] input'
        t.eq(
          await t.$(inner).getAttribute("aria-label"),
          "상자 안 입력",
          "이름"
        )
        t.ok(
          await t
            .$(inner)
            .evaluate((el) => el.classList.contains("kui-input-inner")),
          "부품이 그린 입력"
        )
        t.eq(
          await t.css(inner, "padding-right"),
          "0px",
          "뒤 붙임 쪽 여백 0(data-before-affix)"
        )
      },
    "UC-109-01 상자 하나 32 · 40 · 48 · 한 줄 · 붙임 흐린 글 · 붙은 쪽 입력 여백 0 · 글 붙임을 누르면 초점":
      async (t) => {
        for (const [d, h, px] of [
          ["compact", 32, 8],
          ["regular", 40, 12],
          ["roomy", 48, 12],
        ]) {
          await t.open({ theme: "web", density: d })
          const box = '[data-testid="both"] .kui-box'
          t.eq((await t.rect(box)).h, h, `${d} 높이`)
          t.eq(
            await t.page
              .locator('[data-testid="both"] .kui-affix')
              .evaluateAll((a) =>
                a.map((x) => {
                  const s = getComputedStyle(x)
                  return [
                    s.color,
                    parseFloat(s.paddingLeft),
                    parseFloat(s.paddingRight),
                    s.fontSize,
                  ]
                })
              ),
            Array(2).fill([
              await t.token("@both", "muted"),
              px,
              px,
              d === "compact" ? "14px" : "16px",
            ]),
            `${d} 붙임`
          )
          const inner = '[data-testid="both"] .kui-input-inner'
          t.eq(
            [
              await t.css(inner, "padding-left"),
              await t.css(inner, "padding-right"),
              await t.css(inner, "border-top-width"),
              await t.css(inner, "background-color"),
            ],
            ["0px", "0px", "0px", "rgba(0, 0, 0, 0)"],
            `${d} 안쪽 입력`
          )
          // 견본 109 — 선 뒤로 글까지 --i-px
          const p = await t.rect(
            '[data-testid="both"] .kui-affix[data-side="prefix"]'
          )
          t.eq((await t.rect(inner)).x - p.right, px, `${d} 선과 글 사이`)
        }
        await t.$('[data-testid="both"] .kui-affix[data-side="suffix"]').click()
        t.ok(await active(control(t, "both")), "글 붙임을 누르면 초점")
        const box = '[data-testid="both"] .kui-box'
        t.eq(await t.css(box, "outline-width"), "2px", "고리는 상자")
        t.eq(
          await t.css('[data-testid="both"] .kui-input-inner', "outline-style"),
          "none",
          "안쪽에는 없음"
        )
      },
    "UC-109-02 앞 붙임은 이름에 · 뒤 붙임은 설명에 · 두 번 읽지 않음": async (
      t
    ) => {
      await t.open()
      const el = control(t, "both")
      t.ok(
        await t.page
          .getByRole("textbox", { name: "홈페이지 https://", exact: true })
          .first()
          .evaluate((x) => x.closest('[data-testid="both"]') !== null),
        "이름"
      )
      const name = await axName(t, el)
      if (name !== null) t.eq(name, "홈페이지 https://", "이름(브라우저)")
      t.eq(await described(el), "kg / 아래 글은 칸의 안쪽에 맞춥니다.", "설명")
      t.eq(
        await control(t, "aria").getAttribute("aria-label"),
        "https:// 홈페이지",
        "aria-label이면 앞에 이어 붙임"
      )
      t.eq(await described(control(t, "aria")), ".com", "뒤 붙임")
    },
    "UC-109-03 · 04 Tab 순서 · 단추를 눌러도 초점이 튀지 않음 · 24 · 처리 중 다시 나가지 않음":
      async (t) => {
        // 견본의 처리 중 0.8초(setTimeout) — 쥔 시계로. 실제 시간이면 부하에서 다시 누름이 처리 중이 끝난 뒤에 와 수가 늘었다(SLOWMO=1500 옛 꼴 「3 ≠ 1」)
        await t.openHeld()
        await control(t, "btn").focus()
        // 초점이 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 그림 틀에 굴림 — check:test-waits ⑪)
        await t.still(":focus", { frames: 3 })
        await t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
        const b = t.page.locator('[data-testid="apply"]')
        t.ok(await active(b), "단추")
        t.eq(
          await b.evaluate((x) => getComputedStyle(x).outlineOffset),
          "-2px",
          "고리는 안쪽"
        )
        const r = await b.boundingBox()
        t.ok(r.width >= 24 && r.height >= 24, "24")
        const box = await t.rect('[data-testid="btn"] .kui-box')
        t.ok(
          r.y >= box.y && r.y + r.height <= box.bottom + 0.5,
          "단추가 상자 안"
        )
        await t.page.keyboard.press("Enter")
        t.ok(await active(b), "누른 뒤에도 단추")
        await b.click({ force: true })
        await b.click({ force: true })
        t.eq(await t.$("@runs").textContent(), "1", "한 번만")
        await t.tick(800)
        await t.page.waitForSelector(
          '[data-testid="apply"]:not([data-pending])',
          {
            timeout: WAIT_MS,
          }
        )
        await t.dbl(b)
        t.eq(await t.$("@runs").textContent(), "2", "두 번 눌러도 한 번")
        t.ok(!(await active(control(t, "btn"))), "입력으로 튀지 않음")
      },
    "UC-109-05 상태와 겹침 — 상자 하나에": async (t) => {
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
    },
    "UC-109-06 · 05 20-34 긴 값 · 긴 붙임 — 넘침 0 · 붙임은 40%까지 말줄임 + 풍선 · 한 줄":
      async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          for (const id of ["long", "long-affix"]) {
            const box = await t.rect(`[data-testid="${id}"] .kui-box`)
            t.eq(box.h, 32, `${w} ${id} 한 줄`)
            const a = await t.page
              .locator(`[data-testid="${id}"] .kui-affix`)
              .evaluateAll((x) =>
                x.map((y) => {
                  const r = y.getBoundingClientRect()
                  return [r.left, r.right, r.width]
                })
              )
            t.ok(
              a[0][0] >= box.x && a[1][1] <= box.right,
              `${w} ${id} 붙임이 상자 안`
            )
            if (id === "long-affix")
              t.ok(
                a.every((x) => x[2] <= (box.w - 2) * 0.4 + 0.5),
                `${w} 40%`
              )
          }
        }
        await t.page.setViewportSize({ width: 1280, height: 900 })
        // 풍선 지연 200은 앱의 setTimeout — 쥔 시계로(실제 0.5초 뒤 한 번 보면 부하에서 지연 앞을 본다)
        await t.openHeld()
        const cut = t.page
          .locator('[data-testid="long-affix"] .kui-truncate')
          .first()
        await cut.hover()
        await t.tick(200)
        await t.page
          .locator('[data-slot="tooltip"]')
          .waitFor({ timeout: WAIT_MS })
        // 풍선이 들어오는 움직임이 끝날 때까지(뒤 자리 읽기가 그 사이 값을 재지 않게)
        await t.still('[data-slot="tooltip"]')
        t.ok(await t.page.locator('[data-slot="tooltip"]').isVisible(), "풍선")
        t.eq(
          (await t.rect('[data-testid="long"] .kui-affix[data-side="prefix"]'))
            .w,
          (await t.rect('[data-testid="both"] .kui-affix[data-side="prefix"]'))
            .w,
          "짧은 붙임은 줄지 않음"
        )
      },
    "UC-109-07 · 05 20-35 붙임 없음 · 앞만 · 뒤만 — 여백 · 아래 글은 칸의 안쪽":
      async (t) => {
        for (const [d, px] of [
          ["compact", "8px"],
          ["regular", "12px"],
          ["roomy", "12px"],
        ]) {
          await t.open({ density: d })
          const inner = (id) => `[data-testid="${id}"] .kui-input-inner`
          t.eq(await t.css(inner("prefix"), "padding-right"), px, `${d} 앞만`)
          t.eq(await t.css(inner("suffix"), "padding-left"), px, `${d} 뒤만`)
          for (const id of ["both", "prefix", "suffix", "none"]) {
            const l = await lefts(t, id)
            t.eq(l.note, l.text, `${d} ${id} 아래 글`)
          }
        }
      },
    "UC-109-08 붙기 전에 친 글이 남고 onChange 한 번": async (t) => {
      await beforeHydration(t, "input-group", async () => {
        await control(t, "early").click()
        await t.type("kriedombu")
      })
      t.eq(await t.$("@early-out").textContent(), "kriedombu|1", "알림")
    },
    "UC-109-09 밀도 · 다크를 바꿔도 값과 초점 · 강제 색에서 테두리": async (
      t
    ) => {
      await t.open()
      await control(t, "both").focus()
      // 초점이 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 그림 틀에 굴림 — check:test-waits ⑪)
      await t.still(":focus", { frames: 3 })
      await t.page.evaluate(() => {
        document.querySelector(".kui-scope").dataset.density = "roomy"
        document.querySelector(".kui-scope").dataset.theme = "dark"
      })
      t.eq((await t.rect('[data-testid="both"] .kui-box')).h, 48, "넉넉")
      t.eq(await control(t, "both").inputValue(), "kriedombu", "값")
      t.ok(await active(control(t, "both")), "초점")
      if (t.engine === "webkit") return
      await t.page.emulateMedia({ forcedColors: "active" })
      t.eq(
        await t.css('[data-testid="both"] .kui-box', "border-top-style"),
        "solid",
        "테두리"
      )
    },
  },
}
