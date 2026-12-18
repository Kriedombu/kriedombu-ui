// 11 ThemeToggle · ThemeMenu — 명세 10의 테스트 · UC-11
import { openReady } from "../lib.mjs"
import { focusIs } from "../overlay-lib.mjs"
const html = (t, n) =>
  t.page.evaluate((k) => document.documentElement.getAttribute(k), n)
const label = async (t, id) =>
  (
    await t.$(`[data-testid="${id}"] .kui-stable > :first-child`).innerText()
  ).trim()
/** 보이는 그림 — lucide 클래스 */
const icons = (page, id) =>
  page.evaluate((i) => {
    const root = document.querySelector(`[data-testid="${i}"]`)
    const own = root.querySelector(".kui-stable > :first-child") ?? root
    return [...own.querySelectorAll("svg")]
      .filter((s) => s.getBoundingClientRect().width > 0)
      .map((s) => s.getAttribute("class").match(/lucide-(moon|sun|monitor)/)[1])
  }, id)
const open = async (t, id) => {
  await t.$(`@${id}`).click()
  await t.page.getByRole("menu").waitFor()
  // 나타나는 모션이 끝나고 패널이 제자리에 멈춘 뒤(시각을 세지 않는다)
  await t.still('[role="menu"]')
}
const row = (t, name) => t.page.getByRole("menuitemradio", { name })
const closed = (t) => t.page.getByRole("menu").waitFor({ state: "detached" })
const dark = (t) =>
  t.page.waitForFunction(
    () => document.documentElement.dataset.theme === "dark"
  )

export default {
  slug: "theme-toggle",
  tests: {
    "토글 — 다크로 · 글과 이름이 될 모드로 · 너비 그대로 · 두 번이면 처음":
      async (t) => {
        await t.open()
        const a = await t.rect("@text")
        t.eq(await label(t, "text"), "다크 모드로 변경", "글")
        t.eq(
          (await t.aria("@text")).trim(),
          '- button "다크 모드로 변경"',
          "이름"
        )
        t.eq(await icons(t.page, "text"), ["moon"], "달")
        await t.$("@text").click()
        t.eq(await html(t, "data-theme"), "dark", "모드")
        t.eq(await label(t, "text"), "라이트 모드로 변경", "바뀐 글")
        t.eq(
          (await t.aria("@text")).trim(),
          '- button "라이트 모드로 변경"',
          "바뀐 이름"
        )
        t.eq(await icons(t.page, "text"), ["sun"], "해")
        t.eq((await t.rect("@text")).w, a.w, "너비")
        t.ok(
          /라이트 모드로 변경/.test(await t.aria("@icon")),
          "아이콘 variant 이름"
        )
        t.eq(await icons(t.page, "icon"), ["sun"], "아이콘 variant 그림")
        await t.$("@text").click()
        t.eq(await html(t, "data-theme"), "light", "처음")
      },
    "세 variant — 크기 · 한 줄은 줄 높이 · 아이콘 variant는 툴팁": async (
      t
    ) => {
      for (const [d, h, r] of [
        ["compact", 32, 40],
        ["regular", 40, 48],
        ["roomy", 48, 52],
      ]) {
        await t.open({ density: d })
        t.eq((await t.rect("@text")).h, h, `${d} 글`)
        const i = await t.rect("@icon")
        t.eq([i.w, i.h], [h, h], `${d} 아이콘`)
        const line = await t.rect("@row")
        t.eq([line.w, line.h], [288, r], `${d} 한 줄`)
      }
      await t.$("@icon").hover()
      const tip = t.page.locator('[data-slot="tooltip"]')
      await tip.waitFor()
      t.eq((await tip.innerText()).trim(), "다크 모드로 변경", "툴팁")
      await t.$("@row").click()
      t.eq(await html(t, "data-theme"), "dark", "한 줄 클릭")
    },
    "키보드 — 토글 Enter · Space": async (t) => {
      await t.open()
      await t.$("@text").focus()
      await t.page.keyboard.press("Enter")
      t.eq(await html(t, "data-theme"), "dark", "Enter")
      await t.page.keyboard.press("Space")
      t.eq(await html(t, "data-theme"), "light", "Space")
    },
    "메뉴 — 세 항목(아이콘 + 글) · 지금 것만 checked · 오른쪽 체크 + 굵게 · 누르면 바뀌고 닫힘":
      async (t) => {
        await t.open()
        t.ok(
          /button "화면 모드: 시스템 설정"/.test(await t.aria("@menu")),
          "버튼 이름"
        )
        t.eq(await icons(t.page, "menu"), ["monitor"], "모니터")
        await open(t, "menu")
        t.eq(await t.page.getByRole("menuitemradio").count(), 3, "세 항목")
        for (const [n, on] of [
          ["시스템 설정", "true"],
          ["라이트", "false"],
          ["다크", "false"],
        ]) {
          const r = row(t, n)
          t.eq(await r.getAttribute("aria-checked"), on, n)
          t.eq(await r.locator(".kui-menu-icon svg").count(), 1, `${n} 그림`)
          t.eq(
            await r.locator(".kui-menu-check").count(),
            on === "true" ? 1 : 0,
            `${n} 체크`
          )
        }
        const sel = row(t, "시스템 설정")
        t.eq(
          await sel
            .locator(".kui-menu-label")
            .evaluate((e) => getComputedStyle(e).fontWeight),
          "600",
          "굵게"
        )
        const c = await sel.locator(".kui-menu-check").boundingBox()
        const l = await sel.locator(".kui-menu-label").boundingBox()
        t.ok(c.x >= l.x + l.width - 1, "체크는 오른쪽")
        await row(t, "다크").click()
        await closed(t)
        await dark(t)
        t.eq(await html(t, "data-theme-mode"), "dark", "모드")
        t.ok(/화면 모드: 다크/.test(await t.aria("@menu")), "이름")
        t.eq(await icons(t.page, "menu"), ["moon"], "달")
        await open(t, "menu")
        t.eq(await row(t, "다크").getAttribute("aria-checked"), "true", "체크")
      },
    "메뉴 — 키보드로 열고 ↑ ↓ Home End · Enter로 바꿈 · 포커스는 버튼으로":
      async (t) => {
        for (const key of ["Enter", "Space"]) {
          await t.open()
          await t.$("@menu").focus()
          await t.page.keyboard.press(key)
          await t.page.getByRole("menu").waitFor()
          await t.wait(300)
          const at = () =>
            t.page.evaluate(() => document.activeElement.textContent.trim())
          for (const [k, want] of [
            ["End", "다크"],
            ["Home", "시스템 설정"],
            ["ArrowDown", "라이트"],
            ["ArrowUp", "시스템 설정"],
            ["End", "다크"],
          ]) {
            await t.page.keyboard.press(k)
            t.eq(await at(), want, `${key} ${k}`)
          }
          await t.page.keyboard.press("Enter")
          await closed(t)
          await dark(t)
          await t.wait(250)
          await focusIs(t, "menu", "포커스")
          await t.page.evaluate(() => localStorage.clear())
        }
      },
    "메뉴 — Esc는 안 바꾸고 닫힘 · 포커스가 버튼으로": async (t) => {
      await t.open()
      await t.$("@menu").focus()
      await t.page.keyboard.press("Enter")
      await t.page.getByRole("menu").waitFor()
      await t.wait(300)
      await t.page.keyboard.press("End")
      await t.page.keyboard.press("Escape")
      await closed(t)
      await t.wait(250)
      t.eq(await html(t, "data-theme"), "light", "모드")
      await focusIs(t, "menu", "포커스")
    },
    "메뉴 버튼에는 툴팁이 겹치지 않음": async (t) => {
      await t.open()
      await t.$("@menu").hover()
      await t.wait(500)
      t.eq(await t.page.locator('[data-slot="tooltip"]').count(), 0, "툴팁")
    },
    "첫 렌더 — 다크를 저장한 뒤 하이드레이션 전에도 맞는 그림 · 붙은 뒤도 같음":
      async (t, { ctx }) => {
        await t.open()
        await t.page.evaluate(() =>
          localStorage.setItem("kui-sample-theme", "dark")
        )
        // 스크립트 파일을 막아 붙지 않은 그림을 본다
        const raw = await ctx.newPage()
        await raw.route("**/_next/static/**/*.js*", (r) => r.abort())
        // 하이드레이션 전: 스크립트 파일을 막아 붙지 않은 그림을 본다
        await raw.goto(`${t.base}/parts/theme-toggle`, {
          waitUntil: "domcontentloaded",
        })
        await raw.waitForTimeout(400)
        const before = {}
        for (const id of ["text", "icon", "row", "menu"])
          before[id] = await icons(raw, id)
        t.eq(
          before,
          { text: ["sun"], icon: ["sun"], row: ["sun"], menu: ["moon"] },
          "하이드레이션 전"
        )
        await raw.close()
        await t.open()
        for (const id of ["text", "icon", "row", "menu"])
          t.eq(await icons(t.page, id), before[id], `붙은 뒤 ${id}`)
        t.eq(await label(t, "text"), "라이트 모드로 변경", "붙은 뒤 글")
        t.ok(/화면 모드: 다크/.test(await t.aria("@menu")), "붙은 뒤 이름")
      },
    "시스템 — 기기 설정을 따라감 · 체크는 시스템 설정 그대로": async (t) => {
      await t.page.emulateMedia({ colorScheme: "light" })
      await t.open()
      t.eq(await html(t, "data-theme"), "light", "라이트")
      await t.page.emulateMedia({ colorScheme: "dark" })
      await dark(t)
      t.eq(await label(t, "text"), "라이트 모드로 변경", "글")
      t.eq(await icons(t.page, "menu"), ["monitor"], "모니터")
      await open(t, "menu")
      t.eq(
        await row(t, "시스템 설정").getAttribute("aria-checked"),
        "true",
        "체크"
      )
    },
    "다른 탭에서 고른 것이 반영": async (t, { ctx }) => {
      await t.open()
      const other = await ctx.newPage()
      // 하이드레이션될 때까지(800ms 쉼은 부하에서 하이드레이션 전에 눌러 클릭이 헛돌았다 — check:test-waits ⑰)
      await openReady(other, `${t.base}/parts/theme-toggle`)
      await other.locator('[data-testid="text"]').click()
      await dark(t)
      t.eq(await label(t, "text"), "라이트 모드로 변경", "글")
      t.ok(/화면 모드: 다크/.test(await t.aria("@menu")), "이름")
    },
    "제어됨 — 앱이 바꿔야 바뀜 · 문서 모드는 그대로 · 그림은 그 값": async (
      t
    ) => {
      await t.open()
      await t.$("@stuck").click()
      t.eq(await label(t, "stuck"), "다크 모드로 변경", "그대로")
      t.eq(await t.$("@asked").textContent(), "dark", "알림")
      t.eq(await html(t, "data-theme"), "light", "문서")
      await t.$("@controlled").click()
      t.eq(await label(t, "controlled"), "라이트 모드로 변경", "바뀜")
      t.eq(await icons(t.page, "controlled"), ["sun"], "그림")
      t.eq(await html(t, "data-theme"), "light", "문서 그대로")
      await open(t, "menu-controlled")
      await row(t, "시스템 설정").click()
      await closed(t)
      await t.page.waitForFunction(
        () =>
          document.querySelector('[data-testid="mode"]').textContent ===
          "system"
      )
      t.eq(await icons(t.page, "menu-controlled"), ["monitor"], "메뉴 그림")
    },
    "보일 항목을 정함 · 변형": async (t) => {
      await t.open()
      t.eq(
        await t.css("@menu-outline", "border-top-color"),
        await t.token("@menu-outline", "control-line"),
        "테두리"
      )
      await open(t, "menu-two")
      t.eq(await t.page.getByRole("menuitemradio").count(), 2, "두 항목")
    },
    "패널 너비 208 이상 320 · 90vw 이하 · 넘침 0(1280 · 360 · 320) · 넉넉 스코프는 넉넉":
      async (t) => {
        for (const w of [1280, 360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          await open(t, "menu-edge")
          await t.wait(300)
          const r = await t.rect(".kui-menu-popover")
          t.ok(r.w >= 208 && r.w <= Math.min(320, w * 0.9), `${w} 너비 ${r.w}`)
          t.ok(r.x >= 0 && r.right <= w, `${w} 위치`)
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          await t.page.keyboard.press("Escape")
          await closed(t)
        }
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open()
        await open(t, "menu-roomy")
        await t.wait(300)
        t.eq(
          await t.$(".kui-menu-popover").getAttribute("data-density"),
          "roomy",
          "밀도"
        )
        t.ok((await t.rect('[role="menuitemradio"]')).h >= 48, "항목 높이")
      },
    "동작 줄이기 · 강제 색상 — 체크가 보임": Object.assign(
      async (t) => {
        await t.open()
        await open(t, "menu")
        t.ok(await t.$(".kui-menu-check").isVisible(), "체크")
        const d = await t.css(".kui-menu-popover", "animation-duration")
        t.ok(!(parseFloat(d) > 0.02), `애니메이션 ${d}`)
      },
      { context: { reducedMotion: "reduce", forcedColors: "active" } }
    ),
  },
}
