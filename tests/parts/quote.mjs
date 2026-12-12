// 119 Quote — 명세 60의 테스트 줄 · UC-119 · 05 60-15
import { axe } from "../axe.mjs"

export default {
  slug: "quote",
  tests: {
    "왼쪽 줄 3 --lite · 안 여백 12 · 아래 줄 --x 보조 텍스트 위 4 · 링크는 둘레 글색 밑줄":
      async (t) => {
        for (const [d, x] of [
          ["compact", "12px"],
          ["roomy", "14px"],
        ]) {
          await t.open({ density: d })
          t.eq(await t.css("@link", "border-left-width"), "3px", "줄")
          t.eq(
            await t.css("@link", "border-left-color"),
            await t.token("@link", "lite"),
            "줄 색"
          )
          t.eq(await t.css("@link", "padding-left"), "12px", "안 여백")
          const f = '[data-testid="link"] footer'
          t.eq(await t.css(f, "font-size"), x, `${d} 아래 줄`)
          t.eq(
            await t.css(f, "color"),
            await t.token("@link", "muted"),
            "보조 텍스트"
          )
          t.eq(await t.css(f, "margin-top"), "4px", "위 4")
          const a = '[data-testid="link"] a'
          t.eq(await t.css(a, "color"), await t.css(f, "color"), "둘레 글색")
          t.eq(await t.css(a, "text-decoration-line"), "underline", "밑줄")
        }
      },
    "링크 — Tab · Enter로 그 자리 · onPress는 한 번 · 링크도 onPress도 없으면 글":
      async (t) => {
        await t.open()
        const a = t.page.locator('[data-testid="link"] a')
        await a.focus()
        await t.page.keyboard.press("Enter")
        await t.page.waitForFunction(() => location.hash === "#page-3")
        await t.page.locator('[data-testid="press"] button').focus()
        await t.page.keyboard.press("Enter")
        t.eq(await t.$("@opened").textContent(), "1", "onPress 한 번")
        t.eq(
          await t.page
            .locator('[data-testid="plain"] a, [data-testid="plain"] button')
            .count(),
          0,
          "글"
        )
        t.eq(
          await t.page
            .locator('[data-testid="press"] button')
            .evaluate((b) => getComputedStyle(b).textDecorationLine),
          "underline",
          "누르는 출처도 밑줄"
        )
      },
    "읽기 — blockquote · 출처가 본문 다음": async (t) => {
      await t.open()
      t.eq(await t.$("@link").evaluate((e) => e.tagName), "BLOCKQUOTE", "요소")
      const snap = await t.$("@link").ariaSnapshot()
      t.ok(snap.indexOf("열흘") < snap.indexOf("3페이지 원문 보기"), "차례")
    },
    "원문이 사라지면 — 글 흐림 · 링크 없음 · 이유 글(기본 quote.gone · 앱 goneText)":
      async (t) => {
        await t.open()
        t.eq(
          await t.css('[data-testid="gone"] .kui-quote-text', "color"),
          await t.token("@gone", "muted"),
          "흐림"
        )
        t.eq(
          await t.page.locator('[data-testid="gone"] a').count(),
          0,
          "링크 없음"
        )
        t.ok(
          (await t.$("@gone").textContent()).includes("원문이 삭제되었습니다."),
          "기본 글"
        )
        t.ok(
          (await t.$("@gone-own").textContent()).includes(
            "계약서가 새 버전으로"
          ),
          "앱의 글"
        )
      },
    "320 · 영문 60자 — 넘침 0 · 아래 줄 줄바꿈 · 링크 높이 24": async (t) => {
      await t.page.setViewportSize({ width: 320, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      t.ok((await t.rect('[data-testid="link"] a')).h >= 24, "24")
      t.eq(
        await t.css('[data-testid="long"] footer', "flex-wrap"),
        "wrap",
        "줄바꿈"
      )
    },
    "인쇄 — 글과 왼쪽 줄이 남고 링크는 글로": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(await t.css("@link", "border-left-width"), "3px", "줄")
      t.eq(
        await t.css('[data-testid="link"] a', "text-decoration-line"),
        "none",
        "글로"
      )
    },
    "강제 색상 — 왼쪽 줄이 보임": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        const c = await t.css("@link", "border-left-color")
        t.ok(
          c !== (await t.css("body", "background-color")) &&
            c !== "rgba(0, 0, 0, 0)",
          `줄 ${c}`
        )
      },
      { context: { forcedColors: "active" } }
    ),
    "axe — 네 테마": async (t) => {
      if (t.engine !== "chromium") return
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme, mode })
          t.eq(await axe(t.page), "", `${theme} ${mode}`)
        }
    },
  },
}
