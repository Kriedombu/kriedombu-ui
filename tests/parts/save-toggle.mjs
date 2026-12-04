// 6 SaveToggle — 명세 10의 시험 줄 · UC-6
const btn = (id) => `[data-testid="${id}"] button`
const pressed = (t, id) => t.$(btn(id)).getAttribute("aria-pressed")

export default {
  slug: "save-toggle",
  tests: {
    "켬 · 끔 — 글과 이름은 「찜하기」 그대로 · 하트만 · onChange 한 번 · 폭 그대로":
      async (t) => {
        await t.open()
        const a = await t.rect(btn("off"))
        t.eq((await t.aria(btn("off"))).trim(), '- button "찜하기"', "이름")
        t.eq(
          await t.$(`${btn("off")} svg`).getAttribute("fill"),
          "none",
          "빈 하트"
        )
        await t.$(btn("off")).click()
        t.eq(await pressed(t, "off"), "true", "켬")
        t.eq(
          await t.$(`${btn("off")} svg`).getAttribute("fill"),
          "currentColor",
          "찬 하트"
        )
        t.eq(
          (await t.aria(btn("off"))).trim(),
          '- button "찜하기" [pressed]',
          "켠 이름"
        )
        t.eq(await t.rect(btn("off")), a, "상자")
        t.eq(await t.$("@log").textContent(), "true", "onChange")
        await t.$(btn("off")).click()
        t.eq(await t.$("@log").textContent(), "true,false", "끔")
        t.eq(await t.rect(btn("off")), a, "끈 상자")
      },
    "색 — 바탕 surface · 선 lite → sel-border · 올림 press · 하트 link · 하트가 판과 3:1":
      async (t) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.mouse.move(0, 0)
            await t.open({ theme, mode })
            const at = `${theme} ${mode}`
            const c = (id, p) => t.css(btn(id), p)
            const k = (id, n) => t.token(btn(id), n)
            for (const [id, line] of [
              ["off", "lite"],
              ["on", "sel-border"],
            ]) {
              t.eq(
                await c(id, "background-color"),
                await k(id, "surface"),
                `${at} ${id} 바탕`
              )
              t.eq(
                await c(id, "border-top-color"),
                await k(id, line),
                `${at} ${id} 선`
              )
              t.eq(
                await t.css(`${btn(id)} .kui-save-heart`, "color"),
                await k(id, "link"),
                `${at} ${id} 하트`
              )
            }
            const ratio = await t.$(btn("on")).evaluate((el) => {
              const lum = (v) => {
                const [r, g, b] = v.match(/[\d.]+/g).map((x) => {
                  const n = x / 255
                  return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
                })
                return 0.2126 * r + 0.7152 * g + 0.0722 * b
              }
              const a = lum(
                getComputedStyle(el.querySelector(".kui-save-heart")).color
              )
              const b = lum(getComputedStyle(el).backgroundColor)
              return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
            })
            t.ok(ratio >= 3, `${at} 하트 대비 ${ratio}`)
            await t.$(btn("off")).hover()
            await t.wait(250)
            t.eq(
              await c("off", "background-color"),
              await k("off", "press"),
              `${at} 올림`
            )
          }
      },
    "여럿 — 이름에 대상 · 보이는 글을 담음": async (t) => {
      await t.open()
      t.ok(
        /^- button "이중골 택배 박스 찜하기"/.test(await t.aria(btn("item"))),
        "이름"
      )
      t.eq((await t.$(btn("item")).innerText()).trim(), "찜하기", "보이는 글")
    },
    "키보드 — Enter · Space · 초점 고리 · 누른 뒤 초점 그대로": async (t) => {
      await t.open()
      await t.$(btn("on")).focus()
      await t.page.keyboard.press("Shift+Tab")
      t.eq(await t.css(btn("off"), "outline-width"), "2px", "고리")
      await t.page.keyboard.press("Enter")
      t.eq(await pressed(t, "off"), "true", "Enter")
      await t.page.keyboard.press("Space")
      t.eq(await pressed(t, "off"), "false", "Space")
      t.ok(
        await t.$(btn("off")).evaluate((e) => e === document.activeElement),
        "초점"
      )
    },
    "손님 — 안 바뀜 · onChange 0 · 안내가 status에 한 번 · 누르기 전 높이 0":
      async (t) => {
        await t.open()
        const status = t.$('[data-testid="guest"] [role="status"]')
        const h = () => status.evaluate((e) => e.getBoundingClientRect().height)
        t.eq(await h(), 0, "앞 높이")
        await t.$(btn("guest")).click()
        t.eq(await pressed(t, "guest"), "false", "그대로")
        t.ok(/로그인하면/.test(await status.innerText()), "안내")
        t.eq(await status.getByRole("link").count(), 1, "링크")
        await t.$(btn("guest")).click()
        t.eq(await status.getByRole("link").count(), 1, "두 번째")
        t.eq(await t.$("@guest-count").textContent(), "0", "onChange")
        t.eq(
          await t.$(`${btn("guest")} svg`).getAttribute("fill"),
          "none",
          "하트"
        )
      },
    "처음부터 켜짐 — 서버 글부터 찬 하트": Object.assign(
      async (t) => {
        // 붙기 전 읽기: 서버가 그린 글 · 값만 읽는다(누름 · 표시 없음)
        await t.page.goto(`${t.base}/parts/save-toggle`)
        t.eq(await pressed(t, "on"), "true", "aria-pressed")
        t.eq(
          await t.$(`${btn("on")} svg`).getAttribute("fill"),
          "currentColor",
          "찬 하트"
        )
      },
      { context: { javaScriptEnabled: false } }
    ),
    "실패 — 바로 바뀌고 앱이 되살림": async (t) => {
      await t.open()
      // 켜졌다가 꺼진 것을 화면 안에서 적는다
      await t.page.evaluate((s) => {
        window.__states = []
        const el = document.querySelector(s)
        new MutationObserver(() =>
          window.__states.push(el.getAttribute("aria-pressed"))
        ).observe(el, { attributes: true, attributeFilter: ["aria-pressed"] })
      }, btn("fails"))
      await t.$(btn("fails")).click()
      await t.page.waitForFunction(() => window.__states.length >= 2)
      t.eq(
        await t.page.evaluate(() => window.__states),
        ["true", "false"],
        "바로 · 되살림"
      )
    },
    "실패 — 빠르게 두 번 눌러도 앞 되돌림이 지워져 저장된 값(꺼짐)으로 끝남(W2 D2 6)":
      async (t) => {
        // 견본의 0.4초를 시험이 옮긴다 — 두 번째 누름이 앞 되돌림보다 먼저 오게(부하와 상관없이).
        // 심기만 한 시계는 실제 시간을 따라 흐른다 — 열고 멈추는 t.openHeld로(check:test-waits ⑬)
        await t.openHeld()
        await t.$(btn("fails")).click()
        await t.$(btn("fails")).click()
        t.eq(await pressed(t, "fails"), "false", "두 번째 누름은 바로 꺼짐")
        await t.page.clock.runFor(1000)
        t.eq(await pressed(t, "fails"), "false", "되돌림 뒤 저장된 값")
        await t.$(btn("fails")).click()
        t.eq(await pressed(t, "fails"), "true", "다시 누르면 바로 켜짐")
        await t.page.clock.runFor(1000)
        t.eq(await pressed(t, "fails"), "false", "한 번 되돌아감")
      },
    "절 머리의 설명 — 조절됨 · 긴 대상이 무엇을 보이는지": async (t) => {
      await t.open()
      t.ok(
        /저장 실패를 흉내 냄 — 켜졌다가 0\.4초 뒤 되돌아감/.test(
          await t.$('[data-demo="states"]').innerText()
        ),
        "조절됨"
      )
      t.ok(
        /대상 이름이 60자/.test(await t.$('[data-demo="long"]').innerText()),
        "긴 대상"
      )
    },
    "잠금 · 비활성 — onChange 0 · 잠금은 흐리지 않음": async (t) => {
      await t.open()
      await t.$(btn("pending")).click({ force: true })
      await t.$(btn("pending")).focus()
      await t.page.keyboard.press("Enter")
      t.eq(await pressed(t, "pending"), "false", "잠금")
      t.eq(
        await t.$(btn("pending")).getAttribute("aria-disabled"),
        "true",
        "aria-disabled"
      )
      t.eq(await t.css(btn("pending"), "opacity"), "1", "흐림 없음")
      await t.$(btn("disabled")).click({ force: true })
      t.eq(await t.css(btn("disabled"), "opacity"), "0.5", "비활성")
      t.eq(await t.$("@locked").textContent(), "0", "onChange")
    },
    "카드 안 360 · 320 — 넘침 0 · 눌리는 자리 24 이상": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w}`)
        const r = await t.rect(btn("card"))
        t.ok(r.h >= 24 && r.w >= 24, "자리")
      }
    },
    "밀도마다 높이": async (t) => {
      for (const [d, h] of [
        ["compact", 32],
        ["regular", 40],
        ["roomy", 48],
      ]) {
        await t.open({ density: d })
        t.eq((await t.rect(btn("off"))).h, h, d)
      }
    },
    "강제 색 — 켜짐이 2px 테두리 · 폭 같음": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        t.eq(await t.css(btn("on"), "border-top-width"), "2px", "켜짐")
        t.eq(await t.css(btn("off"), "border-top-width"), "1px", "꺼짐")
        t.eq((await t.rect(btn("on"))).w, (await t.rect(btn("off"))).w, "폭")
      },
      { context: { forcedColors: "active" } }
    ),
  },
}
