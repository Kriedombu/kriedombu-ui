// 83 PageHead · SectionHead — 명세 60의 시험 줄 · UC-83 · 05 60·70-1
import { K } from "../lib.mjs"
import { axe } from "../axe.mjs"

export default {
  slug: "page-head",
  tests: {
    "다 있는 머리 — 한 줄에 뒤로 · 제목 + 배지 · 행동 · 제목 --t 700 · 배지 사이 12 · 보조 --x":
      async (t) => {
        for (const [d, fs] of [
          ["compact", "20px"],
          ["regular", "24px"],
          ["roomy", "28px"],
        ]) {
          await t.open({ density: d })
          const h = '[data-testid="full"] h1'
          t.eq(await t.css(h, "font-size"), fs, `${d} 제목`)
          t.eq(await t.css(h, "font-weight"), "700", "굵기")
          t.eq(
            await t.css(
              '[data-testid="full"] .kui-page-sub >> nth=0',
              "font-size"
            ),
            d === "compact" ? "12px" : "14px",
            "보조"
          )
          t.eq(
            await t.css('[data-testid="full"] .kui-page-badge', "column-gap"),
            "12px",
            "배지 사이"
          )
          const back = await t.rect(
            '[data-testid="full"] [data-slot="back-button"]'
          )
          const title = await t.rect(h)
          const act = await t.rect('[data-testid="full"] .kui-page-actions')
          t.ok(back.right <= title.x && title.right <= act.x, "한 줄 차례")
        }
      },
    "읽기 — h1이 머리에 하나 · 배지는 제목 다음 · 다른 언어 이름은 그 lang":
      async (t) => {
        await t.open()
        t.eq(
          await t.page.locator('[data-testid="full"] h1').count(),
          1,
          "h1 하나"
        )
        const snap = await t.$("@full").ariaSnapshot()
        t.ok(
          snap.indexOf("OR-1124-03 주문") < snap.indexOf("출고 준비"),
          "배지는 제목 다음"
        )
        t.eq(
          await t.page
            .locator('[data-testid="full"] [lang="en"]')
            .textContent(),
          "Order OR-1124-03",
          "lang"
        )
        t.eq(
          await t.css(
            '[data-testid="full"] [data-num]',
            "font-variant-numeric"
          ),
          "tabular-nums",
          "보조 줄 숫자 폭"
        )
      },
    "level={2} — h2 요소 · 크기는 --t 그대로": async (t) => {
      await t.open()
      t.eq(await t.page.locator('[data-testid="lvl2"] h2').count(), 1, "h2")
      t.eq(
        await t.css('[data-testid="lvl2"] h2', "font-size"),
        await t.css('[data-testid="full"] h1', "font-size"),
        "크기"
      )
    },
    "부모 479 · 480은 단추 셋이 한 줄 같은 폭 칸에 꽉 · 481은 글 길이": async (
      t
    ) => {
      await t.open()
      for (const w of [479, 480, 481]) {
        const bs = await t.page
          .locator(`[data-testid="w-${w}"] .kui-page-actions .kui-button`)
          .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().toJSON()))
        const box = await t.rect(`[data-testid="w-${w}"] .kui-page-actions`)
        if (w <= 480) {
          t.near(box.w, w, 0.5, `${w} 줄 꽉`)
          t.ok(
            Math.max(...bs.map((b) => b.width)) -
              Math.min(...bs.map((b) => b.width)) <
              1,
            `${w} 같은 폭`
          )
          t.ok(
            new Set(bs.map((b) => Math.round(b.top))).size === 1,
            `${w} 한 줄`
          )
        } else t.ok(box.w < 300, `${w} 글 길이 ${box.w}`)
      }
    },
    "빈 것 없음 — badge · meta · actions가 없으면 빈 칸 · 여분 사이 없음 · back 없으면 제목이 왼쪽 끝":
      async (t) => {
        await t.open()
        t.eq(
          await t.page
            .locator(
              '[data-testid="min"] .kui-page-actions, [data-testid="min"] .kui-page-badge, [data-testid="min"] .kui-page-back'
            )
            .count(),
          0,
          "빈 칸"
        )
        const h = await t.rect('[data-testid="min"] h2')
        const box = await t.rect("@min")
        t.near(h.x, box.x, 0.5, "왼쪽 끝")
        t.near(box.h, h.h, 0.5, "여분 없음")
      },
    "긴 제목 — 한글 60자 · 영문 한 낱말 60자 · 320에서 넘침 0 · 행동은 다음 줄(세로 8)":
      async (t) => {
        await t.page.setViewportSize({ width: 320, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, "넘침")
        const h = await t.rect('[data-testid="long-en"] h2')
        t.ok(h.right <= 320, "영문")
        const title = await t.rect('[data-testid="long-ko"] .kui-page-text')
        const act = await t.rect('[data-testid="long-ko"] .kui-page-actions')
        t.near(act.y - title.bottom, 8, 0.5, "세로 8")
        t.eq(
          await t.css('[data-testid="long-ko"] h2', "word-break"),
          "keep-all",
          "어절"
        )
      },
    "키보드 — 뒤로 → 행동 순서(보이는 순서)": async (t) => {
      await t.open()
      await t.$('[data-testid="full"] [data-slot="back-button"]').focus()
      await t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
      t.eq(
        await t.page.evaluate(() => document.activeElement?.textContent),
        "취소",
        "행동"
      )
    },
    "SectionHead — --s 600 · 사이 --k · 기본 h2 · 오른쪽에 링크나 작은 단추":
      async (t) => {
        for (const [d, fs, k] of [
          ["compact", "16px", `${K.compact}px`],
          ["roomy", "20px", `${K.roomy}px`],
        ]) {
          await t.open({ density: d })
          t.eq(
            await t.css('[data-testid="sec"] h2', "font-size"),
            fs,
            `${d} 제목`
          )
          t.eq(
            await t.css('[data-testid="sec"] h2', "font-weight"),
            "600",
            "굵기"
          )
          t.eq(await t.css("@sec", "column-gap"), k, "사이")
          const a = await t.rect('[data-testid="sec"] [data-slot="text-link"]')
          const box = await t.rect("@sec")
          t.near(a.right, box.right, 0.5, "오른쪽")
          t.eq(
            await t.page.locator('[data-testid="sec3"] h3').count(),
            1,
            "level 3"
          )
        }
      },
    "인쇄 — 뒤로와 행동이 사라지고 제목 · 배지 · 보조 줄은 남음": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(
        await t.css(
          '[data-testid="full"] [data-slot="back-button"]',
          "display"
        ),
        "none",
        "뒤로"
      )
      t.eq(
        await t.css('[data-testid="full"] .kui-page-actions', "display"),
        "none",
        "행동"
      )
      t.ok(await t.$('[data-testid="full"] h1').isVisible(), "제목")
      t.ok(await t.$("@badge").isVisible(), "배지")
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
