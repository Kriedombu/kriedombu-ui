// 71 Skeleton · SkeletonGroup — 명세 50의 테스트 · UC-71 · UC-라-07
import { K } from "../lib.mjs"
const top = (t, s) =>
  t.$(s).evaluate((el) => el.getBoundingClientRect().y + window.scrollY)

/** 조회 실패의 다시 시도 */
const RETRY = '[data-testid="fail"] [data-error-retry]'
/** 한 번 누르고 처리(0.8초)가 끝날 때까지 시계를 옮긴다 — 끝난 뒤 돌던 화살표가 바퀴를 마칠 때(진짜 시간의 CSS 모션)까지 기다린다(W2 D2 71) */
const retryOnce = async (t) => {
  await t.$(RETRY).click()
  await t.tick(1000)
  await t.page.locator(`${RETRY}:not([data-pending="true"])`).waitFor()
}
/** 누른 동안의 버튼 — 글 · 화살표 · 가운데 스피너 · 화살표의 각을 프레임마다 적는다(처리 중이 풀리면 멈춤) */
const spinLog = (t, sel) =>
  t.$(sel).evaluate(
    (b) =>
      new Promise((done) => {
        const out = []
        const icon = b.querySelector(".kui-retry-icon")
        const read = () => {
          const dot = b.querySelector(".kui-busy-dot")
          const label = b.querySelector(
            ":scope > .kui-stable, :scope > .kui-label"
          )
          const shown = b.querySelector(":scope > .kui-stable > :first-child")
          const r = document.createRange()
          r.selectNodeContents(shown)
          const l = r.getBoundingClientRect()
          const g = icon.closest(".kui-button-icon").getBoundingClientRect()
          return {
            busy: b.getAttribute("data-pending"),
            dot: Boolean(dot && getComputedStyle(dot).display !== "none"),
            label: getComputedStyle(label).opacity,
            icon: getComputedStyle(icon.closest(".kui-button-icon")).opacity,
            text: shown.textContent,
            angle: getComputedStyle(icon).transform,
            order:
              g.right <= l.x + 0.5
                ? "start"
                : l.right <= g.x + 0.5
                  ? "end"
                  : "겹침",
          }
        }
        b.click()
        const frame = () => {
          const x = read()
          out.push(x)
          if (x.busy === "true" || out.length < 3) requestAnimationFrame(frame)
          else done(out)
        }
        requestAnimationFrame(frame)
      })
  )

export default [
  {
    slug: "skeleton",
    tests: {
      "조회 실패 — 다시 시도로 다시 조회 · 연달아 세 번째부터 쉼 2 · 4초 · 쉬는 동안 누름 0 · 너비 그대로(W2 D2 71)":
        async (t) => {
          // 데모의 0.8초 조회 · 쉬는 시간을 테스트가 옮긴다 — 심기만 한 시계는 실제 시간을 따라 흘러 「쉬는 동안」이 부하에서 끝난다(t.openHeld · check:test-waits ⑬)
          await t.openHeld()
          await t.$("@to-fail").click()
          await t.$(RETRY).waitFor()
          t.eq(
            await t.$(RETRY).getAttribute("data-variant"),
            "outline",
            "테두리"
          )
          const w = (await t.rect(RETRY)).w
          await retryOnce(t)
          await retryOnce(t)
          t.eq(await t.$("@tries").textContent(), "2", "두 번은 쉬지 않음")
          t.eq(
            await t.$(RETRY).getAttribute("aria-disabled"),
            null,
            "두 번 뒤 누름"
          )
          await retryOnce(t)
          t.eq(await t.$("@tries").textContent(), "3", "세 번째")
          t.ok(/2초 뒤/.test(await t.$(RETRY).innerText()), "쉼 2초 글")
          t.eq(await t.$(RETRY).getAttribute("aria-disabled"), "true", "쉼")
          t.ok(
            /다시 시도 — \d초 뒤에 누를 수 있습니다/.test(
              await t.$(RETRY).getAttribute("aria-label")
            ),
            "읽는 이름"
          )
          t.eq((await t.rect(RETRY)).w, w, "쉬는 동안 너비")
          await t.$(RETRY).click({ force: true })
          await t.tick(500)
          t.eq(await t.$("@tries").textContent(), "3", "쉬는 동안 누름 0")
          await t.tick(2000)
          t.eq(await t.$(RETRY).getAttribute("aria-disabled"), null, "쉼 끝")
          t.ok(/다시 시도/.test(await t.$(RETRY).innerText()), "글 되돌아감")
          await retryOnce(t)
          t.eq(await t.$("@tries").textContent(), "4", "네 번째")
          t.ok(/4초 뒤/.test(await t.$(RETRY).innerText()), "쉼 4초")
          // 쉰 뒤 30초가 지나면 처음부터 센다
          await t.tick(4500 + 31000)
          await retryOnce(t)
          t.eq(
            await t.$(RETRY).getAttribute("aria-disabled"),
            null,
            "다시 처음부터"
          )
        },
      "조회 실패의 다시 시도 — 누른 동안 글 · 화살표 그대로 · 화살표만 돎 · 가운데 스피너 0 · 화살표 위치 start · end(W2 D2 71)":
        async (t) => {
          await t.open()
          for (const [phase, side] of [
            ["fail", "start"],
            ["fail-end", "end"],
          ]) {
            await t.$(`@to-${phase}`).click()
            const sel = `[data-testid="${phase}"] [data-error-retry]`
            await t.$(sel).waitFor()
            const all = await spinLog(t, sel)
            const busy = all.filter((x) => x.busy === "true")
            t.ok(busy.length > 10, `${phase} 처리 중 기록 ${busy.length}`)
            for (const x of busy)
              t.eq(
                [x.dot, x.label, x.icon, x.text, x.order],
                [false, "1", "1", "다시 시도", side],
                `${phase} 글 · 화살표 그대로`
              )
            t.ok(
              new Set(busy.map((x) => x.angle)).size > 3,
              `${phase} 화살표가 돎`
            )
            t.eq(
              await t.$("@tries").textContent(),
              phase === "fail" ? "1" : "2",
              `${phase} 조회`
            )
          }
        },
      "모양 — 줄 높이 --b-lh · radius 4 · 바탕 default · 네모 · 원": async (
        t
      ) => {
        for (const [density, lh] of [
          ["compact", 20],
          ["regular", 24],
          ["roomy", 24],
        ]) {
          await t.open({ theme: "web", density })
          t.eq((await t.rect("@line")).h, lh, `${density} 줄 높이`)
          t.eq(await t.css("@line", "border-radius"), "4px", "radius")
          t.eq(
            await t.css("@line", "background-color"),
            await t.token("@line", "default"),
            "바탕"
          )
          const line = await t.rect("@line")
          t.eq(line.w, 360, "너비 100%")
          t.near((await t.rect("@half")).w, 144, 0.6, "40%")
          const box = await t.rect("@box")
          t.eq([box.w, box.h], [120, 80], "네모는 감싼 것이 정함")
          const c = await t.rect("@circle")
          t.eq([c.w, c.h], [40, 40], "원")
          t.eq(await t.css("@circle", "border-radius"), "50%", "둥글게")
        }
      },
      "네모 height — 높이를 정하지 않은 칸 안에서 6.25rem = 100 · 너비는 칸 100%":
        async (t) => {
          await t.open()
          const b = await t.rect("@box-h")
          t.eq([b.w, b.h], [360, 100], "너비 360 · 높이 100")
          t.eq((await t.rect("@box-free")).h, 100, "칸 높이도 100")
        },
      "줄 여럿 — 1 · 3 · 100 · 사이 --k · 마지막이 짧음": async (t) => {
        for (const [density, k] of Object.entries(K).map(([d, v]) => [
          d,
          `${v}px`,
        ])) {
          await t.open({ density })
          for (const n of [3, 100]) {
            const ws = await t.page
              .locator(`[data-testid="l-${n}"] > *`)
              .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().width))
            t.eq(ws.length, n, `${n}줄`)
            t.ok(
              ws.at(-1) < ws[0] && ws.slice(0, -1).every((w) => w === ws[0]),
              `${n} 마지막이 짧음`
            )
            t.eq(await t.css(`@l-${n}`, "row-gap"), k, `${density} 사이`)
          }
          t.eq((await t.rect("@l-1")).w, 360, "한 줄은 온 너비")
        }
      },
      "모션 — 흐림 1 ↔ 0.5 · 1초마다": async (t) => {
        await t.open()
        t.eq(
          await t.$("@line").evaluate((el) => {
            const c = getComputedStyle(el)
            return [
              c.animationDuration,
              c.animationDirection,
              c.animationIterationCount,
              c.animationTimingFunction,
            ]
          }),
          ["1s", "alternate", "infinite", "ease-in-out"],
          "모션"
        )
        const seen = await t.page.evaluate(async () => {
          const el = document.querySelector('[data-testid="line"]')
          let lo = 1
          let hi = 0
          const end = performance.now() + 2300
          while (performance.now() < end) {
            const o = Number(getComputedStyle(el).opacity)
            lo = Math.min(lo, o)
            hi = Math.max(hi, o)
            await new Promise(requestAnimationFrame)
          }
          return [lo, hi]
        })
        t.near(seen[0], 0.5, 0.05, "가장 흐림")
        t.near(seen[1], 1, 0.05, "가장 짙음")
      },
      "동작 줄이기 — 멈춤": Object.assign(
        async (t) => {
          await t.open()
          t.eq(await t.css("@line", "animation-name"), "none", "멈춤")
          t.eq(await t.css("@line", "opacity"), "1", "그대로")
        },
        { context: { reducedMotion: "reduce" } }
      ),
      "읽기 — 그룹에 글 하나 · 조각은 장식 · aria-busy · 포커스 없음": async (
        t
      ) => {
        await t.open()
        const g = '[data-testid="group"]'
        t.eq(await t.$(g).getAttribute("aria-busy"), "true", "aria-busy")
        t.eq(
          await t.page.locator(`${g} [role="status"]`).allTextContents(),
          ["주문을 불러오는 중입니다."],
          "글 하나"
        )
        t.eq(
          await t.$('[data-testid="cards"] [role="status"]').textContent(),
          "불러오는 중입니다",
          "기본 글"
        )
        t.eq(
          await t.page
            .locator(".kui-skeleton")
            .evaluateAll(
              (a) => a.filter((x) => !x.closest('[aria-hidden="true"]')).length
            ),
          0,
          "조각은 모두 장식"
        )
        t.eq(
          (await t.$(g).ariaSnapshot()).trim(),
          "- status: 주문을 불러오는 중입니다.",
          "읽히는 것"
        )
        t.eq(
          await t.page
            .locator(".kui-skeleton, .kui-skeleton-group")
            .evaluateAll((a) => a.filter((x) => x.tabIndex >= 0).length),
          0,
          "포커스 없음"
        )
      },
      "표의 스켈레톤 행 — 표 이름과 헤더가 남음": async (t) => {
        await t.open()
        t.eq(
          await t.$("@table").getAttribute("aria-label"),
          "주문 불러오는 중",
          "이름"
        )
        t.eq(
          await t.page.locator('[data-testid="table"] th').allTextContents(),
          ["주문번호", "금액"],
          "머리"
        )
      },
      "글이 오면 모션 0(세 밀도) · 실패와 0건으로 바뀌면 aria-busy가 풀림":
        async (t) => {
          for (const density of ["compact", "regular", "roomy"]) {
            await t.open({ density })
            const y = await top(t, "@after")
            await t.$("@to-done").click()
            t.near(await top(t, "@after"), y, 0.5, `${density} 모션`)
          }
          await t.$("@to-fail").click()
          t.eq(
            [
              await t.page.locator('[data-testid="load"] [aria-busy]').count(),
              await t
                .$('[data-testid="load"] [data-slot="error-state"]')
                .getAttribute("role"),
            ],
            [0, "alert"],
            "실패"
          )
          await t.$("@to-none").click()
          t.eq(
            await t.page
              .locator('[data-testid="load"] [data-slot="empty-state"]')
              .count(),
            1,
            "0건"
          )
        },
      "네 테마 — 패널과 페이지 바탕에서 갈려 보임": async (t) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.open({ theme, mode })
            const c = await t.css("@line", "background-color")
            for (const bg of ["surface", "page"])
              t.ok(c !== (await t.token("@line", bg)), `${theme} ${mode} ${bg}`)
          }
      },
      "320 · 360 — 부모를 넘지 않음": async (t) => {
        for (const w of [320, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
      "강제 색상 — 테두리로 보임 · 크기 그대로": Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open()
          t.eq(await t.css("@line", "border-top-width"), "1px", "테두리")
          t.eq((await t.rect("@line")).h, 20, "높이")
        },
        { context: { forcedColors: "active" } }
      ),
    },
  },
]
