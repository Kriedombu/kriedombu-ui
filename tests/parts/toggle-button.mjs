// 5 ToggleButton — 명세 10의 테스트 · UC-5
const pressed = (t, id) => t.$(id).getAttribute("aria-pressed")

export default {
  slug: "toggle-button",
  tests: {
    "누를 때마다 aria-pressed와 onChange · 빠르게 두 번이면 처음": async (
      t
    ) => {
      await t.open()
      t.eq(await pressed(t, "@off"), "false", "처음")
      await t.$("@off").click()
      t.eq(await pressed(t, "@off"), "true", "켬")
      await t.$("@off").click()
      t.eq(await t.$("@log").textContent(), "true,false", "onChange")
      // 시계무관: 누를 때마다 켜고 끈다(처리 중 · 타이머 없음) — 두 번이면 처음 상태 · 사이와 무관
      await t.dbl(t.$("@off"))
      t.eq(await pressed(t, "@off"), "false", "두 번")
      t.eq(await t.$("@log").textContent(), "true,false,true,false", "네 번")
    },
    "켜고 끄고 올리고 눌러도 너비 · 높이 그대로": async (t) => {
      await t.open()
      for (const id of ["@off", "@icon-text", "@icon"]) {
        const a = await t.rect(id)
        await t.$(id).hover()
        t.eq(await t.rect(id), a, `${id} 올림`)
        await t.page.mouse.down()
        await t.wait(120)
        t.eq(await t.rect(id), a, `${id} 누름`)
        t.eq(await t.css(id, "scale"), "none", `${id} scale`)
        await t.page.mouse.up()
        t.eq(await t.rect(id), a, `${id} 켬`)
      }
    },
    "색 — 평소 default · 올림 hover · 켜짐 sel + 선 sel-border · 켠 채 올림은 sel":
      async (t) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.mouse.move(0, 0)
            await t.open({ theme, mode })
            const at = `${theme} ${mode}`
            const bg = (id) => t.css(id, "background-color")
            t.eq(
              await bg("@off"),
              await t.token("@off", "default"),
              `${at} 평소`
            )
            await t.$("@off").hover()
            await t.wait(250)
            t.eq(await bg("@off"), await t.token("@off", "hover"), `${at} 올림`)
            t.eq(await bg("@on"), await t.token("@on", "sel"), `${at} 켜짐`)
            t.eq(
              await t.css("@on", "border-top-color"),
              await t.token("@on", "sel-border"),
              `${at} 선`
            )
            t.eq(
              await t.css("@on", "color"),
              await t.token("@on", "foreground"),
              `${at} 글`
            )
            await t.$("@on").hover()
            await t.wait(250)
            t.eq(await bg("@on"), await t.token("@on", "sel"), `${at} 켠 올림`)
          }
      },
    "밀도마다 높이 · 그림만은 정사각": async (t) => {
      for (const [d, h] of [
        ["compact", 32],
        ["regular", 40],
        ["roomy", 48],
      ]) {
        await t.open({ density: d })
        t.eq((await t.rect("@on")).h, h, d)
        const r = await t.rect("@icon")
        t.eq([r.w, r.h], [h, h], `${d} 그림만`)
      }
    },
    "키보드 — Enter · Space가 한 번씩 뒤집음 · Tab은 하나씩 · 방향키는 옮기지 않음 · 포커스 링":
      async (t) => {
        await t.open()
        await t.$("@off").focus()
        await t.page.keyboard.press("Shift+Tab")
        t.eq(await t.focused(), "on", "첫째")
        t.eq(await t.css("@on", "outline-width"), "2px", "고리")
        t.eq(await t.css("@on", "outline-offset"), "2px", "띄움")
        t.eq(
          await t.css("@on", "border-top-color"),
          await t.token("@on", "sel-border"),
          "포커스에서도 선"
        )
        await t.page.keyboard.press("ArrowRight")
        t.eq(await t.focused(), "on", "방향키")
        await t.page.keyboard.press("Enter")
        t.eq(await pressed(t, "@on"), "false", "Enter")
        await t.page.keyboard.press("Space")
        t.eq(await pressed(t, "@on"), "true", "Space")
        await t.page.keyboard.press("Tab")
        t.eq(await t.focused(), "off", "둘째")
      },
    "이름은 켜져도 그대로": async (t) => {
      await t.open()
      t.eq((await t.aria("@on")).trim(), '- button "굵게" [pressed]', "켜짐")
      await t.$("@on").click()
      t.eq((await t.aria("@on")).trim(), '- button "굵게"', "꺼짐")
    },
    "제어됨 — 앱이 바꿔야 켜짐": async (t) => {
      await t.open()
      await t.$("@controlled").click()
      t.eq(await pressed(t, "@controlled"), "true", "바꿈")
      await t.$("@stuck").click()
      t.eq(await pressed(t, "@stuck"), "false", "안 바꿈")
      t.eq(await t.$("@tries").textContent(), "1", "불림")
    },
    "그림만 — 툴팁과 이름": async (t) => {
      await t.open()
      await t.$("@icon").hover()
      const tip = t.page.locator('[data-slot="tooltip"]')
      await tip.waitFor()
      t.eq((await tip.innerText()).trim(), "굵게", "툴팁")
      t.ok(/button "굵게"/.test(await t.aria("@icon")), "이름")
    },
    "비활성 — onChange 0 · 0.5": async (t) => {
      await t.open()
      await t.$("@disabled").click({ force: true })
      t.eq(await t.$("@tries").textContent(), "0", "onChange")
      t.eq(await t.css("@disabled", "opacity"), "0.5", "흐림")
    },
    "긴 글 — 360 · 320 넘침 0": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w}`)
      }
    },
    "강제 색상 — 켜짐이 2px 테두리 · 크기 그대로": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        const a = await t.rect("@off")
        t.eq(await t.css("@off", "border-top-width"), "1px", "꺼짐")
        await t.$("@off").click()
        t.eq(await t.css("@off", "border-top-width"), "2px", "켜짐")
        t.eq(await t.size("@off"), t.sizeOf(a), "크기")
      },
      { context: { forcedColors: "active" } }
    ),
    "동작 줄이기 — 전환 0": Object.assign(
      async (t) => {
        await t.open()
        const d = await t.css("@off", "transition-duration")
        t.ok(
          d.split(",").every((x) => parseFloat(x) < 0.02),
          d
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
  },
}
