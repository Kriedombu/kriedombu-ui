// 112 Code · Kbd — 명세 60의 테스트 케이스 · UC-112 · 05 60-13
import { axe } from "../axe.mjs"

export default {
  slug: "code-kbd",
  tests: {
    "Code — code 요소 · 고정폭 · 둘레 글 크기 · 바탕 없음": async (t) => {
      for (const d of ["compact", "roomy"]) {
        await t.open({ density: d })
        t.eq(await t.$("@code").evaluate((e) => e.tagName), "CODE", "요소")
        t.eq(
          await t.css("@code", "font-size"),
          await t.css("@para", "font-size"),
          `${d} 크기`
        )
        t.ok(
          /mono|Menlo|Consolas|SFMono/i.test(
            await t.css("@code", "font-family")
          ),
          "고정폭"
        )
        t.eq(
          await t.css("@code", "background-color"),
          "rgba(0, 0, 0, 0)",
          "바탕 없음"
        )
        const w = await t.page.evaluate(() => {
          const c = document.querySelector('[data-testid="code"]')
          const a = document.createElement("span")
          const b = document.createElement("span")
          a.textContent = "iiii"
          b.textContent = "MMMM"
          c.append(a, b)
          const r = [
            a.getBoundingClientRect().width,
            b.getBoundingClientRect().width,
          ]
          a.remove()
          b.remove()
          return r
        })
        t.near(w[0], w[1], 0.5, "고정폭 글자 너비")
      }
    },
    "isKorean — 빈칸이 고정폭 빈칸보다 좁음 · 글자끼리 겹치지 않음": async (
      t
    ) => {
      await t.open()
      t.eq(
        await t.css("@ko-tight", "word-spacing"),
        await t.page.evaluate(() => {
          const el = document.querySelector('[data-testid="ko-tight"]')
          return `${-0.32 * parseFloat(getComputedStyle(el).fontSize)}px`
        }),
        "word-spacing"
      )
      t.ok((await t.rect("@ko-tight")).w < (await t.rect("@ko")).w, "좁음")
      // 빈칸 양옆 글자 사이 — 좁힌 빈칸이 글자를 겹치게 하지 않는다
      const gaps = await t.$("@ko-tight").evaluate((el) => {
        const r = document.createRange()
        const text = el.firstChild
        const box = (i) => {
          r.setStart(text, i)
          r.setEnd(text, i + 1)
          return r.getBoundingClientRect()
        }
        const out = []
        for (let i = 1; i < text.length - 1; i++)
          if (text.data[i] === " ") out.push(box(i + 1).left - box(i - 1).right)
        return out
      })
      t.ok(gaps.length === 2 && gaps.every((g) => g > 0), `겹침 ${gaps}`)
    },
    "Kbd — kbd 요소 · 높이 24 · 좌우 8 · 14/500 --muted · 바탕 --default · radius --ch-r · 1px 투명 테두리":
      async (t) => {
        for (const [d, r] of [
          ["compact", "3px"],
          ["regular", "4px"],
        ]) {
          await t.open({ density: d, radius: "base" })
          t.eq(await t.$("@esc").evaluate((e) => e.tagName), "KBD", "요소")
          t.eq((await t.rect("@esc")).h, 24, "높이")
          t.eq(await t.css("@esc", "padding-left"), "8px", "좌우")
          // HeroUI 기본 빈칸(word-spacing -0.25rem) — 데모 「⌘ K」 너비 38(스크린샷 비교 2026-11-28 · 오버라이드하면 너비 +4)
          t.eq(await t.css("@cmd", "word-spacing"), "-4px", "빈칸")
          t.eq(
            [
              await t.css("@esc", "font-size"),
              await t.css("@esc", "font-weight"),
            ],
            ["14px", "500"],
            "글"
          )
          t.eq(
            await t.css("@esc", "color"),
            await t.token("@esc", "muted"),
            "글색"
          )
          t.eq(
            await t.css("@esc", "background-color"),
            await t.token("@esc", "default"),
            "바탕"
          )
          t.eq(await t.css("@esc", "border-top-left-radius"), r, `${d} radius`)
          t.eq(
            [
              await t.css("@esc", "border-top-width"),
              await t.css("@esc", "border-top-color"),
            ],
            ["1px", "rgba(0, 0, 0, 0)"],
            "투명 테두리"
          )
        }
      },
    "읽기 — 키 이름이 글로": async (t) => {
      await t.open()
      t.ok((await t.$("@esc").ariaSnapshot()).includes("Esc"), "Esc")
    },
    "360 · 60자 코드 — 넘침 0": async (t) => {
      await t.page.setViewportSize({ width: 360, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      t.ok((await t.rect("@long-en")).right <= 360, "영문")
    },
    "강제 색상 — Kbd 테두리가 보여 둘레 글과 갈림": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        const bc = await t.css("@esc", "border-top-color")
        const bg = await t.css("body", "background-color")
        t.ok(bc !== "rgba(0, 0, 0, 0)" && bc !== bg, `테두리 ${bc}`)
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
