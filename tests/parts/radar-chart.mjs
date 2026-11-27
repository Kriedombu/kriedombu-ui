// 99 RadarChart · AxisBars — 명세 40의 시험 줄 · 유즈케이스 UC-99 · 05 40-35 · 36
import { axe } from "../axe.mjs"

const q = (id, s = "") => `[data-testid="${id}"] ${s}`
const points = (t, id) =>
  t
    .$(q(id, '[data-slot="radar-value"]'))
    .evaluate((el) => el.getAttribute("points").trim().split(/\s+/).length)
/** 축 이름의 실제 글 크기(px) — svg가 줄면 같이 준다 */
const realFont = (t, id) =>
  t.$(`@${id}`).evaluate((el) => {
    const vb = el.viewBox.baseVal
    const scale = el.getBoundingClientRect().width / vb.width
    const fs = parseFloat(
      getComputedStyle(el.querySelector(".kui-radar-label")).fontSize
    )
    return fs * scale
  })

export default {
  slug: "radar-chart",
  tests: {
    "UC-99-01 폭 240 남짓 · 격자 1/3 · 2/3 · 1(border) · 값 선 2 accent + 칠 0.2 · 축 이름 여섯":
      async (t) => {
        await t.open()
        const r = await t.rect("@radar")
        t.ok(r.w >= 220 && r.w <= 260, `폭 ${r.w}`)
        const grid = await t.page
          .locator(q("radar", "polygon.kui-chart-grid"))
          .evaluateAll((els) =>
            els.map((el) => [el.getBBox().width, getComputedStyle(el).stroke])
          )
        t.eq(grid.length, 3, "격자 셋")
        t.near(grid[0][0] / grid[2][0], 1 / 3, 0.01, "1/3")
        t.near(grid[1][0] / grid[2][0], 2 / 3, 0.01, "2/3")
        t.eq(grid[0][1], await t.token("@radar", "border"), "격자 색")
        t.eq(
          await t.css(q("radar", ".kui-radar-value"), "stroke"),
          await t.token("@radar", "accent"),
          "값 선"
        )
        t.eq(
          await t.css(q("radar", ".kui-radar-value"), "stroke-width"),
          "2px",
          "선 2"
        )
        t.ok(
          /0\.2\)$/.test(await t.css(q("radar", ".kui-radar-value"), "fill")),
          "칠 0.2"
        )
        t.eq(
          await t.page.locator(q("radar", ".kui-radar-label")).count(),
          6,
          "축 이름"
        )
        t.eq(
          await t.css(q("radar", ".kui-radar-label"), "fill"),
          await t.token("@radar", "foreground"),
          "글 색"
        )
      },
    "UC-99-02 값을 모두 읽음 — 100을 곱한 정수": async (t) => {
      await t.open()
      t.eq(await t.$("@radar").getAttribute("role"), "img", "역할")
      t.eq(
        await t.$("@radar").getAttribute("aria-label"),
        "맛: 단맛 70, 신맛 45, 감칠맛 80, 바디 50, 향 90, 여운 60",
        "이름"
      )
    },
    "UC-99-03 초점 자리 없음": async (t) => {
      await t.open()
      t.eq(
        await t.page.locator(q("sake", "[tabindex], a, button")).count(),
        0,
        "초점 받는 것 없음"
      )
    },
    "UC-99-04 모두 0은 가운데 점 · 모두 1은 바깥 격자와 겹침": async (t) => {
      await t.open()
      t.eq(
        await t.page.locator(q("radar0", ".kui-radar-dot")).count(),
        1,
        "가운데 점"
      )
      const v0 = await t
        .$(q("radar0", ".kui-radar-value"))
        .evaluate((el) => el.getBBox().width)
      t.ok(v0 < 0.5, "값 육각형 안 보임")
      const [v1, g1] = await t.page.evaluate(() => [
        document
          .querySelector('[data-testid="radar1"] .kui-radar-value')
          .getAttribute("points"),
        document
          .querySelectorAll('[data-testid="radar1"] polygon.kui-chart-grid')[2]
          .getAttribute("points"),
      ])
      t.eq(v1, g1, "바깥 격자와 겹침")
    },
    "UC-99-05 축 이름 8자 · 360 — 넘침 0 · 실제 크기 12 이상": async (t) => {
      for (const d of ["compact", "regular"]) {
        await t.page.setViewportSize({ width: 360, height: 900 })
        await t.open({ density: d })
        t.ok(
          (await realFont(t, "radar8")) >= 12,
          `${d} 실제 크기 ${await realFont(t, "radar8")}`
        )
        t.ok((await realFont(t, "radar")) >= 12, `${d} 여섯 축 실제 크기`)
        const box = await t.rect("@radar8")
        const labels = await t.page
          .locator(q("radar8", ".kui-radar-label"))
          .evaluateAll((els) =>
            els
              .map((el) => el.getBoundingClientRect())
              .map((b) => [b.left, b.right, b.top, b.bottom])
          )
        for (const [l, r, tp, b] of labels)
          t.ok(
            l >= box.x - 0.5 &&
              r <= box.right + 0.5 &&
              tp >= box.y - 0.5 &&
              b <= box.bottom + 0.5,
            "이름이 그림 안"
          )
        t.eq(await t.overflow(), 0, `${d} 넘침`)
      }
    },
    "UC-99-06 · 05 40-35 축 이름 60자 — 줄바꿈 · 문서 넘침 0": async (t) => {
      for (const w of [1280, 360, 320]) {
        await t.page.setViewportSize({ width: w, height: 900 })
        await t.open()
        t.ok(
          (await t.page
            .locator(q("radar-long", ".kui-radar-label"))
            .first()
            .locator("tspan")
            .count()) > 1,
          `${w} 줄바꿈`
        )
        t.eq(await t.overflow(), 0, `${w} 넘침`)
      }
    },
    "UC-99-07 다크 · 강제 색 — 격자와 값 선이 보임": async (t) => {
      for (const mode of ["light", "dark"]) {
        await t.page.emulateMedia({ colorScheme: mode })
        await t.open()
        const [grid, line, bg] = await t.page.evaluate(() => [
          getComputedStyle(
            document.querySelector('[data-testid="radar"] .kui-chart-grid')
          ).stroke,
          getComputedStyle(
            document.querySelector('[data-testid="radar"] .kui-radar-value')
          ).stroke,
          getComputedStyle(document.body).backgroundColor,
        ])
        t.ok(
          grid !== bg && line !== bg,
          `${mode} 격자 ${grid} · 선 ${line} · 바탕 ${bg}`
        )
        t.eq(await axe(t.page, '[data-demo="sake"]'), "", `${mode} axe`)
      }
      await t.page.emulateMedia({
        colorScheme: "light",
        forcedColors: "active",
      })
      await t.open()
      const [grid, line] = await t.page.evaluate(() => [
        getComputedStyle(
          document.querySelector('[data-testid="radar"] .kui-chart-grid')
        ).stroke,
        getComputedStyle(
          document.querySelector('[data-testid="radar"] .kui-radar-value')
        ).stroke,
      ])
      t.ok(grid !== "none" && line !== "none", `강제 색 ${grid} · ${line}`)
    },
    "UC-99-08 · 05 40-35 다섯 · 일곱 축 · 값은 0-1로 자름": async (t) => {
      await t.open()
      t.eq(await points(t, "radar5"), 5, "다섯")
      t.eq(await points(t, "radar7"), 7, "일곱")
      t.eq(
        await t.$("@radar-clamp").getAttribute("aria-label"),
        "범위 밖: 단맛 100, 신맛 0, 감칠맛 0, 바디 50, 향 50, 여운 50",
        "자름"
      )
    },
    "05 40-35 폭은 부모까지 줄어듦": async (t) => {
      await t.open()
      const r = await t.rect("@radar-narrow")
      t.ok(r.w <= 160.5, `폭 ${r.w}`)
      t.near(
        r.h / r.w,
        await t
          .$("@radar-narrow")
          .evaluate(
            (el) => el.viewBox.baseVal.height / el.viewBox.baseVal.width
          ),
        0.01,
        "비율"
      )
    },
    "UC-99-10 · 05 40-36 축 막대 — 이름 + 막대 accent + 값 + 양 끝 이름 · 값은 자름":
      async (t) => {
        await t.open()
        const rows = t.page.locator(q("axis", ".kui-axis-row"))
        // 자라는 움직임이 끝난 뒤 잰다
        await t.page.waitForFunction(() =>
          document.getAnimations().every((a) => a.playState !== "running")
        )
        t.eq(await rows.count(), 6, "여섯 줄")
        const [fill, track] = [
          await rows.nth(0).locator(".kui-axis-fill").boundingBox(),
          await rows.nth(0).locator(".kui-axis-track").boundingBox(),
        ]
        // 테두리 1 안쪽 폭의 70%
        t.near(fill.width, (track.width - 2) * 0.7, 1, "막대 70%")
        t.eq(
          await rows
            .nth(0)
            .locator(".kui-axis-fill")
            .evaluate((el) => getComputedStyle(el).backgroundColor),
          await t.token("@axis", "accent"),
          "accent"
        )
        t.eq(
          await rows.nth(0).locator(".kui-axis-value").textContent(),
          "70",
          "값 글"
        )
        t.eq(
          await rows.nth(0).locator(".kui-axis-ends").textContent(),
          "드라이스위트",
          "양 끝"
        )
        t.eq(
          await t.page
            .locator(q("axis-edge", ".kui-axis-value"))
            .allTextContents(),
          ["0", "100", "100", "50"],
          "0 · 1 · 넘침은 100"
        )
        t.eq(
          await t.page.locator(q("axis", "[tabindex], button")).count(),
          0,
          "초점 없음"
        )
      },
    "UC-99-11 축 막대 읽기 — 목록 이름 · 육각형과 같은 값 · 막대는 장식":
      async (t) => {
        await t.open()
        t.eq(await t.$("@axis").getAttribute("aria-label"), "맛", "목록 이름")
        t.eq(
          await t.page
            .locator(q("axis", ".kui-axis-row"))
            .first()
            .textContent(),
          "단맛70드라이스위트",
          "글로 읽힘"
        )
        t.eq(
          await t.$(q("axis", ".kui-axis-track")).getAttribute("aria-hidden"),
          "true",
          "막대 장식"
        )
      },
    "UC-99-12 축 막대 360 — 이름과 값이 겹치지 않음 · 넘침 0": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 900 })
        await t.open()
        const boxes = await t.page
          .locator(q("axis-edge", ".kui-axis-row"))
          .evaluateAll((els) =>
            els.map((el) => {
              const n = el
                .querySelector(".kui-axis-name")
                .getBoundingClientRect()
              const v = el
                .querySelector(".kui-axis-value")
                .getBoundingClientRect()
              const r = el.getBoundingClientRect()
              return [n.right, v.left, v.right, r.right]
            })
          )
        for (const [nr, vl, vr, rr] of boxes) {
          t.ok(nr <= vl + 0.5, `${w} 이름 · 값 겹침`)
          t.ok(vr <= rr + 0.5, `${w} 값이 줄 안`)
        }
        t.eq(await t.overflow(), 0, `${w} 넘침`)
      }
    },
    "UC-99-12 움직임 줄이기 — 들어오는 움직임 0": Object.assign(
      async (t) => {
        await t.open()
        const d = await t.css(q("axis", ".kui-axis-fill"), "animation-name")
        t.eq(d, "none", "움직임 없음")
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "축 막대가 들어오며 자람(420ms)": async (t) => {
      await t.open()
      t.eq(
        await t.css(q("axis", ".kui-axis-fill"), "animation-duration"),
        "0.42s",
        "420ms"
      )
    },
  },
}
