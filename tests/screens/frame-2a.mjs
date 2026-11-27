// 2A 휴대폰 — 이어짐과 이동 단추 · 명세 70 2A(시험: 320에서 단추 글이 넘치지 않음 · 고정 줄이 초점을 가리지 않음 · 글쇠로 세 구역) · UC-2A-01-11
import {
  addressCheck,
  begin,
  destinationCheck,
  effects,
  hydrated,
  posts,
  stateTests,
  until,
} from "./_lib.mjs"

const JUMP = '[data-slot="split-pane"] .kui-split-pane-jump'
const phone = { width: 375, height: 667 }

export default {
  slug: "frame-2a",
  path: "/screens/admin/review/1?frame=2a",
  tests: {
    ...stateTests(),
    "UC-2A-01 375 — 위 줄 → 문서 → 대화 → 점수 · 화면 하나만 스크롤 · 아래 고정 단추 셋(같은 폭 · 사이 8 · 위 1px) · 탭 없음":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize(phone)
        await t.open({ frame: "" })
        const y = async (id) => (await t.$(`#${id}`).boundingBox()).y
        t.ok(
          (await y("sec-doc")) < (await y("sec-talk")) &&
            (await y("sec-talk")) < (await y("sec-score")),
          "차례"
        )
        const b = await t.page
          .locator(`${JUMP} .kui-button`)
          .evaluateAll((e) => e.map((x) => x.getBoundingClientRect()))
        t.eq(b.length, 3, "셋")
        t.near(b[0].width, b[2].width, 0.5, "같은 폭")
        t.near(b[1].x - b[0].right, 8, 0.5, "사이 8")
        t.eq(await t.css(JUMP, "border-top-width"), "1px", "위 1px")
        t.eq(await t.css(JUMP, "position"), "fixed", "고정")
        t.eq(await t.page.locator('[role="tablist"]').count(), 0, "탭 없음")
        t.eq(
          await t.page
            .locator('[data-slot="split-pane"] .kui-split-pane-cell')
            .first()
            .evaluate((e) => getComputedStyle(e).overflowY),
          "visible",
          "칸 스크롤 없음"
        )
      },
    "UC-2A-08 이동 단추는 nav 안의 앵커 링크(70 2A) — 자바스크립트가 없어도 그 구역으로":
      async (t, { ctx }) => {
        await begin(t)
        await t.page.setViewportSize(phone)
        await t.open({ frame: "" })
        t.eq(
          await t
            .$(JUMP)
            .evaluate((e) => [e.tagName, e.getAttribute("aria-label")]),
          ["NAV", "구역 이동"],
          "nav와 이름"
        )
        t.eq(
          await t.page
            .locator(`${JUMP} a`)
            .evaluateAll((a) => a.map((x) => x.getAttribute("href"))),
          ["#sec-doc", "#sec-talk", "#sec-score"],
          "앵커 링크 셋"
        )
        const off = await ctx.browser().newContext({
          javaScriptEnabled: false,
          locale: "ko-KR",
          viewport: phone,
        })
        await off.addCookies(await t.page.context().cookies())
        const page = await off.newPage()
        try {
          await page.goto(`${t.base}/screens/admin/review/1?frame=`)
          await page.locator(`${JUMP} a`, { hasText: "점수" }).click()
          await page.waitForURL(/#sec-score$/)
          const y = await page
            .locator("#sec-score")
            .evaluate((e) => e.getBoundingClientRect().top)
          const bar = (await page.locator(JUMP).boundingBox()).y
          // 문서 끝 가까이라 더 밀리지 않을 수 있음 — 이동 단추 위에 제목이 보이면 됨
          t.ok(y >= 0 && y < bar - 12, `자바스크립트 없이 점수로 ${y}/${bar}`)
        } finally {
          await off.close()
        }
      },
    "UC-2A-02 · 03 「대화」를 누름 — 대화 제목으로 스크롤 + 초점": async (
      t
    ) => {
      await begin(t)
      await t.page.setViewportSize(phone)
      await t.open({ frame: "" })
      await hydrated(t, JUMP)
      await t.page.locator(`${JUMP} a`, { hasText: "대화" }).click()
      await until(t, () => document.activeElement?.id === "sec-talk")
      const r = await t.$("#sec-talk").boundingBox()
      t.ok(r.y >= 0 && r.y < 400, `보임 ${r.y}`)
    },
    "UC-2A-04 Tab으로 끝까지 — 고정 줄이 초점을 가리지 않음(이동 단추 + 12 — 108)":
      async (t) => {
        // 웹킷은 Tab 초점의 스크롤에 scroll-padding-bottom(108)을 쓰지 않는다 — 114 쪽 변수가 가려진 초점을 밀어 보정(세 엔진 모두 잰다)
        await begin(t)
        await t.page.setViewportSize(phone)
        await t.open({ frame: "" })
        await hydrated(t, JUMP)
        const jumpTop = (await t.$(JUMP).boundingBox()).y
        const hidden = []
        for (let i = 0; i < 30; i++) {
          await t.page.keyboard.press("Tab")
          const r = await t.page.evaluate(() => {
            const e = document.activeElement
            if (
              !e ||
              e.closest(".kui-split-pane-jump") ||
              !e.closest('[data-slot="split-pane"]')
            )
              return null
            const b = e.getBoundingClientRect()
            return {
              top: b.top,
              bottom: b.bottom,
              name: e.textContent?.slice(0, 20),
            }
          })
          // 가리면 안 된다(WCAG 2.4.11) — 108의 값대로 이동 단추 + 12 위까지. 그 높이보다 큰 칸은 위쪽이 보이면 된다. 밀기는 다음 프레임(웹킷 보정)
          if (r) await t.wait(50)
          const after = r
            ? await t.page.evaluate(() => {
                const b = document.activeElement.getBoundingClientRect()
                return {
                  top: b.top,
                  bottom: b.bottom,
                  name: document.activeElement.textContent?.slice(0, 20),
                }
              })
            : null
          const limit = jumpTop - 12 + 0.5
          if (
            after &&
            (after.bottom - after.top <= limit
              ? after.bottom > limit
              : after.top >= limit)
          )
            hidden.push(`${after.name} ${Math.round(after.bottom)}/${limit}`)
        }
        t.eq(hidden, [], "가린 초점")
      },
    "UC-2A-05 320 · 밀도 셋 — 단추 글이 넘치지 않음 · 아래 여백이 따라옴":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize({ width: 320, height: 640 })
        await t.open({ frame: "" })
        for (const d of ["compact", "regular", "roomy"]) {
          await t.page.evaluate(
            (x) => (document.documentElement.dataset.density = x),
            d
          )
          await t.wait(150)
          const over = await t.page
            .locator(`${JUMP} .kui-button`)
            .evaluateAll(
              (e) => e.filter((x) => x.scrollWidth > x.clientWidth + 1).length
            )
          t.eq(over, 0, `${d} 넘침`)
          const fh = await t.page.evaluate(() =>
            parseFloat(
              getComputedStyle(document.documentElement).getPropertyValue(
                "--kui-float-h"
              )
            )
          )
          t.near(
            fh,
            (await t.$(JUMP).boundingBox()).height,
            1,
            `${d} 아래 여백`
          )
        }
      },
    "UC-2A-07 많음 — 이동 단추로 바로 · 성공 토스트가 이동 단추에 가리지 않음":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize(phone)
        await t.open({ frame: "", state: "many" })
        await hydrated(t, JUMP)
        await t.page.locator(`${JUMP} a`, { hasText: "점수" }).click()
        await until(t, () => document.activeElement?.id === "sec-score")
        await t.page
          .locator('[data-testid="score"] input[name="value"]')
          .fill("5")
        await t.$('[data-testid="score-save"]').click()
        const toast = t.page
          .locator('[data-slot="toast"]', { hasText: "점수를 저장했습니다" })
          .first()
        await toast.waitFor()
        // 들어오는 움직임(올라옴)이 끝난 자리에서 잰다 — 움직이는 중에 재면 아래로 몇 px 걸쳐 있다(웹킷)
        await t.still('[data-slot="toast"]')
        const tb = await toast.boundingBox()
        const jb = await t.$(JUMP).boundingBox()
        t.ok(
          tb.y + tb.height <= jb.y + 0.5,
          `토스트가 단추 위 — 토스트 ${tb.y}+${tb.height} · 단추 ${jb.y}`
        )
      },
    "UC-2A-09 거절 뒤 값 · 두 번 누름(점수 저장) — 값 그대로 · 전송 1번":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize(phone)
        await t.open({ frame: "" })
        await hydrated(t, '[data-testid="score-save"]')
        const sent = posts(t.page, "/api/admin/reviews/1/score")
        await t.page
          .locator('[data-testid="score"] input[name="value"]')
          .fill("3")
        await t.$('[data-testid="score-save"]').evaluate((b) => {
          b.click()
          b.click()
        })
        await t.page
          .locator('[data-slot="toast"]', { hasText: "점수를 저장했습니다" })
          .first()
          .waitFor()
        t.eq(sent.length, 1, "한 번")
        t.eq((await effects(t)).score, 1, "효과 하나")
      },
    "주소 대조(실행) — 링크가 모두 열리고 /api가 목의 주소": (t) =>
      addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
