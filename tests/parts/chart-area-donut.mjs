// 98 AreaChart · DonutChart — 명세 40의 테스트 케이스 · 유즈케이스 UC-98 · 05 40-33 · 34
import { axe } from "../axe.mjs"

const q = (id, s = "") => `[data-testid="${id}"] ${s}`
const svg = (id) => q(id, 'svg[role="img"]')
// 들어오는 모션(useEnter — 보이면 IntersectionObserver가 늦게 건다)이 끝난 뒤 측정한다. 스크롤 직후 「도는 모션 없음」만 보면
// 알림 전이라 그다음 위치 읽기가 들어오는 중의 조각을 읽었다(firefox 부하 · LATE_IO 60에서 UC-98-05 실패 2026-12-02 — t.entered)
const ready = async (t, id) => {
  await t.$(svg(id)).waitFor()
  await t.entered(svg(id))
}
const out = (t, id) => t.$(`@${id}-active`).textContent()
const live = (t, id) => t.$(q(id, '[data-slot="chart-live"]')).textContent()
const slices = (t, id) =>
  t.page.locator(q(id, ".kui-chart-slice")).evaluateAll((els) =>
    els.map((el) => {
      // 그림 좌표 — 들어오는 모션(부모 g의 회전 · 크기)과 상관없이
      const b = el.getBBox()
      return {
        i: Number(el.dataset.index),
        op: el.getAttribute("opacity"),
        fill: getComputedStyle(el).fill,
        w: b.width,
        h: b.height,
      }
    })
  )
const center = (t, id) =>
  t.page
    .locator(q(id, ":is(.kui-chart-center, .kui-chart-center-label)"))
    .allTextContents()
/** WCAG 상대 휘도 대비 — rgb() 문자열 둘 */
const contrast = (a, b) => {
  const lum = (c) => {
    const [r, g, bl] = c
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map((x) => Number(x) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
/** animate 호출을 센다 */
const countAnimate = (t) =>
  t.page.addInitScript(() => {
    window.__enter = []
    const orig = Element.prototype.animate
    Element.prototype.animate = function (k, o) {
      window.__enter.push([
        this.closest("[data-testid]")?.dataset.testid,
        o?.duration,
      ])
      return orig.call(this, k, o)
    }
  })

export default {
  slug: "chart-area-donut",
  tests: {
    "UC-98-01 영역 — 높이 224 · 선 2 accent · 칠 0.28 → 0 · 점은 고른 칸에만":
      async (t) => {
        await t.open()
        await ready(t, "area")
        t.eq(
          (await t.rect(q("area", '[data-slot="area-chart"]'))).h,
          224,
          "높이"
        )
        t.eq(
          await t.css(q("area", ".kui-chart-line"), "stroke"),
          await t.token("@area", "accent"),
          "선 색"
        )
        t.eq(
          await t.css(q("area", ".kui-chart-line"), "stroke-width"),
          "2px",
          "선 2"
        )
        const stops = await t.page
          .locator(q("area", "linearGradient stop"))
          .evaluateAll((els) =>
            els.map((el) => el.getAttribute("stop-opacity"))
          )
        t.eq(stops, ["0.28", "0"], "칠")
        t.eq(
          await t.page.locator(q("area", '[data-slot="chart-dot"]')).count(),
          0,
          "점 없음"
        )
        t.eq(
          (await t.page
            .locator(q("area", "[data-tick] line[stroke-dasharray]"))
            .count()) > 0,
          true,
          "97의 그리드"
        )
      },
    "UC-98-02 영역 칸에 포인터 · 키 — 세로선 border + 점 4.5 + 툴팁 · 끝에서 멈춤 · Esc":
      async (t) => {
        await t.open()
        await ready(t, "area")
        const b = await t.rect(svg("area"))
        await t.page.mouse.move(b.right - 10, b.y + 100)
        await t.$(q("area", '[data-slot="chart-tip"]')).waitFor()
        t.eq(await out(t, "area"), "29", "마지막 칸")
        t.eq(
          await t.css(q("area", ".kui-chart-cursor"), "stroke"),
          await t.token("@area", "border"),
          "세로선"
        )
        t.eq(
          await t.$(q("area", '[data-slot="chart-dot"]')).getAttribute("r"),
          "4.5",
          "점"
        )
        t.ok(
          /2026\.11\.30.*주문.*건/.test(
            await t.$(q("area", '[data-slot="chart-tip"]')).textContent()
          ),
          "툴팁"
        )
        await t.page.mouse.move(0, 0)
        await t.$(svg("area")).focus()
        t.eq(await out(t, "area"), "29", "포커스가 오면 마지막")
        await t.page.keyboard.press("ArrowRight")
        t.eq(await out(t, "area"), "29", "끝에서 멈춤")
        await t.page.keyboard.press("Home")
        await t.page.keyboard.press("ArrowLeft")
        t.eq(await out(t, "area"), "0", "처음에서 멈춤")
        t.eq(await live(t, "area"), "2026.11.01 50건", "읽는 글")
        await t.page.keyboard.press("Escape")
        t.eq(await out(t, "area"), "null", "Esc")
      },
    "UC-98-03 · 05 40-34 점 하나는 점만 · 모두 0은 0 선에 붙은 선": async (
      t
    ) => {
      await t.open()
      await ready(t, "area1")
      t.eq(
        await t.page.locator(q("area1", ".kui-chart-line")).count(),
        0,
        "선 없음"
      )
      t.eq(
        await t.page.locator(q("area1", '[data-slot="chart-dot"]')).count(),
        1,
        "점"
      )
      await ready(t, "area0")
      // 그림 좌표(getBBox)로 측정한다 — 들어오는 모션(부모 g의 transform)과 상관없이
      const [line, zero] = await t.page.evaluate(() => {
        const l = document
          .querySelector('[data-testid="area0"] .kui-chart-line')
          .getBBox()
        const z = Number(
          document
            .querySelector('[data-testid="area0"] [data-tick="0"] line')
            .getAttribute("y1")
        )
        return [{ y: l.y, height: l.height }, z]
      })
      t.ok(line.height < 0.5, `납작 ${line.height}`)
      t.near(line.y, zero, 0.5, "0 선에 붙음")
    },
    "UC-98-04 도넛 — 높이 176 · 바깥 78 · 안 54 · 조각 사이 2 · 가운데 「전체」와 합 20/28 600 · 범례 안":
      async (t) => {
        await t.open()
        await ready(t, "donut")
        t.eq((await t.rect(q("donut", ".kui-chart-plot"))).h, 176, "높이")
        const ring = await t.rect(q("donut", ".kui-chart-ring"))
        t.near(ring.w, 156, 0.6, "바깥 78")
        t.eq(
          await t.css(q("donut", ".kui-chart-slice"), "stroke-width"),
          "2px",
          "사이 2"
        )
        t.eq(
          await t.css(q("donut", ".kui-chart-slice"), "stroke"),
          await t.token("@donut", "surface"),
          "사이 surface"
        )
        t.eq(await center(t, "donut"), ["10", "전체"], "가운데")
        t.eq(
          await t.css(q("donut", ".kui-chart-center"), "font-size"),
          "20px",
          "20"
        )
        t.eq(
          await t.css(q("donut", ".kui-chart-center"), "font-weight"),
          "600",
          "600"
        )
        const hole = await t.$(q("donut", ".kui-chart-ring")).getAttribute("d")
        t.ok(/A54,54/.test(hole), "안 54")
        t.eq(
          await t.page
            .locator(
              q("donut", '[data-slot="donut-chart"] [data-slot="chart-legend"]')
            )
            .count(),
          1,
          "범례 안"
        )
      },
    "UC-98-05 도넛 조각에 포인터 — 4 커지고 나머지 0.5 · 가운데가 그 조각으로":
      async (t) => {
        await t.open()
        await ready(t, "donut")
        const before = await slices(t, "donut")
        const b = await t.page
          .locator(q("donut", ".kui-chart-slice"))
          .nth(0)
          .boundingBox()
        await t.page.mouse.move(b.x + b.width - 6, b.y + b.height / 2)
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="donut-active"]')
              .textContent === "0"
        )
        const after = await slices(t, "donut")
        t.ok(
          after[0].w > before[0].w + 3,
          `커짐 ${before[0].w} → ${after[0].w}`
        )
        t.eq(
          after.map((s) => s.op),
          ["1", "0.5", "0.5"],
          "나머지 0.5"
        )
        t.eq(await center(t, "donut"), ["5", "승인 대기"], "가운데")
        await t.page
          .locator(q("donut", '[data-slot="chart-legend"] li'))
          .nth(2)
          .hover()
        t.eq(await out(t, "donut"), "2", "범례 올림")
      },
    "UC-98-06 · 07 도넛 Tab → 마지막 조각 · → 끝에서 멈춤 · Esc면 「전체」 · 「승인 대기 5 50%」":
      async (t) => {
        await t.open()
        await ready(t, "donut")
        await t.$(svg("donut")).focus()
        t.eq(await out(t, "donut"), "2", "마지막 조각")
        await t.page.keyboard.press("ArrowRight")
        t.eq(await out(t, "donut"), "2", "끝에서 멈춤")
        await t.page.keyboard.press("Home")
        t.eq(await live(t, "donut"), "승인 대기 5 50%", "읽는 글")
        t.eq(
          await t
            .$(q("donut", '[data-slot="chart-legend"]'))
            .getAttribute("aria-label"),
          "상태별 주문 수",
          "범례 이름"
        )
        await t.page.keyboard.press("Escape")
        t.eq(await center(t, "donut"), ["10", "전체"], "Esc")
        const [name, desc] = await t
          .$(svg("donut"))
          .evaluate((el) => [
            document.getElementById(el.getAttribute("aria-labelledby"))
              .textContent,
            document.getElementById(el.getAttribute("aria-describedby"))
              .textContent,
          ])
        t.eq(
          [name, desc],
          ["상태별 주문", "승인 대기가 절반입니다. 모두 10건입니다."],
          "이름 · 요약"
        )
      },
    "UC-98-08 · 05 40-34 하나가 100%는 끊김 없는 고리 · 0인 조각은 그리지 않음(범례에는 0) · 모두 0은 border 고리 + 「전체 0」":
      async (t) => {
        await t.open()
        await ready(t, "donut100")
        const one = await slices(t, "donut100")
        t.eq(one.length, 1, "한 조각")
        t.near(one[0].w, 156, 0.5, "고리 전체")
        t.near(one[0].h, 156, 0.5, "고리 전체 높이")
        await ready(t, "donut-zero-slice")
        t.eq(
          (await slices(t, "donut-zero-slice")).map((s) => s.i),
          [0, 2],
          "0인 조각 없음"
        )
        t.eq(
          await t.page
            .locator(q("donut-zero-slice", '[data-slot="chart-legend"] li'))
            .nth(1)
            .textContent(),
          "오배송00%",
          "범례에는 0"
        )
        await ready(t, "donut0")
        t.eq((await slices(t, "donut0")).length, 0, "조각 없음")
        t.eq(
          await t.css(q("donut0", ".kui-chart-ring"), "fill"),
          await t.token("@donut0", "border"),
          "border 고리"
        )
        t.eq(await center(t, "donut0"), ["0", "전체"], "전체 0")
      },
    "UC-98-09 · 05 40-34 tone 없는 조각은 accent의 밝기 차 · 뜻 있는 조각은 그 색":
      async (t) => {
        await t.open()
        await ready(t, "donut")
        const f = (await slices(t, "donut")).map((s) => s.fill)
        t.eq(new Set(f).size, 3, `셋이 갈림 ${f}`)
        t.eq(f[0], await t.token("@donut", "accent"), "첫째는 accent")
        const legend = await t.page
          .locator(q("donut", ".kui-chart-legend .kui-chart-swatch"))
          .evaluateAll((els) =>
            els.map((el) => getComputedStyle(el).backgroundColor)
          )
        t.eq(legend.length, 3, "범례 점")
        await ready(t, "donut-tone")
        const g = (await slices(t, "donut-tone")).map((s) => s.fill)
        t.eq(
          g,
          [
            await t.token("@donut-tone", "accent"),
            await t.token("@donut-tone", "success-soft-foreground"),
            await t.token("@donut-tone", "danger"),
          ],
          "시맨틱 색"
        )
      },
    "UC-98-10 360 · 320 · 범례 한글 60자 · 12자리 값 — 넘침 0": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 900 })
        await t.open()
        const box = await t.rect("@donut-long")
        const lg = await t.rect(q("donut-long", '[data-slot="chart-legend"]'))
        t.ok(lg.right <= box.right + 0.5, `${w} 범례 칸 안`)
        t.eq(await t.overflow(), 0, `${w} 넘침`)
      }
    },
    "UC-98-11 들어옴 420ms 한 번(영역 · 도넛)": async (t) => {
      await countAnimate(t)
      await t.open()
      await ready(t, "donut")
      await t.page.waitForFunction(() =>
        window.__enter.some((e) => e[0] === "donut")
      )
      const e = await t.page.evaluate(() => window.__enter)
      t.eq(
        e.filter((x) => x[0] === "area"),
        [["area", 420]],
        "영역"
      )
      t.eq(
        e.filter((x) => x[0] === "donut"),
        [["donut", 420]],
        "도넛"
      )
    },
    "UC-98-11 동작 줄이기 — 들어오는 모션 0": Object.assign(
      async (t) => {
        await countAnimate(t)
        await t.open()
        await ready(t, "donut")
        await t.page.waitForTimeout(500)
        t.eq(await t.page.evaluate(() => window.__enter.length), 0, "모션 없음")
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "UC-98-11 다크 — 남은 비율 바탕 border가 패널과 갈림 · 고른 상태 axe":
      async (t) => {
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open()
          await ready(t, "donut0")
          t.ok(
            (await t.css(q("donut0", ".kui-chart-ring"), "fill")) !==
              (await t.token("@donut0", "surface")),
            `${mode} 고리가 보임`
          )
          await t.$(svg("donut")).focus()
          await t.$(svg("area")).focus()
          await t.page.keyboard.press("Home")
          t.eq(
            await axe(t.page, '[data-testid="area"]'),
            "",
            `${mode} 영역 axe`
          )
          await t.$(svg("donut")).focus()
          t.eq(
            await axe(t.page, '[data-testid="donut"]'),
            "",
            `${mode} 도넛 axe`
          )
        }
      },
    "UC-98-11 강제 색상 — 조각 경계가 보임": Object.assign(
      async (t) => {
        await t.open()
        await ready(t, "donut")
        const [fill, stroke] = await t.page.evaluate(() => {
          const s = getComputedStyle(
            document.querySelector('[data-testid="donut"] .kui-chart-slice')
          )
          return [s.fill, s.stroke]
        })
        t.ok(fill !== stroke, `칠 ${fill} · 경계 ${stroke}`)
      },
      { context: { forcedColors: "active" } }
    ),
    "UC-98-12 · 05 40-33 빈 자료 — 그리지 않고 앱의 빈 화면 · 제목 · 요약은 남음":
      async (t) => {
        await t.open()
        for (const id of ["area-empty", "donut-empty"]) {
          t.eq(await t.page.locator(q(id, "svg")).count(), 0, `${id} 그림 없음`)
          t.eq(
            await t.$(q(id, '[data-slot="empty-state"]')).textContent(),
            "데이터가 없습니다.",
            `${id} 빈 화면`
          )
          t.ok(
            (await t.$(q(id, ".kui-chart-summary")).textContent()).length > 0,
            `${id} 요약`
          )
        }
      },
    "영역 높이 — height 300이면 그림 영역 · svg 300 · 기본 224 · 축 글이 영역 안":
      async (t) => {
        await t.open()
        for (const [id, h] of [
          ["area", 224],
          ["area-h300", 300],
        ]) {
          await ready(t, id)
          const r = await t.page.evaluate((s) => {
            const plot = document.querySelector(`${s} .kui-chart-plot`)
            const svg = plot?.querySelector("svg")
            const p = plot?.getBoundingClientRect()
            const texts = [...(svg?.querySelectorAll("text") ?? [])].map((x) =>
              x.getBoundingClientRect()
            )
            return {
              plot: Math.round(p?.height ?? 0),
              svg: Number(svg?.getAttribute("height")),
              inside: texts.every(
                (b) => b.top >= p.top - 0.5 && b.bottom <= p.bottom + 0.5
              ),
            }
          }, `[data-testid="${id}"]`)
          t.eq(r.plot, h, `${id} 그림 영역 높이`)
          t.eq(r.svg, h, `${id} svg 높이`)
          t.ok(r.inside, `${id} 축 글이 영역 안`)
        }
      },
    "영역 비교 시리즈(compare) — 칠 없는 점선 muted · 지금 선 아래 · 선 모양 범례 · 숨은 표 4열 · 툴팁 두 줄 · 읽는 글 둘":
      async (t) => {
        await t.open()
        await ready(t, "area-cmp")
        const c = q("area-cmp", '[data-slot="chart-compare"]')
        t.eq(await t.page.locator(c).count(), 1, "비교 선 하나")
        t.eq(await t.css(c, "fill"), "none", "칠 없음")
        t.eq(
          await t.css(c, "stroke"),
          await t.token("@area-cmp", "muted"),
          "muted"
        )
        t.eq(await t.$(c).getAttribute("stroke-dasharray"), "0.1 4", "점선")
        t.eq(await t.css(c, "stroke-width"), "2px", "선 2")
        const order = await t.page.evaluate(() => {
          const g = document.querySelector(
            '[data-testid="area-cmp"] [data-slot="chart-compare"]'
          ).parentElement
          return [...g.children].map((e) => e.getAttribute("class"))
        })
        t.eq(
          order,
          ["kui-chart-compare", "kui-chart-area", "kui-chart-line"],
          "비교 선이 맨 아래"
        )
        t.eq(
          (await t.rect(q("area-cmp", '[data-slot="area-chart"]'))).h,
          224,
          "범례는 그림 영역 밖"
        )
        const legend = q("area-cmp", '[data-slot="chart-legend"]')
        t.eq(
          await t.page
            .locator(`${legend} .kui-chart-legend-label`)
            .allTextContents(),
          ["이번 달", "지난달"],
          "범례 이름"
        )
        t.eq(
          await t.page
            .locator(`${legend} .kui-chart-key`)
            .evaluateAll((els) => els.map((e) => e.dataset.line)),
          ["solid", "dotted"],
          "범례 선 모양"
        )
        t.eq(
          await t.page.locator(`${legend} .kui-chart-legend-value`).count(),
          0,
          "범례 값 없음"
        )
        t.eq(
          await t.$(legend).getAttribute("aria-label"),
          "일별 주문 — 이번 달과 지난달 범례",
          "범례 이름(읽기)"
        )
        const table = q("area-cmp", '[data-slot="chart-data"]')
        t.eq(
          await t.page.locator(`${table} thead th`).allTextContents(),
          ["기간", "이번 달", "지난달 기간", "지난달"],
          "표 헤더"
        )
        t.eq(
          await t.page.locator(`${table} tbody tr`).count(),
          30,
          "표 행 = 지금 시리즈 점"
        )
        t.eq(
          await t.page
            .locator(`${table} tbody tr`)
            .first()
            .locator("th, td")
            .allTextContents(),
          ["2026.11.01", "50건", "2026.10.01", "15건"],
          "첫 행 4열"
        )
        const top = Math.max(
          ...(await t.page
            .locator(q("area-cmp", "[data-tick]"))
            .evaluateAll((els) => els.map((e) => Number(e.dataset.tick))))
        )
        t.ok(top >= 111, `눈금이 두 시리즈를 덮음(지난달 5일 111) ${top}`)
        const b = await t.rect(svg("area-cmp"))
        await t.page.mouse.move(b.right - 10, b.y + 100)
        const tip = q("area-cmp", '[data-slot="chart-tip"]')
        await t.$(tip).waitFor()
        t.eq(await out(t, "area-cmp"), "29", "마지막 칸")
        t.eq(
          await t.page.locator(`${tip} .kui-chart-tip-row`).allTextContents(),
          ["이번 달58건", "지난달 · 2026.10.3016건"],
          "툴팁 두 줄"
        )
        t.eq(
          await t.page
            .locator(`${tip} .kui-chart-key`)
            .evaluateAll((els) => els.map((e) => e.dataset.line)),
          ["solid", "dotted"],
          "툴팁 선 모양"
        )
        t.eq(
          await t.page
            .locator(q("area-cmp", '[data-slot="chart-compare-dot"]'))
            .count(),
          1,
          "비교 점"
        )
        await t.page.mouse.move(0, 0)
        await t.$(svg("area-cmp")).focus()
        await t.page.keyboard.press("Home")
        t.eq(
          await live(t, "area-cmp"),
          "2026.11.01 50건, 지난달 2026.10.01 15건",
          "읽는 글 둘"
        )
        t.eq(
          await t.page
            .locator(
              q(
                "area",
                ':is([data-slot="chart-compare"], [data-slot="chart-legend"], thead)'
              )
            )
            .count(),
          0,
          "compare 없으면 그대로"
        )
      },
    "영역 비교 선 대비 — 네 테마에서 surface · background와 3:1 이상(WCAG 1.4.11)":
      async (t) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.open({ theme, mode })
            await ready(t, "area-cmp")
            const fg = await t.css(
              q("area-cmp", '[data-slot="chart-compare"]'),
              "stroke"
            )
            // 그림이 놓이는 바탕 — 패널(surface) · 페이지(background)
            for (const bg of ["surface", "background"]) {
              const c = await t.token("@area-cmp", bg)
              const r = contrast(fg, c)
              t.ok(
                r >= 3,
                `${theme} ${mode} ${bg} ${fg} / ${c} = ${r.toFixed(2)}`
              )
            }
          }
      },
  },
}
