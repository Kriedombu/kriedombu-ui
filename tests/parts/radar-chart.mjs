// 99 RadarChart · AxisBars — 명세 40의 테스트 · 유즈케이스 UC-99 · 05 40-35 · 36
import { axe } from "../axe.mjs"
import { ease, motionS } from "../lib.mjs"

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

/** 값 영역이 가운데에서 얼마나 펼쳐졌나 — 화면의 값 상자 너비 ÷ 다 펼친 너비(getBBox · 변환 전 — 파이어폭스는 화면 상자에 선 두께가 들어가 다 펼쳐도 1.02라 끝은 ±0.03) · 값 상자 가운데와 그리드 가운데의 거리(px) */
const spread = (t, id) =>
  t.$(`@${id}`).evaluate((svg) => {
    const v = svg.querySelector(".kui-radar-value")
    const g = svg.querySelectorAll("polygon.kui-chart-grid")[2]
    const r = v.getBoundingClientRect()
    const c = g.getBoundingClientRect()
    const k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width
    // 변환 전 상자의 가운데를 화면으로 — 원점(그리드 가운데)에서 펼쳐지면 지금 가운데는 원점과 그 사이에 있다
    const b = v.getBBox()
    return {
      share: Math.round((r.width / (b.width * k)) * 1000) / 1000,
      fromCenter: Math.hypot(
        r.x + r.width / 2 - (c.x + c.width / 2),
        r.y + r.height / 2 - (c.y + c.height / 2)
      ),
      restCenter: Math.hypot((b.x + b.width / 2) * k, (b.y + b.height / 2) * k),
    }
  })
/** 지연 주입 — 펼침을 60초로. 문서가 그려지기 전에 넣어 처음 그림부터 받는다 */
const slowOpen = (t) =>
  t.page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const st = document.createElement("style")
      st.textContent = ".kui-radar-value{animation-duration:60s !important}"
      document.head.append(st)
    })
  })

export default {
  slug: "radar-chart",
  tests: {
    "UC-99-01 너비 240 남짓 · 그리드 1/3 · 2/3 · 1(border) · 값 선 2 accent + 칠 0.2 · 축 이름 여섯":
      async (t) => {
        await t.open()
        const r = await t.rect("@radar")
        t.ok(r.w >= 220 && r.w <= 260, `너비 ${r.w}`)
        const grid = await t.page
          .locator(q("radar", "polygon.kui-chart-grid"))
          .evaluateAll((els) =>
            els.map((el) => [el.getBBox().width, getComputedStyle(el).stroke])
          )
        t.eq(grid.length, 3, "그리드 셋")
        t.near(grid[0][0] / grid[2][0], 1 / 3, 0.01, "1/3")
        t.near(grid[1][0] / grid[2][0], 2 / 3, 0.01, "2/3")
        t.eq(grid[0][1], await t.token("@radar", "border"), "그리드 색")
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
    "UC-99-03 포커스 위치 없음": async (t) => {
      await t.open()
      t.eq(
        await t.page
          .locator(
            '[data-demo="sake"] [data-slot="radar-chart"] :is([tabindex], a, button)'
          )
          .count(),
        0,
        "포커스 받는 것 없음"
      )
    },
    "UC-99-04 모두 0은 가운데 점 · 모두 1은 바깥 그리드와 겹침": async (t) => {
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
      t.eq(v1, g1, "바깥 그리드와 겹침")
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
    "UC-99-07 다크 · 강제 색상 — 그리드와 값 선이 보임": async (t) => {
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
          `${mode} 그리드 ${grid} · 선 ${line} · 바탕 ${bg}`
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
      t.ok(grid !== "none" && line !== "none", `강제 색상 ${grid} · ${line}`)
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
    "05 40-35 너비는 부모까지 줄어듦": async (t) => {
      await t.open()
      const r = await t.rect("@radar-narrow")
      t.ok(r.w <= 160.5, `너비 ${r.w}`)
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
        // 자라는 모션이 끝난 뒤 측정한다
        await t.page.waitForFunction(() =>
          document.getAnimations().every((a) => a.playState !== "running")
        )
        t.eq(await rows.count(), 6, "여섯 행")
        const [fill, track] = [
          await rows.nth(0).locator(".kui-axis-fill").boundingBox(),
          await rows.nth(0).locator(".kui-axis-track").boundingBox(),
        ]
        // 테두리 1 안쪽 너비의 70%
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
          "값 텍스트"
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
          await t.page
            .locator('[data-testid="axis"] :is([tabindex], button)')
            .count(),
          0,
          "포커스 없음"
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
          t.ok(vr <= rr + 0.5, `${w} 값이 행 안`)
        }
        t.eq(await t.overflow(), 0, `${w} 넘침`)
      }
    },
    "UC-99-12 동작 줄이기 — 들어오는 모션 0": Object.assign(
      async (t) => {
        await t.open()
        const d = await t.css(q("axis", ".kui-axis-fill"), "animation-name")
        t.eq(d, "none", "모션 없음")
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "W2 D2 99 값 영역 — 처음 그려질 때 · 값이 바뀔 때 가운데에서 펼쳐짐(다른 차트의 들어옴과 같은 0.42초 · --ease-enter)":
      async (t) => {
        await t.open()
        const V = q("radar-change", ".kui-radar-value")
        t.eq(
          [
            await t.css(V, "animation-name"),
            await t.css(V, "animation-duration"),
            await t.css(V, "animation-timing-function"),
            await t.css(V, "transform-origin"),
          ],
          ["kui-radar-open", motionS("slow-02"), ease("enter"), "0px 0px"],
          "펼침"
        )
        const before = await t
          .$(V)
          .evaluate(
            (el) => ((window.__radarOld = el), el.getAttribute("points"))
          )
        await t.$("@radar-swap").click()
        await t.page.waitForFunction(
          (b) =>
            document
              .querySelector('[data-testid="radar-change"] .kui-radar-value')
              .getAttribute("points") !== b,
          before
        )
        t.eq(
          await t
            .$(V)
            .evaluate((el) => [
              el === window.__radarOld,
              el.getAnimations().map((a) => a.animationName),
            ]),
          [false, ["kui-radar-open"]],
          "값이 바뀌면 다시 붙어 다시 펼침"
        )
        await t.page.waitForFunction(
          () =>
            !document
              .querySelector('[data-testid="radar-change"] .kui-radar-value')
              .getAnimations().length
        )
        t.near((await spread(t, "radar-change")).share, 1, 0.03, "끝 — 다 펼침")
      },
    "지연 주입 — 처음 그림 · 값이 바뀐 뒤 영역이 가운데에서 펼쳐지는 중(W2 D2 99)":
      async (t) => {
        await slowOpen(t)
        await t.open()
        await t.frames(5)
        const a = await spread(t, "radar-change")
        t.ok(a.share < 0.5, `처음 — 덜 펼침(${a.share})`)
        t.ok(
          a.fromCenter < a.restCenter * 0.5 + 1,
          `처음 — 가운데 쪽(${a.fromCenter} · 다 펼치면 ${a.restCenter})`
        )
        await t.$("@radar-swap").click()
        await t.frames(5)
        const b = await spread(t, "radar-change")
        t.ok(b.share < 0.5, `바뀐 뒤 — 덜 펼침(${b.share})`)
      },
    "W2 D2 99 동작 줄이기 — 펼침 없음": Object.assign(
      async (t) => {
        await t.open()
        t.eq(
          await t.css(q("radar-change", ".kui-radar-value"), "animation-name"),
          "none",
          "처음 없음"
        )
        t.near((await spread(t, "radar-change")).share, 1, 0.03, "바로 다 펼침")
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
