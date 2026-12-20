// 83 PageHead · SectionHead — 명세 60의 테스트 케이스 · UC-83 · 05 60·70-1
import { K, openReady } from "../lib.mjs"
import { axe } from "../axe.mjs"

export default {
  slug: "page-head",
  tests: {
    "다 있는 헤더 — 상위 링크는 제목 위 자기 줄 · 제목 + 배지 · 액션 한 줄 · 제목 --t 700 · 배지 사이 12 · 보조 --x · 링크 아래 = 8 + (12 − 제목 반 여백)":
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
          const head = await t.rect("@full")
          const row = await t.rect(
            '[data-testid="full"] [data-slot="page-parent"]'
          )
          const link = await t.rect(
            '[data-testid="full"] [data-slot="page-parent"] a'
          )
          const text = await t.rect('[data-testid="full"] .kui-page-text')
          const title = await t.rect(h)
          const act = await t.rect('[data-testid="full"] .kui-page-actions')
          t.near(link.x, head.x, 0.5, `${d} 링크 상자 = 시작선`)
          t.near(text.x, head.x, 0.5, `${d} 제목 위치 = 시작선`)
          t.ok(row.bottom <= text.y, `${d} 링크 줄이 제목 위`)
          t.ok(title.right <= act.x, `${d} 제목 · 액션 한 줄 차례`)
          // 제목 줄 높이의 반 여백(compact 4 · regular 3 · roomy 4)을 빼 밀도가 바뀌어도 잉크 사이가 같다(결정 147 — 잉크 22–24)
          const half = { compact: 4, regular: 3, roomy: 4 }[d]
          t.near(text.y - link.bottom, 8 + 12 - half, 0.5, `${d} 링크 아래`)
        }
      },
    "읽기 — h1이 헤더에 하나 · 배지는 제목 다음 · 다른 언어 이름은 그 lang":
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
          "보조 줄 숫자 너비"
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
    "size display — 디스플레이 스케일(결정 161 G5): kui 칸 1024 위 35/40 · 자간 −0.35 · 아래 상자(칸 568) 28/36 · −0.21 · 굵기 700 · 밀도와 상관없음 · 링크 아래 = 8 + (12 − 반 여백)":
      async (t) => {
        for (const d of ["roomy", "regular", "compact"]) {
          await t.open({ density: d })
          const h = '[data-testid="display"] h1'
          t.eq(await t.css(h, "font-size"), "35px", `${d} 넓음 크기`)
          t.eq(await t.css(h, "line-height"), "40px", `${d} 넓음 줄`)
          t.eq(await t.css(h, "letter-spacing"), "-0.35px", `${d} 넓음 자간`)
          t.eq(await t.css(h, "font-weight"), "700", `${d} 굵기`)
          const n = '[data-testid="display-narrow"] h2'
          t.eq(await t.css(n, "font-size"), "28px", `${d} 좁은 칸 크기`)
          t.eq(await t.css(n, "line-height"), "36px", `${d} 좁은 칸 줄`)
          t.eq(await t.css(n, "letter-spacing"), "-0.21px", `${d} 좁은 칸 자간`)
          // 헤더 행 사이 8 + (12 − 제목 줄 반 여백 (40 − 35) / 2) — 위 「다 있는 머리」와 같은 계산
          const link = await t.rect(
            '[data-testid="display"] [data-slot="page-parent"] a'
          )
          const text = await t.rect('[data-testid="display"] .kui-page-text')
          t.near(text.y - link.bottom, 8 + 12 - 2.5, 0.5, `${d} 링크 아래`)
        }
        // 기본 크기(page)는 그대로 --t — 디스플레이 스케일은 size="display"에서만
        t.eq(
          await t.css('[data-testid="min"] h2', "font-size"),
          "20px",
          "compact 기본 크기"
        )
      },
    "size display — 360에서 한 단계 내림(28/36) · 넘침 0": async (t) => {
      await t.page.setViewportSize({ width: 360, height: 800 })
      await t.open()
      t.eq(
        await t.css('[data-testid="display"] h1', "font-size"),
        "28px",
        "좁음"
      )
      t.eq(await t.overflow(), 0, "넘침")
    },
    "size display — 확대(WCAG 1.4.4): 1280에서 확대 200 · 300 · 400% 가운데 처음 크기의 두 배에 닿는 배율이 있음(임계값 내림이 확대를 막지 않음)":
      async (t) => {
        // 확대는 CSS 뷰포트를 줄인다(1280 ÷ 배율) — 그린 크기 = 측정한 font-size × 배율(Roselli 「Responsive Type and Zoom」 · F94 테스트 패턴)
        await t.open()
        const base = parseFloat(
          await t.css('[data-testid="display"] h1', "font-size")
        )
        const seen = []
        for (const z of [2, 3, 4]) {
          await t.page.setViewportSize({
            width: Math.round(1280 / z),
            height: 900,
          })
          await t.open()
          const fs = parseFloat(
            await t.css('[data-testid="display"] h1', "font-size")
          )
          seen.push(`${z * 100}% ${fs}×${z}=${fs * z}`)
        }
        t.ok(
          seen.some((x) => Number(x.split("=")[1]) >= base * 2),
          `처음 ${base} · ${seen.join(" · ")}`
        )
      },
    "부모 479 · 480은 버튼 셋이 한 줄 같은 너비 열에 꽉 · 481은 글 길이":
      async (t) => {
        await t.open()
        for (const w of [479, 480, 481]) {
          const bs = await t.page
            .locator(`[data-testid="w-${w}"] .kui-page-actions .kui-button`)
            .evaluateAll((a) =>
              a.map((x) => x.getBoundingClientRect().toJSON())
            )
          const box = await t.rect(`[data-testid="w-${w}"] .kui-page-actions`)
          if (w <= 480) {
            t.near(box.w, w, 0.5, `${w} 줄 꽉`)
            t.ok(
              Math.max(...bs.map((b) => b.width)) -
                Math.min(...bs.map((b) => b.width)) <
                1,
              `${w} 같은 너비`
            )
            t.ok(
              new Set(bs.map((b) => Math.round(b.top))).size === 1,
              `${w} 한 줄`
            )
          } else t.ok(box.w < 300, `${w} 글 길이 ${box.w}`)
        }
      },
    "빈 것 없음 — badge · meta · actions가 없으면 빈 슬롯 · 여분 사이 없음 · 상위 링크 없으면 그 줄도 없고 제목이 왼쪽 끝":
      async (t) => {
        await t.open()
        t.eq(
          await t.page
            .locator(
              '[data-testid="min"] .kui-page-actions, [data-testid="min"] .kui-page-badge, [data-testid="min"] [data-slot="page-parent"]'
            )
            .count(),
          0,
          "빈 슬롯"
        )
        const h = await t.rect('[data-testid="min"] h2')
        const box = await t.rect("@min")
        t.near(h.x, box.x, 0.5, "왼쪽 끝")
        t.near(box.h, h.h, 0.5, "여분 없음")
      },
    "긴 제목 — 한글 60자 · 영문 한 낱말 60자 · 320에서 넘침 0 · 액션은 다음 줄(세로 8)":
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
    "키보드 — 상위 링크 → 액션 순서(보이는 순서)": async (t) => {
      await t.open()
      await t.$('[data-testid="full"] [data-slot="page-parent"] a').focus()
      await t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
      t.eq(
        await t.page.evaluate(() => document.activeElement?.textContent),
        "취소",
        "액션"
      )
    },
    "SectionHead — --s 600 · 사이 --k · 기본 h2 · 오른쪽에 링크나 작은 버튼":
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
    "인쇄 — 상위 링크와 액션이 사라지고 제목 · 배지 · 보조 줄은 남음": async (
      t
    ) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(
        await t.css(
          '[data-testid="full"] [data-slot="page-parent"]',
          "display"
        ),
        "none",
        "상위 링크"
      )
      t.eq(
        await t.css('[data-testid="full"] .kui-page-actions', "display"),
        "none",
        "액션"
      )
      t.ok(await t.$('[data-testid="full"] h1').isVisible(), "제목")
      t.ok(await t.$("@badge").isVisible(), "배지")
    },
    "인쇄 — 페이지 템플릿 넷(목록 · 상세 · 폼 · 개요)의 머리에 보이는 버튼 · 링크 0 · 제목은 남음":
      async (t) => {
        for (const slug of [
          "list-page",
          "detail-page",
          "form-page",
          "overview-page",
        ]) {
          await openReady(t.page, `${t.base}/parts/${slug}`)
          await t.page.emulateMedia({ media: "print" })
          const r = await t.page.evaluate(() => {
            const heads = [
              ...document.querySelectorAll('[data-slot="page-head"]'),
            ]
            const shown = heads.flatMap((h) =>
              [...h.querySelectorAll("button, a")].filter(
                (b) => b.getBoundingClientRect().width > 0
              )
            )
            return {
              heads: heads.length,
              shown: shown.map((b) => b.textContent.trim()).join(" · "),
              titles: heads.filter(
                (h) => h.querySelector("h1")?.getBoundingClientRect().width > 0
              ).length,
            }
          })
          t.ok(r.heads > 0, `${slug} 머리 있음`)
          t.eq(r.shown, "", `${slug} 보이는 버튼 · 링크`)
          t.ok(r.titles > 0, `${slug} 제목`)
          await t.page.emulateMedia({ media: null })
        }
      },
    "상위 링크 — 링크 하나 · 이름 = 상위 화면 이름(화살표는 숨은 그림) · 누르는 상자 24×24 이상 · 옛 back도 같은 위치":
      async (t) => {
        await t.open()
        const a = t.page.locator(
          '[data-testid="full"] [data-slot="page-parent"] a'
        )
        t.eq(await a.count(), 1, "링크 하나")
        await t.page
          .getByRole("link", { name: "주문 목록", exact: true })
          .first()
          .waitFor()
        const r = await t.rect(
          '[data-testid="full"] [data-slot="page-parent"] a'
        )
        t.ok(r.w >= 24 && r.h >= 24, `누르는 상자 ${r.w}×${r.h}`)
        t.eq(
          await t.page
            .locator('[data-testid="full"] [data-slot="page-parent"] svg')
            .getAttribute("aria-hidden"),
          "true",
          "화살표 숨음"
        )
        t.eq(
          await t.page
            .locator('[data-testid="old-back"] [data-slot="page-parent"] a')
            .count(),
          1,
          "옛 back"
        )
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
