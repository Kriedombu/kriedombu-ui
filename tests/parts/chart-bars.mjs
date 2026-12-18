// 97 ChartFrame · Bars · Legend — 명세 40의 테스트 케이스 · 유즈케이스 UC-97 · 05 40-32 · 33
import { axe } from "../axe.mjs"
import { easeNums, easeOf, motionMs } from "../lib.mjs"

const q = (id, s = "") => `[data-testid="${id}"] ${s}`
const svg = (id) => q(id, 'svg[role="img"]')
/** 그려지고 들어오는 모션(useEnter — 보이면 IntersectionObserver가 늦게 건다)이 끝날 때까지(t.entered · chart-area-donut과 같은 패턴) */
const ready = async (t, id) => {
  await t.$(svg(id)).waitFor()
  await t.entered(svg(id))
}
/** 막대마다 [불투명도, 칠] */
const bars = (t, id) =>
  t.page
    .locator(q(id, ".kui-chart-bar"))
    .evaluateAll((els) =>
      els.map((el) => [
        el.getAttribute("opacity"),
        getComputedStyle(el).fill,
        el.getBoundingClientRect().width,
      ])
    )
const opacities = async (t, id) => (await bars(t, id)).map((b) => b[0])
const live = (t, id) => t.$(q(id, '[data-slot="chart-live"]')).textContent()
/**
 * 막대 i의 위치(화면 기준) — 공용 t.box(상자가 비지 않고 두 프레임 동안 같으며 막대를 감싼 것에 도는 모션이 없을 때 · 5초 넘으면 실패).
 * 파이어폭스는 scaleY(0)인 막대(들어오는 모션의 첫 프레임 — 부하에서 길어짐)의 상자를 svg 원점의 0×0으로 준다(측정 2026-11-29: 시각 0에 멈춘 모션에서
 * {x:56,y:149,0×0} · 크로뮴 · 웹킷은 제 x에 높이 0). 그 위치를 누르면 영역 밖이라 「누르면 선택: "null" ≠ "3"」으로 흔들렸다
 */
const barBox = (t, id, i) =>
  t.box(t.page.locator(q(id, ".kui-chart-bar")).nth(i))
/** 다 들어온 뒤의 막대 너비 — 들어오는 동안(0 · 0×0)의 너비로 「최대 28」을 검사하면 맞아 버린다 */
const barWidths = async (t, id) => {
  const n = await t.page.locator(q(id, ".kui-chart-bar")).count()
  const w = []
  for (let i = 0; i < n; i++) w.push((await barBox(t, id, i)).width)
  return w
}
/** 막대 i의 가운데에 마우스를 올린다 */
const hoverBar = async (t, id, i) => {
  const b = await barBox(t, id, i)
  await t.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
}
const inside = (a, b) =>
  a.x >= b.x - 0.5 &&
  a.right <= b.right + 0.5 &&
  a.y >= b.y - 0.5 &&
  a.bottom <= b.bottom + 0.5

export default {
  slug: "chart-bars",
  tests: {
    "UC-97-01 막대 accent · 위만 둥근 5 · 가로 그리드 점선(0은 실선) · 높이 224 · 막대 너비 칸 0.6(최대 28)":
      async (t) => {
        await t.open()
        await ready(t, "weeks")
        t.eq((await t.rect(q("weeks", '[data-slot="bars"]'))).h, 224, "높이")
        const b = await bars(t, "weeks")
        t.eq(b.length, 12, "막대 수")
        t.ok(
          b.every((x) => x[1] === b[0][1]),
          "한 색"
        )
        t.eq(b[0][1], await t.token("@weeks", "accent"), "accent")
        const w = await barWidths(t, "weeks")
        t.ok(
          w.every((x) => x <= 28.1),
          `최대 28 ${w}`
        )
        const d = await t.$(q("weeks", ".kui-chart-bar")).getAttribute("d")
        t.ok(/^M[\d.]+,[\d.]+V[\d.]+Q/.test(d), "위 radius 곡선")
        t.ok(/V[\d.]+Z$/.test(d), "바닥은 각짐")
        const grid = await t.page
          .locator(q("weeks", "[data-tick] line"))
          .evaluateAll((els) =>
            els.map((el) => [
              el.parentElement.dataset.tick,
              el.getAttribute("stroke-dasharray"),
              getComputedStyle(el).stroke,
            ])
          )
        t.eq(grid[0].slice(0, 2), ["0", null], "0은 실선")
        t.ok(
          grid.slice(1).every((g) => g[1] === "3 3"),
          "나머지 점선"
        )
        t.eq(grid[0][2], await t.token("@weeks", "border"), "그리드 border")
        t.eq(
          await t.css(q("weeks", ".kui-chart-axis"), "fill"),
          await t.token("@weeks", "muted"),
          "글 muted"
        )
        t.eq(
          await t.css(q("weeks", ".kui-chart-axis"), "font-variant-numeric"),
          "tabular-nums",
          "고정폭 숫자"
        )
      },
    "UC-97-02 올리면 밴드 sel · 나머지 0.4 · 툴팁이 판 밖으로 나가지 않음":
      async (t) => {
        await t.open()
        await ready(t, "weeks")
        const plot = await t.rect(q("weeks", '[data-slot="bars"]'))
        for (const i of [0, 5, 11]) {
          await hoverBar(t, "weeks", i)
          await t.$(q("weeks", '[data-slot="chart-tip"]')).waitFor()
          const op = await opacities(t, "weeks")
          t.eq(op[i], "1", `${i} 고른 막대`)
          t.ok(
            op.filter((_, j) => j !== i).every((o) => o === "0.4"),
            `${i} 나머지 0.4`
          )
          t.eq(
            await t.css(q("weeks", ".kui-chart-band"), "fill"),
            await t.token("@weeks", "sel"),
            "밴드 sel"
          )
          // 위치 옮김(0.1초)이 끝난 뒤 — 시각을 세지 않고 모션이 멈추기를
          await t.still(q("weeks", '[data-slot="chart-tip"]'))
          const tip = await t.rect(q("weeks", '[data-slot="chart-tip"]'))
          t.ok(
            inside(tip, plot),
            `${i} 툴팁 판 안 ${JSON.stringify([tip, plot])}`
          )
          t.eq(
            await t
              .$(q("weeks", '[data-slot="chart-tip"]'))
              .getAttribute("aria-hidden"),
            "true",
            "툴팁 읽지 않음"
          )
        }
        t.ok(
          /결제 합계/.test(
            await t.$(q("weeks", '[data-slot="chart-tip"]')).textContent()
          ),
          "값 이름"
        )
        t.ok(
          /11\.16 - 11\.22.*1,380,000원/.test(
            await t.$(q("weeks", '[data-slot="chart-tip"]')).textContent()
          ),
          "range · 값 텍스트"
        )
        await t.page.mouse.move(0, 0)
        await t.page.waitForFunction(
          () => !document.querySelector('[data-testid="weeks"] .kui-chart-band')
        )
        t.eq(
          await t.$("@weeks-active").textContent(),
          "null",
          "포인터가 나가면 해제"
        )
      },
    "05 40-32 누르면 그 칸 선택 · 다시 누르면 해제(터치 · 마우스)": async (
      t
    ) => {
      await t.open()
      await ready(t, "weeks")
      const b = await barBox(t, "weeks", 3)
      const at = [b.x + b.width / 2, b.y + b.height / 2]
      const tap = (type) =>
        t.$(svg("weeks")).evaluate(
          (el, [x, y, type]) =>
            el.dispatchEvent(
              new PointerEvent("pointerdown", {
                bubbles: true,
                clientX: x,
                clientY: y,
                pointerType: type,
              })
            ),
          [...at, type]
        )
      await tap("touch")
      t.eq(await t.$("@weeks-active").textContent(), "3", "누르면 선택")
      await tap("touch")
      t.eq(await t.$("@weeks-active").textContent(), "null", "다시 누르면 해제")
      await t.page.mouse.move(...at)
      t.eq(await t.$("@weeks-active").textContent(), "3", "올리면 선택")
      await t.page.mouse.down()
      await t.page.mouse.up()
      t.eq(await t.$("@weeks-active").textContent(), "3", "첫 누름은 그대로")
      await t.page.mouse.down()
      await t.page.mouse.up()
      t.eq(
        await t.$("@weeks-active").textContent(),
        "null",
        "두 번째 누름 해제"
      )
    },
    "UC-97-03 Tab → 마지막 칸 · ← 끝에서 멈춤 · Home · End · Esc 해제(포커스 남음) · 고리":
      async (t) => {
        await t.open()
        await ready(t, "weeks")
        await t.page.keyboard.press("Tab")
        for (let i = 0; i < 40; i++) {
          if (
            await t
              .$(svg("weeks"))
              .evaluate((el) => el === document.activeElement)
          )
            break
          await t.page.keyboard.press("Tab")
        }
        t.eq(
          await t.css(svg("weeks"), "outline-style"),
          "solid",
          "그림 전체 고리"
        )
        t.eq(await t.$("@weeks-active").textContent(), "11", "마지막 칸")
        await t.page.keyboard.press("ArrowLeft")
        t.eq(await t.$("@weeks-active").textContent(), "10", "←")
        await t.page.keyboard.press("ArrowUp")
        t.eq(await t.$("@weeks-active").textContent(), "9", "↑")
        await t.page.keyboard.press("Home")
        t.eq(await t.$("@weeks-active").textContent(), "0", "Home")
        await t.page.keyboard.press("ArrowLeft")
        t.eq(await t.$("@weeks-active").textContent(), "0", "처음에서 멈춤")
        await t.page.keyboard.press("End")
        await t.page.keyboard.press("ArrowRight")
        await t.page.keyboard.press("ArrowDown")
        t.eq(await t.$("@weeks-active").textContent(), "11", "끝에서 멈춤")
        await t.page.keyboard.press("Escape")
        t.eq(await t.$("@weeks-active").textContent(), "null", "Esc 해제")
        t.ok(
          await t
            .$(svg("weeks"))
            .evaluate((el) => el === document.activeElement),
          "포커스 남음"
        )
      },
    "UC-97-04 img + 제목 · 설명은 요약 · 칸이 바뀌면 「이름 값」 polite":
      async (t) => {
        await t.open()
        await ready(t, "weeks")
        const [name, desc] = await t
          .$(svg("weeks"))
          .evaluate((el) => [
            document.getElementById(el.getAttribute("aria-labelledby"))
              .textContent,
            document.getElementById(el.getAttribute("aria-describedby"))
              .textContent,
          ])
        t.eq(name, "주간 매출(12주)", "이름")
        t.ok(
          desc.startsWith("가장 많은 주는 09.21 - 09.27로 1,500,000원"),
          "설명 = 요약(짧은 형식 기간 — 결정 162 G19-4)"
        )
        t.eq(
          await t
            .$(q("weeks", '[data-slot="chart-live"]'))
            .getAttribute("aria-live"),
          "polite",
          "polite"
        )
        await t.$(svg("weeks")).focus()
        await t.page.keyboard.press("Home")
        t.eq(await live(t, "weeks"), "08.31 - 09.06 820,000원", "읽는 글")
        t.eq(
          await t.$(q("weeks", "figcaption h3")).textContent(),
          "주간 매출(12주)",
          "제목 단계 3"
        )
      },
    "누락 기능 G19 날짜 축 글은 짧은 형식 「08.31」(숫자 형식에서 연도만 뺀 것 · 솎은 뒤 남은 글 모두 · 마지막 칸 11.16)":
      async (t) => {
        await t.open()
        await ready(t, "weeks")
        const labels = await t.page
          .locator(q("weeks", "text[data-label]"))
          .allTextContents()
        t.ok(labels.length > 1, `축 글 ${labels.length}`)
        t.eq(
          labels.filter((l) => !/^\d{2}\.\d{2}$/.test(l)),
          [],
          "짧은 형식이 아닌 축 글"
        )
        t.eq(labels.at(-1), "11.16", "끝 라벨")
      },
    "UC-97-05 · 06 범례 — 목록 + 이름 · 글 + 값 + 비율 · 색 점 장식 · 올리면 같은 칸":
      async (t) => {
        await t.open()
        await ready(t, "status")
        const lg = t.$(q("status", '[data-slot="chart-legend"]'))
        t.eq(await lg.getAttribute("aria-label"), "상태별 주문 수", "이름")
        t.eq(
          await t.page
            .locator(q("status", '[data-slot="chart-legend"] li'))
            .first()
            .textContent(),
          "승인 대기56%",
          "글 · 값 · 비율"
        )
        t.eq(
          await t
            .$(q("status", ".kui-chart-legend .kui-chart-swatch"))
            .getAttribute("aria-hidden"),
          "true",
          "점 장식"
        )
        await t.page
          .locator(q("status", '[data-slot="chart-legend"] li'))
          .nth(3)
          .hover()
        const op = await opacities(t, "status")
        t.eq(op, ["0.4", "0.4", "0.4", "1", "0.4"], "같은 칸 선택")
        t.eq(
          await t.page
            .locator(q("status", '[data-slot="chart-legend"] li'))
            .nth(3)
            .getAttribute("data-on"),
          "true",
          "범례 줄 표시"
        )
        const fills = (await bars(t, "status")).map((b) => b[1])
        t.eq(
          fills,
          [
            await t.token("@status", "warning-soft-foreground"),
            await t.token("@status", "accent"),
            await t.token("@status", "accent"),
            await t.token("@status", "success-soft-foreground"),
            await t.token("@status", "danger"),
          ],
          "뜻 있는 막대만 주의 · 성공 · 위험"
        )
      },
    "UC-97-07 모두 0 · 한 칸 · 100칸 라벨 솎음(겹침 0 · 끝 라벨)": async (
      t
    ) => {
      await t.open()
      await ready(t, "zero")
      t.eq(
        await t.page.locator(q("zero", ".kui-chart-bar")).count(),
        0,
        "0이면 막대 없음"
      )
      t.ok(
        (await t.page.locator(q("zero", "[data-tick] line")).count()) > 1,
        "그리드"
      )
      const one = await barWidths(t, "one")
      t.eq(one.length, 1, "한 칸")
      t.near(one[0], 28, 0.01, "한 칸도 28")
      await ready(t, "hundred")
      const labels = await t.page
        .locator(q("hundred", "text[data-label]"))
        .evaluateAll((els) =>
          els.map((el) => {
            const b = el.getBoundingClientRect()
            return [Number(el.dataset.label), b.left, b.right]
          })
        )
      t.ok(labels.length < 100, `솎음 ${labels.length}`)
      t.eq(labels.at(-1)[0], 99, "끝 라벨")
      for (let i = 1; i < labels.length; i++)
        t.ok(
          labels[i][1] >= labels[i - 1][2],
          `겹침 ${labels[i - 1][0]} · ${labels[i][0]}`
        )
    },
    "UC-97-08 · 05 40-33 빈 데이터 — 제목 · 요약은 남고 그림 영역에 앱의 빈 화면":
      async (t) => {
        await t.open()
        t.eq(await t.page.locator(q("empty", "svg")).count(), 0, "그림 없음")
        t.eq(
          await t.$(q("empty", "figcaption h3")).textContent(),
          "주간 매출",
          "제목"
        )
        t.eq(
          await t.$(q("empty", ".kui-chart-summary")).textContent(),
          "선택한 기간에 결제가 없습니다.",
          "요약"
        )
        t.eq(
          await t.$(q("empty", '[data-slot="empty-state"]')).textContent(),
          "선택한 기간에 데이터가 없습니다.",
          "빈 화면"
        )
      },
    "UC-97-09 「150만」 · 12자리 눈금이 잘리지 않음": async (t) => {
      await t.open()
      await ready(t, "big")
      const box = await t.rect(svg("big"))
      const ticks = await t.page
        .locator(q("big", "[data-tick] text"))
        .evaluateAll((els) =>
          els.map((el) => {
            const b = el.getBoundingClientRect()
            return [el.textContent, b.left]
          })
        )
      t.ok(
        ticks.some((x) => /만$/.test(x[0])),
        "만 단위"
      )
      for (const [text, left] of ticks)
        t.ok(left >= box.x - 0.5, `${text} 잘림 ${left} < ${box.x}`)
    },
    "UC-97-10 isInteger — 정수 눈금만": async (t) => {
      await t.open()
      await ready(t, "int")
      const ticks = await t.page
        .locator(q("int", "[data-tick]"))
        .evaluateAll((els) => els.map((el) => Number(el.dataset.tick)))
      t.ok(ticks.every(Number.isInteger), `눈금 ${ticks}`)
      t.eq(ticks.slice(0, 4), [0, 1, 2, 3], "0 · 1 · 2 · 3")
    },
    "UC-97-11 요약이 그림의 설명으로 이어짐(없으면 타입이 막음 — tests/types/chart.tsx)":
      async (t) => {
        await t.open()
        for (const id of [
          "weeks",
          "status",
          "zero",
          "one",
          "int",
          "big",
          "hundred",
        ]) {
          await ready(t, id)
          const d = await t
            .$(svg(id))
            .evaluate(
              (el) =>
                document.getElementById(el.getAttribute("aria-describedby"))
                  ?.textContent ?? ""
            )
          t.ok(d.length > 0, `${id} 요약`)
        }
      },
    "UC-97-12 처음 30%가 보일 때 한 번 420ms · 너비를 줄였다 늘려도 다시 움직이지 않음":
      async (t) => {
        await t.page.addInitScript(() => {
          window.__grow = []
          const orig = Element.prototype.animate
          Element.prototype.animate = function (k, o) {
            if (this.classList?.contains("kui-chart-grow"))
              window.__grow.push([
                this.closest("[data-testid]")?.dataset.testid,
                o?.duration,
                o?.easing,
              ])
            return orig.call(this, k, o)
          }
        })
        await t.open()
        await ready(t, "weeks")
        await t.page.waitForFunction(() =>
          window.__grow.some((g) => g[0] === "weeks")
        )
        t.eq(
          (
            await t.page.evaluate(() =>
              window.__grow.filter((g) => g[0] === "weeks")
            )
          ).map(([id, ms, e]) => [id, ms, easeOf(e)]),
          // 420ms · cubic-bezier(.2, .8, .2, 1) — 토큰 --kui-motion-slow-02 · --kui-ease-enter(W2 D2 51)
          [["weeks", motionMs("slow-02"), easeNums("enter")]],
          "한 번"
        )
        t.eq(
          await t.page.evaluate(() =>
            window.__grow.some((g) => g[0] === "hundred")
          ),
          false,
          "안 보이는 차트는 아직"
        )
        await t.page.setViewportSize({ width: 360, height: 900 })
        await t.page.waitForTimeout(300)
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.page.waitForTimeout(300)
        t.eq(
          await t.page.evaluate(
            () => window.__grow.filter((g) => g[0] === "weeks").length
          ),
          1,
          "다시 움직이지 않음"
        )
      },
    "UC-97-12 동작 줄이기 — 자라는 모션 없음": Object.assign(
      async (t) => {
        await t.page.addInitScript(() => {
          window.__grow = 0
          const orig = Element.prototype.animate
          Element.prototype.animate = function (k, o) {
            if (this.classList?.contains("kui-chart-grow")) window.__grow++
            return orig.call(this, k, o)
          }
        })
        await t.open()
        await ready(t, "weeks")
        await t.page.waitForTimeout(500)
        t.eq(await t.page.evaluate(() => window.__grow), 0, "모션 없음")
        t.ok(
          parseFloat(
            await t.css(q("weeks", ".kui-chart-bar"), "transition-duration")
          ) < 0.02,
          "흐림 전환 없음"
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "UC-97-13 폰 360 · 320 — 너비에 맞춰 다시 그림 · 넘침 0": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 900 })
        await t.open()
        await ready(t, "weeks")
        const s = await t.rect(svg("weeks"))
        const p = await t.rect(q("weeks", '[data-slot="bars"]'))
        t.eq(s.w, p.w, `${w} 너비`)
        t.eq(await t.overflow(), 0, `${w} 넘침`)
      }
      // 다시 열지 않고 줄였다 늘림 — 부모를 따라 다시 그림
      await t.page.setViewportSize({ width: 1280, height: 900 })
      await t.open()
      await ready(t, "weeks")
      await t.page.setViewportSize({ width: 360, height: 900 })
      await t.page.waitForFunction(() => {
        const s = document.querySelector(
          '[data-testid="weeks"] svg[role="img"]'
        )
        return s && s.getBoundingClientRect().width <= 360
      })
      t.eq(await t.overflow(), 0, "줄인 뒤 넘침")
    },
    "UC-97-14 다크 — 막대와 패널 대비 4.5 이상 · 고른 상태 axe": async (t) => {
      for (const mode of ["light", "dark"]) {
        for (const theme of ["web", "admin"]) {
          // 페이지 전체를 그 모드로(Scope의 다크 스코프는 바탕을 칠하지 않아 투명한 차트에는 맞지 않는다)
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme })
          await ready(t, "status")
          const ratio = await t
            .$(q("status", ".kui-chart-bar[data-index='1']"))
            .evaluate((el) => {
              const rgb = (c) =>
                c
                  .match(/[\d.]+/g)
                  .slice(0, 3)
                  .map(Number)
              const lum = ([r, g, b]) => {
                const f = (v) => {
                  v /= 255
                  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
                }
                return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
              }
              const i = document.createElement("i")
              i.style.color = "var(--surface)"
              el.closest("figure").append(i)
              const bg = getComputedStyle(i).color
              i.remove()
              const [a, b] = [lum(rgb(getComputedStyle(el).fill)), lum(rgb(bg))]
              return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
            })
          t.ok(ratio >= 4.5, `${theme}-${mode} 대비 ${ratio.toFixed(2)}`)
        }
        await hoverBar(t, "status", 2)
        await t.$(q("status", '[data-slot="chart-tip"]')).waitFor()
        // 툴팁이 다 들어온 뒤 검사한다(들어오는 중의 섞인 색 — check:test-waits ㉖)
        await t.still(q("status", '[data-slot="chart-tip"]'))
        t.eq(
          await axe(t.page, '[data-testid="status"]'),
          "",
          `${mode} 고른 상태 axe`
        )
      }
    },
    "UC-97-14 강제 색상 — 막대 · 그리드가 보임": Object.assign(
      async (t) => {
        await t.open()
        await ready(t, "weeks")
        const [bar, grid] = await t.page.evaluate(() => [
          getComputedStyle(
            document.querySelector('[data-testid="weeks"] .kui-chart-bar')
          ).fill,
          getComputedStyle(
            document.querySelector('[data-testid="weeks"] .kui-chart-grid')
          ).stroke,
        ])
        const bg = await t.page.evaluate(
          () => getComputedStyle(document.body).backgroundColor
        )
        t.ok(bar !== bg && bar !== "none", `막대 ${bar} · 바탕 ${bg}`)
        t.ok(grid !== bg && grid !== "none", `그리드 ${grid}`)
      },
      { context: { forcedColors: "active" } }
    ),
    "UC-97-14 자바스크립트 꺼짐 — 제목과 요약은 읽힘": Object.assign(
      async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/chart-bars`, { waitUntil: "load" })
        t.eq(
          await t.$(q("weeks", "figcaption h3")).textContent(),
          "주간 매출(12주)",
          "제목"
        )
        t.ok(
          (await t.$(q("weeks", ".kui-chart-summary")).textContent()).length >
            0,
          "요약"
        )
      },
      { context: { javaScriptEnabled: false } }
    ),
    "좁은 너비 긴 글 — 범례 넘침 0": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 900 })
        await t.open()
        const box = await t.rect("@narrow")
        const lg = await t.rect(
          q("narrow", '[data-slot="chart-legend"]:last-of-type')
        )
        t.ok(lg.right <= box.right + 0.5, `${w} 범례 칸 안`)
        t.eq(await t.overflow(), 0, `${w} 넘침`)
      }
    },
    "막대 높이 — height 300이면 그림 영역 · svg 300 · 기본 224 · 축 글이 영역 안":
      async (t) => {
        await t.open()
        for (const [id, h] of [
          ["weeks", 224],
          ["bars-h300", 300],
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
  },
}
