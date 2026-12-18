// 3 IconButton — 명세 10의 테스트 케이스 · UC-3
import { WAIT_MS } from "../lib.mjs"
import { focusIs } from "../overlay-lib.mjs"
const tip = (t) => t.page.locator('[data-slot="tooltip"]')

export default {
  slug: "icon-button",
  tests: {
    "밀도마다 정사각(너비 = 높이) · 그림 16 · 작은 크기 28 이상": async (t) => {
      for (const [d, h, sm] of [
        ["compact", 32, 28],
        ["regular", 40, 32],
        ["roomy", 48, 40],
      ]) {
        await t.open({ density: d })
        for (const [id, size] of [
          ["@outline", h],
          ["@ghost", h],
          ["@sm", sm],
        ]) {
          const r = await t.rect(id)
          t.eq([r.w, r.h], [size, size], `${d} ${id}`)
        }
        const svg = await t.rect('[data-testid="outline"] svg')
        t.eq([svg.w, svg.h], [16, 16], `${d} 그림`)
      }
    },
    "기본 테두리 · 다크에서 선이 패널과 2.2 이상": async (t) => {
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.open({ theme, mode })
          t.eq(
            await t.css("@outline", "border-top-color"),
            await t.token("@outline", "control-line"),
            `${theme} ${mode} 선`
          )
          if (mode === "light") continue
          const ratio = await t.$("@outline").evaluate((el) => {
            const lum = (name) => {
              const d = document.createElement("i")
              d.style.color = `var(--${name})`
              el.append(d)
              const c = getComputedStyle(d)
                .color.match(/[\d.]+/g)
                .map(Number)
              d.remove()
              const f = (v) =>
                (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
              return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
            }
            return ["surface", "background"].map((n) => {
              const [a, b] = [lum("control-line"), lum(n)].sort((x, y) => y - x)
              return (a + 0.05) / (b + 0.05)
            })
          })
          t.ok(
            ratio.every((r) => r >= 2.19),
            `${theme} 다크 선 ${ratio}`
          )
        }
    },
    "마우스 — 200 앞에는 없고 뒤에 툴팁이 이름을 보임 · 자리를 가리지 않음":
      async (t) => {
        await t.open()
        // 나타난 때를 화면 안에서 측정한다(테스트 도구의 늦음을 빼고)
        await t.page.evaluate(() => {
          document.addEventListener(
            "pointerover",
            (e) => {
              if (e.target.closest?.('[data-testid="outline"]'))
                window.__t0 ??= performance.now()
            },
            true
          )
          new MutationObserver(() => {
            if (document.querySelector('[data-slot="tooltip"]'))
              window.__t1 ??= performance.now()
          }).observe(document.body, { childList: true, subtree: true })
        })
        await t.$("@outline").hover()
        await tip(t).waitFor()
        t.eq((await tip(t).innerText()).trim(), "수정", "툴팁 글")
        const ms = await t.page.evaluate(() => window.__t1 - window.__t0)
        t.ok(ms >= 195, `기다림 ${ms}`)
        await t.still('[data-slot="tooltip"]')
        const b = await t.rect("@outline")
        const r = await t.rect('[data-slot="tooltip"]')
        t.ok(
          r.bottom <= b.y + 0.5 ||
            r.y >= b.bottom - 0.5 ||
            r.right <= b.x + 0.5 ||
            r.x >= b.right - 0.5,
          "툴팁이 버튼을 가림"
        )
      },
    "누르면 한 번 · 올림과 누름에서 크기 그대로": async (t) => {
      await t.open()
      const a = await t.rect("@outline")
      await t.$("@outline").hover()
      t.eq(await t.rect("@outline"), a, "올림")
      await t.page.mouse.down()
      await t.wait(120)
      t.eq(await t.rect("@outline"), a, "누름")
      await t.page.mouse.up()
      t.eq(await t.$("@count").textContent(), "1", "누른 수")
    },
    "키보드 — Tab에 툴팁 · Esc에 툴팁만 닫힘 · Enter와 Space 한 번씩": async (
      t
    ) => {
      await t.open()
      await t.$("@ghost").focus()
      await t.page.keyboard.press("Shift+Tab")
      await t.page.keyboard.press("Shift+Tab")
      t.eq(await t.focused(), "outline", "포커스")
      await tip(t).waitFor()
      t.eq(await t.css("@outline", "outline-width"), "2px", "고리")
      t.eq(await t.css("@outline", "outline-offset"), "2px", "띄움")
      await t.page.keyboard.press("Escape")
      await tip(t).waitFor({ state: "detached" })
      await focusIs(t, "outline", "포커스 그대로")
      await t.page.keyboard.press("Enter")
      await t.page.keyboard.press("Space")
      await t.wait(50)
      t.eq(await t.$("@count").textContent(), "2", "실행")
    },
    "역할 button · 이름은 label · 그림은 읽히지 않음 · 툴팁으로 또 읽지 않음":
      async (t) => {
        await t.open()
        t.eq((await t.aria("@outline")).trim(), '- button "수정"', "나무")
        t.eq(
          await t
            .$('[data-testid="outline"] .kui-button-icon')
            .getAttribute("aria-hidden"),
          "true",
          "그림"
        )
        await t.$("@outline").hover()
        await tip(t).waitFor()
        t.eq(
          await t.$("@outline").getAttribute("aria-describedby"),
          null,
          "설명"
        )
      },
    "처리 중 — 다시 눌러도 한 번 · 이름에 처리 중 · 크기와 흐림 그대로 · 스피너 16":
      async (t) => {
        // 데모의 처리 흉내 1.5초(setTimeout) — 쥔 시계로(실제 1.9초 뒤에 「끝난 이름」을 읽으면 부하에서 타이머가 늦어 아직 처리 중이었다)
        await t.openHeld()
        const a = await t.rect("@pend")
        await t.$("@pend").click()
        await t.tick(80)
        await t.$("@pend").click({ force: true })
        await t.page.keyboard.press("Enter")
        t.eq(await t.$("@runs").textContent(), "1", "실행")
        t.eq(await t.rect("@pend"), a, "상자")
        t.eq(await t.css("@pend", "opacity"), "1", "흐림")
        t.ok(/삭제 — 처리 중/.test(await t.aria("@pend")), "이름")
        t.ok(/저장 — 저장 중/.test(await t.aria("@pend-label")), "앱의 글")
        t.ok(!/Loading/.test(await t.aria("@pend")), "Loading")
        const dot = await t.rect('[data-testid="pend"] .kui-busy-dot')
        const box = await t.rect("@pend")
        t.eq([dot.w, dot.h], [16, 16], "스피너")
        t.near(dot.x + 8, box.x + box.w / 2, 0.6, "가운데")
        t.eq(
          await t.css('[data-testid="pend"] .kui-button-icon', "opacity"),
          "0",
          "이미지 영역"
        )
        await t.tick(1900)
        await t.page
          .locator('[data-testid="pend"]:not([data-pending])')
          .waitFor({ timeout: WAIT_MS })
          .catch(() => {})
        t.eq((await t.aria("@pend")).trim(), '- button "삭제"', "끝난 이름")
      },
    "비활성 — 툴팁 없음 · 실행 0 · 0.5": async (t) => {
      await t.open()
      await t.$("@disabled").hover({ force: true })
      await t.wait(500)
      t.eq(await tip(t).count(), 0, "툴팁")
      await t.$("@disabled").click({ force: true })
      t.eq(await t.$("@count").textContent(), "0", "실행")
      t.eq(await t.css("@disabled", "opacity"), "0.5", "흐림")
    },
    "tooltip={false} — 올려도 포커스가 와도 툴팁 0 · 이름 그대로": async (
      t
    ) => {
      await t.open()
      await t.$("@no-tip").hover()
      await t.wait(400)
      t.eq(await tip(t).count(), 0, "올림")
      await t.page.mouse.move(0, 0)
      await t.$("@no-tip").focus()
      await t.page.keyboard.press("Tab")
      await t.page.keyboard.press("Shift+Tab")
      t.eq(await t.focused(), "no-tip", "포커스")
      await t.page.mouse.move(0, 0)
      await t.wait(400)
      t.eq(await tip(t).count(), 0, "포커스의 툴팁")
      t.ok(/더보기/.test(await t.aria("@no-tip")), "이름")
    },
    "긴 이름 — 360 · 320 오른쪽 끝에서 버튼 크기 그대로 · 넘침 0": async (
      t
    ) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 700 })
        await t.open()
        const a = await t.rect("@long")
        await t.$("@long").hover()
        await tip(t).waitFor()
        await t.still('[data-slot="tooltip"]')
        const b = await t.rect("@long")
        t.eq([b.w, b.h], [a.w, a.h], `${w} 크기`)
        t.eq(await t.overflow(), 0, `${w} 넘침`)
        const r = await t.rect('[data-slot="tooltip"]')
        t.ok(r.x >= -0.5 && r.right <= w + 0.5, `${w} 툴팁이 화면 밖`)
      }
    },
    "스코프에서 연 툴팁은 스코프의 밀도": async (t) => {
      await t.open({ density: "roomy" })
      await t.$("@outline").hover()
      await tip(t).waitFor()
      t.eq(await tip(t).getAttribute("data-density"), "roomy", "밀도")
      t.eq(await t.css('[data-slot="tooltip"]', "font-size"), "14px", "글")
    },
    "동작 줄이기 — 툴팁이 모션 없이": Object.assign(
      async (t) => {
        await t.open()
        await t.$("@outline").hover()
        await tip(t).waitFor()
        const d = await t.css('[data-slot="tooltip"]', "animation-duration")
        t.ok(!(parseFloat(d) > 0.02), `애니메이션 ${d}`)
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "강제 색상 — 테두리가 보임": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        t.eq(await t.css("@ghost", "border-top-width"), "1px", "너비")
        t.ok(
          (await t.css("@ghost", "border-top-color")) !==
            (await t.css("@ghost", "background-color")),
          "선과 바탕"
        )
      },
      { context: { forcedColors: "active" } }
    ),
  },
}
