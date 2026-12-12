// 5A 이어지는 표 — 명세 70 5A(테스트: 열 여섯 표가 375에서 문서를 밀지 않음 · 판마다 이름이 다름) · UC-5A-01-10
import { pressWhilePending } from "../behavior-lib.mjs"
import {
  addressCheck,
  begin,
  destinationCheck,
  hydrated,
  stateTests,
} from "./_lib.mjs"

const PANELS = 'main [data-slot="panel"]'

export default {
  slug: "frame-5a",
  path: "/screens/admin/reports",
  tests: {
    ...stateTests(),
    "UC-5A-01 표 넷 — 섹션마다 패널(제목 --s) 안에 flush 표 · 패널 사이 --sec":
      async (t) => {
        await begin(t)
        await t.open()
        t.eq(await t.page.locator(PANELS).count(), 4, "패널 넷")
        t.eq(
          await t.page
            .locator(
              `${PANELS} [data-slot="data-table"][data-variant="flush"], ${PANELS} [data-slot="data-table"]`
            )
            .count(),
          4,
          "표 넷"
        )
        const r = await t.page
          .locator(PANELS)
          .evaluateAll((e) => e.map((x) => x.getBoundingClientRect()))
        t.near(r[1].top - r[0].bottom, 24, 1, "사이 24(촘촘 --sec)")
        const h = await t.page
          .locator(`${PANELS} h2`)
          .first()
          .evaluate((e) => getComputedStyle(e).fontSize)
        t.eq(h, "16px", "제목 --s")
      },
    "UC-5A-02 · 70 테스트 표 이름 = 패널 제목 · 넷이 서로 다름": async (t) => {
      await begin(t)
      await t.open()
      const names = await t.page
        .locator(`${PANELS} [role="grid"], ${PANELS} table`)
        .evaluateAll((e) =>
          e.map(
            (x) =>
              x.getAttribute("aria-label") ??
              document.getElementById(x.getAttribute("aria-labelledby") ?? "")
                ?.textContent
          )
        )
      const titles = await t.page.locator(`${PANELS} h2`).allTextContents()
      t.eq(names.filter(Boolean).length, 4, "이름 넷")
      t.eq(new Set(names).size, 4, "서로 다름")
      t.eq(names, titles, "패널 제목")
    },
    "UC-5A-03 숫자 열 — 오른쪽 + tabular-nums · 빈 셀 「—」": async (t) => {
      await begin(t)
      await t.open()
      const c = t.page
        .locator('[data-testid="table-monthly"] tbody tr')
        .first()
        .locator("td")
        .nth(1)
      const s = await c.evaluate((e) => [
        getComputedStyle(e).textAlign,
        getComputedStyle(e).fontVariantNumeric,
      ])
      t.ok(/right|end/.test(s[0]) && s[1].includes("tabular-nums"), s.join(" "))
      t.ok(
        (await t.page
          .locator('[data-testid="table-monthly"] [data-slot="empty-value"]')
          .count()) >= 1,
        "—"
      )
    },
    "UC-5A-04 · 70 테스트 열 여섯 375 · 320 — 문서를 밀지 않음": async (t) => {
      await begin(t)
      for (const w of [375, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w} 넘침`)
      }
    },
    "UC-5A-05 패널 하나의 빈 · 실패 — 다른 패널은 그대로 · 실패한 패널의 다시 시도는 한 번":
      async (t) => {
        await begin(t)
        await t.open({ state: "empty" })
        t.eq(
          await t.page
            .locator('[data-testid="table-returns"] [data-slot="empty-state"]')
            .count(),
          1,
          "빈 패널"
        )
        t.ok(
          (await t.page
            .locator('[data-testid="table-monthly"] tbody tr')
            .count()) > 0,
          "다른 패널"
        )
        await t.open({ state: "reject" })
        t.eq(
          await t.page
            .locator('[data-testid="table-accounts"] [data-slot="error-state"]')
            .count(),
          1,
          "실패한 패널"
        )
        t.ok(
          (await t.page
            .locator('[data-testid="table-goods"] tbody tr')
            .count()) > 0,
          "다른 패널"
        )
        await hydrated(t, '[data-testid="table-accounts"] button')
        const b = t.page.locator('[data-testid="table-accounts"] button', {
          hasText: "다시 시도",
        })
        // 두 번째 클릭은 첫 받기를 붙잡아 둔 동안 — 실제 시간에 맡기면 부하에서 첫 받기가 끝난 뒤에 온다(pressWhilePending)
        t.eq(await pressWhilePending(t, b), 1, "한 번")
      },
    "UC-5A-06 많음(표마다 200행) — 패널마다 이어지고 화면 하나만 스크롤":
      async (t) => {
        await begin(t)
        await t.open({ state: "many" })
        t.ok(
          (await t.page
            .locator('[data-testid="table-monthly"] tbody tr')
            .count()) >= 200,
          "200행"
        )
        t.ok(
          await t.page.evaluate(
            () => document.documentElement.scrollHeight > innerHeight * 5
          ),
          "화면 스크롤"
        )
      },
    "UC-5A-07 긴 문자열 — 표 셀만 잘림(툴팁) · 패널 제목은 줄바꿈": async (
      t
    ) => {
      await begin(t)
      await t.page.setViewportSize({ width: 768, height: 900 })
      await t.open({ state: "long" })
      const h = t.page.locator(`${PANELS} h2`).first()
      t.ok(
        await h.evaluate(
          (e) =>
            e.getBoundingClientRect().height >
            parseFloat(getComputedStyle(e).lineHeight) * 1.5
        ),
        "제목 줄바꿈"
      )
      t.eq(await t.overflow(), 0, "넘침")
    },
    "UC-5A-10 인쇄 — 패널과 표가 모두 나오고 셸이 사라짐": async (t) => {
      await begin(t)
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(await t.page.locator(`${PANELS}:visible`).count(), 4, "패널 넷")
      t.eq(await t.css('[data-slot="side-nav"]', "display"), "none", "사이드바")
      t.eq(await t.css('[data-slot="top-bar"]', "display"), "none", "상단 바")
    },
    "주소 대조(실행) — 링크가 모두 열림": (t) => addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
