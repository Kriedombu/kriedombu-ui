// 1B 문서 + 패널 — 명세 70 1B(시험: 끌기 · 글쇠로 같은 결과 · 각 칸이 따로 스크롤 · 강제 색 모드에서 막대가 보임 · 끄는 중 글이 선택되지 않음) · UC-1B-01-13 · 05 40-14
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

const BAR = '[data-slot="split-pane"] [role="separator"]'
const CELL = '[data-slot="split-pane"] .kui-split-pane-cell'
const now = (t) => t.$(BAR).getAttribute("aria-valuenow").then(Number)

export default {
  slug: "frame-1b",
  path: "/screens/admin/review/1",
  tests: {
    ...stateTests(),
    "UC-1B-01 처음 — 반반 · 막대 8 + 가운데 선 2 × 24 · 위 줄(뒤로 · 제목 한 줄 말줄임 · 120)":
      async (t) => {
        await begin(t)
        await t.open()
        t.eq(await now(t), 50, "반반")
        const b = await t.$(BAR).boundingBox()
        t.near(b.width, 8, 0.5, "막대 8")
        const g = await t.$(`${BAR} .kui-split-pane-grip`).boundingBox()
        t.eq(
          [Math.round(g.width), Math.round(g.height)],
          [2, 24],
          "손잡이 2 × 24"
        )
        const top = '[data-testid="frame"] > div:first-child'
        t.eq(
          await t.page.locator(`${top} a`, { hasText: "신청서 목록" }).count(),
          1,
          "뒤로"
        )
        t.eq(
          await t.page.locator(`${top} [data-slot="prev-next"]`).count(),
          1,
          "120"
        )
        t.eq(
          await t.page.locator(`${top} h1 [data-slot="truncate"]`).count(),
          1,
          "한 줄 말줄임"
        )
      },
    "UC-1B-02 막대를 왼쪽 끝까지 끔 — 왼쪽 칸 320 아래로 줄지 않음 · 끄는 동안 글 선택 없음 · 놓으면 폭 기억":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, BAR)
        const b = await t.$(BAR).boundingBox()
        await t.page.mouse.move(b.x + 4, b.y + 100)
        await t.page.mouse.down()
        await t.page.mouse.move(b.x - 600, b.y + 100, { steps: 8 })
        t.eq(
          await t.page.evaluate(
            () =>
              getComputedStyle(
                document.querySelector('[data-slot="split-pane"]')
              ).userSelect
          ),
          "none",
          "끄는 중 선택 없음"
        )
        await t.page.mouse.up()
        const left = await t.page.locator(CELL).first().boundingBox()
        t.ok(left.width >= 319.5, `왼쪽 ${left.width}`)
        t.eq(
          await now(t),
          Number(await t.$(BAR).getAttribute("aria-valuemin")),
          "최소"
        )
        t.ok(
          (await t.page.context().cookies()).some(
            (c) => c.name === "kui-ratio"
          ),
          "폭 기억(쿠키)"
        )
      },
    "UC-1B-03 글쇠 ← → · Home · End — 한 번에 5% · 끝 · 끌기와 같은 결과":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, BAR)
        await t.$(BAR).focus()
        await t.page.keyboard.press("ArrowLeft")
        t.eq(await now(t), 45, "← 5%")
        await t.page.keyboard.press("ArrowRight")
        await t.page.keyboard.press("ArrowRight")
        t.eq(await now(t), 55, "→")
        await t.page.keyboard.press("Home")
        t.eq(
          await now(t),
          Number(await t.$(BAR).getAttribute("aria-valuemin")),
          "Home"
        )
        await t.page.keyboard.press("End")
        t.eq(
          await now(t),
          Number(await t.$(BAR).getAttribute("aria-valuemax")),
          "End"
        )
      },
    "UC-1B-04 화면 읽기 — separator · vertical · 이름 · valuenow/min/max · aria-controls":
      async (t) => {
        await begin(t)
        await t.open()
        const a = await t
          .$(BAR)
          .evaluate((e) =>
            [
              "aria-orientation",
              "aria-label",
              "aria-valuemin",
              "aria-valuemax",
              "aria-controls",
            ].map((k) => Boolean(e.getAttribute(k)))
          )
        t.eq(a, [true, true, true, true, true], "속성")
      },
    "UC-1B-05 끌기 대신 단추 셋 — 같은 결과 · 잡는 자리 24": async (t) => {
      await begin(t)
      await t.open()
      const tools = t.page.locator(
        '[data-slot="split-pane"] .kui-split-pane-tools button'
      )
      await hydrated(t, '[data-slot="split-pane"] .kui-split-pane-tools button')
      t.eq(await tools.count(), 3, "셋")
      await tools.nth(2).click()
      t.eq(
        await now(t),
        Number(await t.$(BAR).getAttribute("aria-valuemin")),
        "오른쪽 넓게"
      )
      await tools.nth(1).click()
      t.eq(await now(t), 50, "반반")
      const hit = await t.$(BAR).evaluate((e) => {
        const r = e.getBoundingClientRect()
        const x = r.left + r.width / 2 + 10
        return document.elementFromPoint(x, r.top + 200) === e
      })
      t.ok(hit, "막대 옆 10px도 막대(24)")
    },
    "UC-1B-06 · 11 두 칸을 각각 스크롤 — 문서 전체는 움직이지 않음 · 글 쓰는 줄은 늘 보임(많음)":
      async (t) => {
        await begin(t)
        await t.open({ state: "many" })
        const talk = '[role="region"][aria-label="대화 목록"]'
        await t.page.locator(talk).evaluate((e) => (e.scrollTop = 2000))
        await t.page
          .locator(CELL)
          .first()
          .evaluate((e) => (e.scrollTop = 500))
        t.eq(await t.page.evaluate(() => scrollY), 0, "문서 그대로")
        t.ok(
          await t.page.locator(talk).evaluate((e) => e.scrollTop > 0),
          "대화 스크롤"
        )
        const w = await t.$('[data-testid="write"]').boundingBox()
        t.ok(w.y + w.height <= 900, "글 쓰는 줄 보임")
      },
    "UC-1B-07 부모 768 → 767 — 767에서 2A(막대 없음 · 이동 단추)": async (
      t
    ) => {
      await begin(t)
      await t.open()
      const pane = '[data-slot="split-pane"]'
      const w = async () =>
        t.page.locator(pane).evaluate((e) => e.getBoundingClientRect().width)
      let vw = 1280
      await t.page.setViewportSize({ width: vw, height: 900 })
      vw -= (await w()) - 768
      await t.page.setViewportSize({ width: Math.round(vw), height: 900 })
      await t.wait(150)
      t.ok(await t.$(BAR).isVisible(), "768 막대")
      await t.page.setViewportSize({ width: Math.round(vw) - 1, height: 900 })
      await t.wait(150)
      t.ok(!(await t.$(BAR).isVisible()), "767 막대 없음")
      t.ok(
        await t.$('[data-slot="split-pane"] .kui-split-pane-jump').isVisible(),
        "이동 단추"
      )
    },
    "UC-1B-08 폭을 바꾸고 새로고침 · 다음 항목 — 첫 그림부터 그 폭": async (
      t
    ) => {
      await begin(t)
      await t.open()
      await hydrated(t, BAR)
      await t.$(BAR).focus()
      await t.page.keyboard.press("ArrowRight")
      await t.page.keyboard.press("ArrowRight")
      const r = await now(t)
      const html = await (
        await t.page.context().request.get(`${t.base}/screens/admin/review/2`)
      ).text()
      t.ok(html.includes(`aria-valuenow="${r}"`), `서버 그림 ${r}`)
    },
    "UC-1B-10 댓글 — 두 번 눌러도 한 번 · 성공 토스트 · 거절은 글 쓰는 줄 위 알림 + 글 그대로":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, '[data-testid="send"]')
        const sent = posts(t.page, "/api/admin/reviews/")
        // 대화 목록의 줄 수 — 성공 뒤 새로 받기가 끝나면 하나 는다
        const before = await t.page.evaluate(
          () =>
            document
              .getElementById("sec-talk")
              ?.closest("section")
              ?.querySelectorAll('[data-slot="list"] li').length ?? 0
        )
        await t.page
          .locator('[data-testid="write"] input')
          .fill("확인했습니다.")
        await t.$('[data-testid="send"]').evaluate((b) => {
          b.click()
          b.click()
        })
        await t.page
          .locator('[data-slot="toast"]', { hasText: "댓글을 남겼습니다" })
          .first()
          .waitFor()
        t.eq(sent.length, 1, "한 번")
        t.eq((await effects(t)).comment, 1, "효과 하나")
        // 성공 뒤 앱이 부른 새로 받기(router.refresh)가 끝나 새 댓글 줄이 목록에 더해진 뒤 옮긴다 — 받는 중에 옮기면 웹킷은 끊긴 받기를
        // 「Load failed」로 던지고(React reportError) Next가 그 주소로 다시 옮겨 다음 goto를 끊었다(부하에서 잼)
        await until(
          t,
          (n) =>
            document
              .getElementById("sec-talk")
              ?.closest("section")
              ?.querySelectorAll('[data-slot="list"] li').length ===
            n + 1,
          before,
          30000
        )
        await t.open({ state: "reject" })
        const alert = t.page.locator('[data-testid="write"] [role="alert"]')
        await alert.waitFor()
        t.ok(
          (await alert.boundingBox()).y <
            (await t.page.locator('[data-testid="write"] input').boundingBox())
              .y,
          "글 쓰는 줄 위"
        )
        t.eq(
          await t.page.locator('[data-testid="write"] input').inputValue(),
          "3절의 인원을 다시 확인해 주십시오.",
          "글 그대로"
        )
      },
    "2A 점수 — 먼저 바뀜(409) 알림 · 점수 범위 오류": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, '[data-testid="score-save"]')
      await t.page
        .locator('[data-testid="score"] input[name="value"]')
        .fill("9")
      await t.$('[data-testid="score-save"]').click()
      await until(
        t,
        () => document.activeElement?.getAttribute("name") === "value"
      )
      await t.page.context().request.post(`${t.base}/api/review/fault`, {
        data: {
          kind: "conflict",
          path: "/api/admin/reviews/1/score",
          times: 1,
        },
      })
      await t.page
        .locator('[data-testid="score"] input[name="value"]')
        .fill("4")
      await t.$('[data-testid="score-save"]').click()
      await t.page
        .locator('[data-testid="score"] [role="alert"]', {
          hasText: "다른 사람이 먼저 변경했습니다",
        })
        .waitFor()
    },
    "UC-1B-12 적던 댓글을 두고 120 — 떠날 때 안내": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, '[data-testid="send"]')
      await t.page.locator('[data-testid="write"] input').fill("적던 글")
      await t.page.locator('[data-slot="prev-next"] a').last().click()
      await t.page.locator('[data-leave="screen"]').first().waitFor()
    },
    "UC-1B-13 강제 색 · 움직임 줄이기 — 막대가 보임 · 폭 바뀜에 전환 없음":
      async (t, { ctx }) => {
        const fc = await ctx
          .browser()
          .newContext({ forcedColors: "active", reducedMotion: "reduce" })
        const page = await fc.newPage()
        try {
          await page.goto(`${t.base}/screens/admin/review/1`)
          const bc = await page
            .locator(BAR)
            .evaluate((e) => getComputedStyle(e).borderLeftColor)
          t.ok(bc !== "rgba(0, 0, 0, 0)", `막대 선 ${bc}`)
          const tr = await page
            .locator('[data-slot="split-pane"] .kui-split-pane-grid')
            .evaluate((e) => getComputedStyle(e).transitionDuration)
          t.ok(parseFloat(tr) < 0.01, `전환 ${tr}`)
        } finally {
          await fc.close()
        }
      },
    "주소 대조(실행) — 링크가 모두 열리고 /api가 목의 주소": (t) =>
      addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
