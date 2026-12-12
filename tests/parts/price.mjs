// 84 Price — 명세 60의 테스트 줄 · UC-84
import { axe } from "../axe.mjs"

export default {
  slug: "price",
  tests: {
    "md — 금액 --b 700 숫자 너비 · 보조 --x 보조 텍스트 · 사이 8(밀도 셋)":
      async (t) => {
        for (const [d, b, x] of [
          ["compact", "14px", "12px"],
          ["regular", "16px", "14px"],
          ["roomy", "16px", "14px"],
        ]) {
          await t.open({ density: d })
          const v = '[data-testid="md"] .kui-price-value'
          const n = '[data-testid="md"] .kui-price-note'
          t.eq(await t.css(v, "font-size"), b, `${d} 금액`)
          t.eq(await t.css(v, "font-weight"), "700", "굵기")
          t.eq(
            await t.css(v, "font-variant-numeric"),
            "tabular-nums",
            "숫자 너비"
          )
          t.eq(await t.css(n, "font-size"), x, `${d} 보조`)
          t.eq(
            await t.css(n, "color"),
            await t.token("@md", "muted"),
            "보조 텍스트"
          )
          t.near((await t.rect(n)).x - (await t.rect(v)).right, 8, 1, "사이")
        }
      },
    "lg · 라벨 — 금액 --t · 라벨 --x 보조 텍스트(강조색 아님)": async (t) => {
      for (const [d, tt] of [
        ["compact", "20px"],
        ["regular", "24px"],
        ["roomy", "28px"],
      ]) {
        await t.open({ density: d })
        t.eq(
          await t.css('[data-testid="lg"] .kui-price-value', "font-size"),
          tt,
          `${d} 금액`
        )
        const l = '[data-testid="lg"] .kui-price-label'
        t.eq(await t.css(l, "color"), await t.token("@lg", "muted"), "라벨 색")
        t.ok(
          (await t.css(l, "color")) !== (await t.token("@lg", "accent")),
          "강조색 아님"
        )
        t.ok(
          (await t.rect(l)).bottom <=
            (await t.rect('[data-testid="lg"] .kui-price-value')).y + 0.5,
          "금액 위"
        )
      }
    },
    "읽기 — 라벨 → 금액 → 보조 차례 · 취소선 없음": async (t) => {
      await t.open()
      t.eq(
        (await t.$("@lg").textContent()).replace(/\s+/g, " "),
        "우리 회사 가격14,500원 25개 묶음 · 개당 580원",
        "차례"
      )
      t.eq(
        await t.page
          .locator('[data-slot="price"] s, [data-slot="price"] del')
          .count(),
        0,
        "취소선"
      )
    },
    "price.won — 「1,234,567원」 · 「0원」(앱이 글을 바꿀 수 있음)": async (
      t
    ) => {
      await t.open()
      t.eq(
        await t.$('[data-testid="big"] .kui-price-value').textContent(),
        "1,234,567원",
        "쉼표"
      )
      t.eq(
        await t.$('[data-testid="zero"] .kui-price-value').textContent(),
        "0원",
        "0"
      )
    },
    "310,000,000원이 칸 너비 150에서 넘치지 않음": async (t) => {
      await t.open()
      const box = await t.rect("@w150")
      const p = await t
        .$("@p150")
        .evaluate((el) =>
          [...el.querySelectorAll("span")].map(
            (s) => s.getBoundingClientRect().right
          )
        )
      t.ok(
        p.every((r) => r <= box.right + 0.5),
        `넘침 ${p} > ${box.right}`
      )
    },
    "isStacked — 카드 넷의 값 줄이 같은 높이": async (t) => {
      await t.open()
      const ys = await t.page
        .locator('[data-testid="cards"] .kui-price-value')
        .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().top))
      t.ok(Math.max(...ys) - Math.min(...ys) < 0.5, `값 줄 ${ys}`)
      const note = await t.rect('[data-testid="card-0"] .kui-price-note')
      const v = await t.rect('[data-testid="card-0"] .kui-price-value')
      t.ok(note.y >= v.bottom - 0.5, "보조는 다음 줄")
    },
    "품절 · 손님 — 앱이 넣은 글이 같은 자리에": async (t) => {
      await t.open()
      t.eq(
        await t.$('[data-testid="soldout"] .kui-price-value').textContent(),
        "품절",
        "품절"
      )
      t.eq(
        await t.$('[data-testid="guest"] .kui-price-value').textContent(),
        "로그인 뒤 가격을 볼 수 있습니다",
        "손님"
      )
    },
    "긴 글 · 320 넘침 0 · 인쇄에 남음": async (t) => {
      await t.page.setViewportSize({ width: 320, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      await t.page.emulateMedia({ media: "print" })
      t.ok(await t.$("@md").isVisible(), "인쇄")
    },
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
