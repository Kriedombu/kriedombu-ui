// 51 Disclosure · DisclosureGroup · LatestFold — 명세 40의 테스트 케이스와 유즈케이스
import {
  WAIT_MS,
  ease,
  foldMotion,
  foldSettled,
  motionMs,
  motionS,
} from "../lib.mjs"

const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
const reduced = (f) =>
  Object.assign(f, { context: { reducedMotion: "reduce" } })
const DENS = [
  ["compact", 0],
  ["regular", 1],
  ["roomy", 2],
]
const tab = (t) =>
  t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
const trig = (t, group, name) =>
  t.page
    .locator(`[data-testid="${group}"]`)
    .getByRole("button", { name, exact: true })
const DIV = '[data-testid="divided"]'
const divItem = (n) => `${DIV} .kui-faq-item:nth-child(${n}) details`
/**
 * HeroUI 펼침(line · Disclosure · LatestFold) — 이름이 name인 버튼을 누르고, 펼친 안(aria-controls)에 전환이 생기는 그때(transitionrun)
 * 모션을 at(ms)에 멈춰 높이 · 투명도를 측정한다(늦은 기계에서도 같은 위치 · W2 D2 51). 꺾쇠의 시간 · 곡선도 함께.
 * 하이드레이션 후(t.open)에 누른다 — react-aria useDisclosure는 useIsSSR가 false가 되기 전에 열면 모션 없이 바로 펼친다(처음 그림과 같은 길)
 */
const panelAt = async (t, group, name, at = 75) => {
  await t.page.evaluate(
    ([g, n, ms]) => {
      const btn = [
        ...document.querySelectorAll(`[data-testid="${g}"] button`),
      ].find(
        (b) => b.getAttribute("aria-label") === n || b.textContent.includes(n)
      )
      const p = document.getElementById(btn.getAttribute("aria-controls"))
      window.__fold = null
      p.addEventListener("transitionrun", (e) => {
        if (window.__fold || e.target !== p) return
        const anims = p.getAnimations()
        for (const a of anims) {
          a.pause()
          a.currentTime = ms
        }
        const chev = getComputedStyle(btn.querySelector(".kui-fold-chevron"))
        window.__fold = {
          props: anims.map((a) => a.transitionProperty).sort(),
          dur: anims.map((a) => a.effect.getTiming().duration),
          mid: {
            h: p.getBoundingClientRect().height,
            op: Number(getComputedStyle(p).opacity),
          },
          full: p.scrollHeight,
          chevron: [chev.transitionDuration, chev.transitionTimingFunction],
        }
        for (const a of anims) a.play()
      })
      btn.click()
    },
    [group, name, at]
  )
  // 하이드레이션 후(t.open — hydratedPage)에 누르면 전환은 늘 시작된다. 오지 않으면 30초를 기다리지 않고 그 자리의 상태를 적어 실패
  const ok = await t.page
    .waitForFunction(() => window.__fold, null, { timeout: WAIT_MS })
    .then(() => true)
    .catch(() => false)
  if (!ok)
    throw new Error(
      `${group} 전환이 시작되지 않음 — ${await t.page.evaluate(
        ([g, n]) => {
          const btn = [
            ...document.querySelectorAll(`[data-testid="${g}"] button`),
          ].find(
            (b) =>
              b.getAttribute("aria-label") === n || b.textContent.includes(n)
          )
          const p = document.getElementById(btn.getAttribute("aria-controls"))
          return JSON.stringify({
            expanded: btn.getAttribute("aria-expanded"),
            hidden: p.getAttribute("hidden"),
            h: p.getBoundingClientRect().height,
            hydrated:
              document.documentElement.hasAttribute("data-kui-hydrated"),
          })
        },
        [group, name]
      )}`
    )
  return t.page.evaluate(() => window.__fold)
}
const shown = (t, sel) =>
  t.page
    .locator(sel)
    .first()
    .evaluate(
      (e) => e.checkVisibility() && e.getBoundingClientRect().height > 0
    )

export default [
  {
    slug: "disclosure",
    tests: {
      "UC-51-01 line — 누르면 펼침 · 꺾쇠 반 바퀴 0.15초 · 다시 누르면 접힘 · 헤더 최소 높이":
        async (t) => {
          for (const [d, i] of DENS) {
            await t.open({ density: d })
            const b = trig(t, "line", "상품 정보")
            t.ok(
              (await b.boundingBox()).height >= [32, 40, 48][i] - 0.5,
              `${d} 높이`
            )
          }
          const b = trig(t, "line", "상품 정보")
          const chev = b.locator(".kui-fold-chevron")
          t.eq(
            await chev.evaluate((e) => getComputedStyle(e).transitionDuration),
            "0.15s, 0.15s",
            "0.15초(rotate · transform)"
          )
          await b.click()
          await t.page.waitForFunction(() =>
            document
              .querySelector('[data-testid="in-panel-link"]')
              ?.checkVisibility()
          )
          t.eq(await b.getAttribute("aria-expanded"), "true", "펼침")
          await t.wait(300)
          t.ok(
            /matrix\(-1, .*-1|-180deg|180deg/.test(
              await chev.evaluate(
                (e) =>
                  `${getComputedStyle(e).transform} ${getComputedStyle(e).rotate}`
              )
            ),
            "반 바퀴"
          )
          await b.click()
          t.eq(await b.getAttribute("aria-expanded"), "false", "접힘")
        },
      "UC-51-02 · 03 Tab 헤더마다 · Enter 펼침 · Space 접음 · 접힌 내용엔 포커스가 가지 않음":
        async (t) => {
          await t.open()
          const spec = trig(t, "line", "상품 정보")
          await spec.focus()
          await tab(t)
          t.eq(
            await t.page.evaluate(() => document.activeElement.textContent),
            "배송배송 안내",
            "접힌 내용 건너 다음 헤더"
          )
          await spec.focus()
          await t.page.keyboard.press("Enter")
          t.eq(await spec.getAttribute("aria-expanded"), "true", "Enter")
          await tab(t)
          t.eq(await t.focused(), "in-panel-link", "펼치면 안의 링크")
          await spec.focus()
          await t.page.keyboard.press("Space")
          t.eq(await spec.getAttribute("aria-expanded"), "false", "Space")
        },
      "UC-51-04 제목 안의 버튼 · aria-expanded · aria-controls": async (t) => {
        await t.open()
        const b = trig(t, "line", "상품 정보")
        t.eq(await b.evaluate((e) => e.parentElement.tagName), "H3", "제목 안")
        const id = await b.getAttribute("aria-controls")
        t.ok(
          id && (await t.page.locator(`[id="${id}"]`).count()) === 1,
          "본문을 가리킴"
        )
        t.eq(await b.getAttribute("aria-expanded"), "false", "처음 접힘")
      },
      "UC-51-05 · 06 · D-09 공지 — 「공지 펼치기 / 공지 접기」 · 최신은 링크 · 버튼 너비 같음 · 목록에서 최신을 뺌 · 0개면 최신만":
        async (t) => {
          await t.open()
          const box = t.$("@notice-560")
          t.eq(
            await box
              .getByRole("link", { name: "12월 배송 일정 안내" })
              .count(),
            1,
            "최신은 링크"
          )
          const b = box.getByRole("button", { name: "공지 펼치기" })
          const w0 = (await b.boundingBox()).width
          await b.click()
          const c = box.getByRole("button", { name: "공지 접기" })
          await c.waitFor()
          t.eq((await c.boundingBox()).width, w0, "너비 같음")
          t.eq(
            await box.locator(".kui-latest-list li").count(),
            3,
            "최신을 뺀 셋"
          )
          t.eq(
            await box.getByRole("link", { name: "공지 모두 보기" }).count(),
            1,
            "모두 보기"
          )
          t.eq(
            await t.$("@notice-one").getByRole("button").count(),
            0,
            "0개면 펼치기 없음"
          )
        },
      "UC-51-07 부모 560은 날짜가 옆 · 559 · 화면 375는 아래 · 넘침 0": async (
        t
      ) => {
        await t.open()
        for (const s of ["@notice-560", "@notice-559"])
          await t.$(s).getByRole("button", { name: "공지 펼치기" }).click()
        const dir = (s) =>
          t
            .$(s)
            .locator(".kui-latest-row")
            .first()
            .evaluate((e) => getComputedStyle(e).flexDirection)
        t.eq(await dir("@notice-560"), "row", "560 옆")
        t.eq(await dir("@notice-559"), "column", "559 아래")
        await t.page.setViewportSize({ width: 375, height: 800 })
        await t.wait(200)
        t.eq(await dir("@notice-560"), "column", "375 아래")
        t.eq(await t.overflow(), 0, "넘침")
      },
      "UC-51-08 card — 자바스크립트 없이 눌러서 열림 · 여럿 함께": noJs(
        async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(`${t.base}/parts/disclosure`)
          const s = t.page.locator('[data-testid="faq"] summary')
          await s.nth(0).click()
          await s.nth(1).click()
          t.eq(
            await t.page.locator('[data-testid="faq"] details[open]').count(),
            2,
            "둘 다 열림"
          )
        }
      ),
      "card — 헤더 48 · 카드 사이 8 · 답 위 선 · 올림 row-hover · 포커스 안쪽 · 제어됨 · 비활성":
        async (t) => {
          await t.open()
          const s = t.page.locator('[data-testid="faq"] summary')
          t.ok((await s.first().boundingBox()).height >= 48, "48")
          t.eq(
            await t.$("@faq").evaluate((e) => getComputedStyle(e).rowGap),
            "8px",
            "사이 8"
          )
          await s.first().hover()
          await t.wait(100)
          t.eq(
            await s
              .first()
              .evaluate((e) => getComputedStyle(e).backgroundColor),
            await t.token("@faq", "row-hover"),
            "올림"
          )
          await s.first().click()
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="card-keys"]')
                .textContent === "q0"
          )
          t.eq(
            await t
              .$("@faq")
              .locator(".kui-faq-body")
              .first()
              .evaluate((e) => [
                getComputedStyle(e).borderTopWidth,
                getComputedStyle(e).borderTopColor,
              ]),
            ["1px", await t.token("@faq", "separator")],
            "답 위 선"
          )
          await s.first().focus()
          await t.page.keyboard.press("Shift+Tab")
          await tab(t)
          t.eq(
            await s.first().evaluate((e) => getComputedStyle(e).outlineOffset),
            "-2px",
            "안쪽 고리"
          )
          await s.last().click()
          await t.wait(150)
          t.eq(
            await t.$("@faq").locator("details").last().getAttribute("open"),
            null,
            "비활성은 열리지 않음"
          )
          t.eq(
            await s.last().evaluate((e) => getComputedStyle(e).opacity),
            "0.5",
            "0.5"
          )
        },
      "W2 판정 2-2 divided — 테두리 · 바탕 없음 · 묶음 사이에만 선 · 헤더 600 · 헤더 48 · 좌우 0 · 펼친 안 아래 16 · 포커스 바깥 2":
        async (t) => {
          await t.open()
          const sep = await t.token(DIV, "separator")
          const look = await t.$(DIV).evaluate((g) =>
            [...g.querySelectorAll("details")].map((d) => {
              const c = getComputedStyle(d)
              return [
                c.borderTopWidth,
                c.borderTopColor,
                c.borderRightWidth,
                c.borderBottomWidth,
                c.borderLeftWidth,
                c.backgroundColor,
                c.borderTopLeftRadius,
              ]
            })
          )
          const none = ["0px", "0px", "0px", "rgba(0, 0, 0, 0)", "0px"]
          t.eq(
            look.map(([w, c, ...r]) => [w, w === "0px" ? null : c, ...r]),
            [
              ["0px", null, ...none],
              ["1px", sep, ...none],
              ["1px", sep, ...none],
            ],
            "첫 묶음 위 선 없음 · 사이만 1px separator · 테두리 · 바탕 · radius 없음"
          )
          t.eq(
            await t.$(DIV).evaluate((g) => getComputedStyle(g).rowGap),
            "0px",
            "묶음 사이 틈 0"
          )
          const s = t.page.locator(`${DIV} summary`).first()
          t.eq(
            await s.evaluate((e) => [
              getComputedStyle(e.querySelector(".kui-faq-title")).fontWeight,
              getComputedStyle(e).paddingLeft,
              getComputedStyle(e).paddingRight,
            ]),
            ["600", "0px", "0px"],
            "헤더 600 · 좌우 0"
          )
          t.ok((await s.boundingBox()).height >= 48, "헤더 48")
          t.eq(
            await t
              .$(DIV)
              .locator(".kui-faq-body")
              .first()
              .evaluate((e) => [
                getComputedStyle(e).paddingTop,
                getComputedStyle(e).paddingBottom,
                getComputedStyle(e).borderTopWidth,
              ]),
            ["0px", "16px", "0px"],
            "펼친 안 위 0 · 아래 16 · 위 선 없음"
          )
          await s.focus()
          await t.page.keyboard.press("Shift+Tab")
          await tab(t)
          t.eq(
            await s.evaluate((e) => getComputedStyle(e).outlineOffset),
            "2px",
            "포커스 바깥 2"
          )
        },
      "W2 판정 2-2 divided — 펼칠 때 · 접을 때 높이 · 투명도 · 꺾쇠가 150ms에 함께 모션(75ms 지점이 처음과 끝 사이)":
        async (t) => {
          await t.open()
          const sel = divItem(2)
          const o = await foldMotion(t.page, sel)
          t.eq([o.open, o.closing], [true, false], "누르면 바로 open")
          t.eq(
            o.props,
            ["height", "opacity", "transform"],
            "높이 · 투명도 · 꺾쇠가 함께"
          )
          t.eq([o.now.h, o.now.op, o.now.deg], [0, 0, 0], "처음 높이 0 · 투명")
          t.ok(
            o.mid.h > 0 && o.mid.h < o.body,
            `75ms 높이 ${o.mid.h} — 0과 ${o.body} 사이`
          )
          t.ok(o.mid.op > 0 && o.mid.op < 1, `75ms 투명도 ${o.mid.op}`)
          t.ok(o.mid.deg > 0 && o.mid.deg < 180, `75ms 꺾쇠 ${o.mid.deg}도`)
          const end = await foldSettled(t.page, sel)
          t.eq(
            [end.open, end.h, end.style],
            [true, end.body, null],
            "끝 — 내용 높이 · 남은 style 없음"
          )
          const c = await foldMotion(t.page, sel)
          t.eq([c.open, c.closing], [true, true], "접는 중에는 open 그대로")
          t.ok(
            c.mid.h > 0 && c.mid.h < c.now.h,
            `접는 75ms 높이 ${c.mid.h} — ${c.now.h}와 0 사이`
          )
          t.ok(
            c.mid.deg > 0 && c.mid.deg < 180,
            `접는 75ms 꺾쇠 ${c.mid.deg}도`
          )
          t.eq((await foldSettled(t.page, sel)).open, false, "끝 — 접힘")
          t.eq(
            await t.page
              .locator(`${sel} > summary`)
              .evaluate((e) => [
                getComputedStyle(e.nextElementSibling).transitionDuration,
                getComputedStyle(e.querySelector(".kui-fold-chevron"))
                  .transitionDuration,
              ]),
            ["0.15s, 0.15s", "0.15s, 0.15s"],
            "펼친 안 · 꺾쇠 150ms"
          )
        },
      "W2 판정 2-2 divided — 동작 줄이기면 바로 펼치고 접음": reduced(
        async (t) => {
          await t.open()
          const sel = divItem(2)
          const o = await foldMotion(t.page, sel)
          t.eq(o.open, true, "펼침")
          t.eq(o.now.h, o.body, "누른 그때 다 펼침")
          t.eq(o.now.op, 1, "투명도 1")
          const c = await foldMotion(t.page, sel)
          t.eq([c.open, c.closing], [false, false], "누른 그때 접힘")
        }
      ),
      "W2 D2 51 card — 펼칠 때 · 접을 때 높이 · 투명도 · 꺾쇠가 150ms에 함께 모션(75ms 지점이 처음과 끝 사이)":
        async (t) => {
          await t.open()
          const sel = '[data-testid="faq-s"] .kui-faq-item:nth-child(2) details'
          const o = await foldMotion(t.page, sel)
          t.eq(o.open, true, "누르면 바로 open")
          t.eq(
            o.props,
            ["height", "opacity", "transform"],
            "높이 · 투명도 · 꺾쇠가 함께"
          )
          t.eq([o.now.h, o.now.op], [0, 0], "처음 높이 0 · 투명")
          t.ok(
            o.mid.h > 0 && o.mid.h < o.body,
            `75ms 높이 ${o.mid.h} — 0과 ${o.body} 사이`
          )
          t.ok(o.mid.op > 0 && o.mid.op < 1, `75ms 투명도 ${o.mid.op}`)
          t.ok(o.mid.deg > 0 && o.mid.deg < 180, `75ms 꺾쇠 ${o.mid.deg}도`)
          const end = await foldSettled(t.page, sel)
          t.eq([end.open, end.h], [true, end.body], "끝 — 내용 높이")
          const c = await foldMotion(t.page, sel)
          t.eq([c.open, c.closing], [true, true], "접는 중에는 open 그대로")
          t.ok(
            c.mid.h > 0 && c.mid.h < c.now.h,
            `접는 75ms 높이 ${c.mid.h} — ${c.now.h}와 0 사이`
          )
          t.eq((await foldSettled(t.page, sel)).open, false, "끝 — 접힘")
          t.eq(
            await t.page
              .locator(`${sel} > summary`)
              .evaluate((e) => [
                getComputedStyle(e.nextElementSibling).transitionDuration,
                getComputedStyle(e.nextElementSibling).transitionTimingFunction,
              ]),
            [
              `${motionS("moderate-01")}, ${motionS("moderate-01")}`,
              `${ease("out-quad")}, ${ease("out")}`,
            ],
            "펼친 안 150ms · 높이 --ease-out-quad · 투명도 --ease-out"
          )
        },
      "W2 D2 51 line · Disclosure · 공지 — 펼친 안의 높이 · 투명도가 150ms(75ms 지점이 처음과 끝 사이) · 꺾쇠 150ms --ease-out":
        async (t) => {
          await t.open()
          for (const [group, name] of [
            ["line", "배송 안내"],
            ["one", "배송지"],
            ["notice-560", "공지 펼치기"],
          ]) {
            const o = await panelAt(t, group, name)
            t.eq(o.props, ["height", "opacity"], `${group} 높이 · 투명도`)
            t.eq(
              o.dur,
              [motionMs("moderate-01"), motionMs("moderate-01")],
              `${group} 150ms`
            )
            t.ok(
              o.mid.h > 0 && o.mid.h < o.full,
              `${group} 75ms 높이 ${o.mid.h} — 0과 ${o.full} 사이`
            )
            t.ok(
              o.mid.op > 0 && o.mid.op < 1,
              `${group} 75ms 투명도 ${o.mid.op}`
            )
            t.eq(
              o.chevron,
              [
                `${motionS("moderate-01")}, ${motionS("moderate-01")}`,
                `${ease("out")}, ${ease("out")}`,
              ],
              `${group} 꺾쇠`
            )
          }
        },
      "W2 D2 51 붙은 뒤 표시(html data-kui-hydrated) — 찍힌 그때 펼친 안이 모두 모션 준비를 마침(react-aria useIsSSR 뒤 hidden=until-found)":
        async (t) => {
          // 표시가 하이드레이션 그림(useIsSSR 아직 true)에 찍히면 t.open 뒤 누른 펼침이 모션 없이 열린다 — 표시의 위치를 지킨다
          await t.page.addInitScript(() => {
            new MutationObserver((_, o) => {
              if (!document.documentElement?.hasAttribute("data-kui-hydrated"))
                return
              o.disconnect()
              const ps = [...document.querySelectorAll(".kui-fold-panel")]
              window.__atMark = {
                panels: ps.length,
                ssr: ps.filter((p) => p.getAttribute("hidden") === "").length,
              }
            }).observe(document, {
              attributes: true,
              subtree: true,
              attributeFilter: ["data-kui-hydrated"],
            })
          })
          await t.open()
          const m = await t.page.evaluate(() => window.__atMark)
          t.ok(m && m.panels > 3, `펼친 안 ${m?.panels}`)
          t.eq(m.ssr, 0, "서버 그림의 hidden이 남은 펼친 안 0")
        },
      "W2 D2 51 동작 줄이기 — 모든 variant의 펼친 안 · 꺾쇠가 바로(card는 누른 그때 다 펼침)":
        reduced(async (t) => {
          await t.open()
          const d = await t.page.evaluate(() =>
            [
              ...document.querySelectorAll(
                ".kui-fold-panel, .kui-faq-panel, .kui-fold-chevron"
              ),
            ].map((e) =>
              Math.max(
                ...getComputedStyle(e)
                  .transitionDuration.split(",")
                  .map((v) => parseFloat(v) * (v.includes("ms") ? 0.001 : 1))
              )
            )
          )
          t.ok(d.length > 10 && d.every((s) => s < 0.02), `전환 0초(${d})`)
          const sel = '[data-testid="faq-s"] .kui-faq-item:nth-child(2) details'
          const o = await foldMotion(t.page, sel)
          t.eq([o.open, o.now.h], [true, o.body], "card 누른 그때 다 펼침")
        }),
      "W2 판정 2-2 divided — 자바스크립트 없이 눌러서 열림": noJs(async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/disclosure`)
        await t.page.locator(`${DIV} summary`).nth(1).click()
        t.eq(
          await t.page.locator(`${DIV} details[open]`).count(),
          2,
          "첫 칸과 누른 칸"
        )
        t.eq(await shown(t, '[data-testid="divided-ship"]'), true, "보임")
      }),
      "W2 판정 2-2 · 44 auto — 펼침 묶음 안의 DetailList는 패널 안(lined): 테두리 · 이름 셀 바탕 없음 · 행 사이 separator":
        async (t) => {
          await t.open()
          const sep = await t.token(DIV, "separator")
          const d = t.$("@divided-detail")
          t.eq(
            await d.evaluate((e) => {
              const n = e.querySelector(".kui-detail-name")
              return [
                getComputedStyle(e).borderTopWidth,
                getComputedStyle(n).backgroundColor,
                getComputedStyle(n).paddingLeft,
                getComputedStyle(n).borderBottomWidth,
                getComputedStyle(n).borderBottomColor,
              ]
            }),
            ["0px", "rgba(0, 0, 0, 0)", "0px", "1px", sep],
            "lined"
          )
        },
      "UC-51-09 하나만 펼침이면 둘째를 열 때 첫째가 접힘 · 여럿이면 둘 다":
        async (t) => {
          await t.open()
          await trig(t, "line", "상품 정보").click()
          await trig(t, "line", "배송 배송 안내").click()
          t.eq(
            await trig(t, "line", "상품 정보").getAttribute("aria-expanded"),
            "false",
            "첫째 접힘"
          )
          await trig(t, "multi", "첫째").click()
          await trig(t, "multi", "둘째").click()
          t.eq(
            await trig(t, "multi", "첫째").getAttribute("aria-expanded"),
            "true",
            "여럿"
          )
        },
      "UC-51-10 expandedKeys 고정 — 알림만 오고 보이는 것은 그대로 · 두 번이면 두 번":
        async (t) => {
          await t.open()
          const b = trig(t, "fixed", "고정 둘째")
          await b.click()
          t.eq(await t.$("@calls").textContent(), "1", "한 번")
          t.eq(await b.getAttribute("aria-expanded"), "false", "그대로")
          await b.click()
          await b.click()
          t.eq(await t.$("@calls").textContent(), "3", "누른 만큼")
        },
      "UC-51-11 · 05 40-7 collapseBelow — 768은 버튼 없이 펼침 · 767은 붙은 뒤 접힘 · 넘나들면 사람이 바꾼 상태":
        async (t) => {
          await t.open()
          await t.page.waitForFunction(() =>
            document
              .querySelector('[data-testid="cb-767"]')
              ?.closest(".kui-fold-box")
              ?.hasAttribute("data-attached")
          )
          t.eq(await shown(t, '[data-testid="cb-768-body"]'), true, "768 펼침")
          t.eq(
            await t.$("@cb-768").getByRole("button").count(),
            0,
            "768 버튼 없음"
          )
          t.eq(await shown(t, '[data-testid="cb-767-body"]'), false, "767 접힘")
          const b = t.$("@cb-767").getByRole("button")
          await b.click()
          t.eq(await shown(t, '[data-testid="cb-767-body"]'), true, "펼침")
          const box = t.$("@cb-767").locator("xpath=../..")
          await box.evaluate((e) => (e.style.width = "900px"))
          await t.wait(200)
          t.eq(
            await t.$("@cb-767").getByRole("button").count(),
            0,
            "넓히면 버튼 없음"
          )
          await box.evaluate((e) => (e.style.width = "767px"))
          await t.wait(200)
          t.eq(
            await t
              .$("@cb-767")
              .getByRole("button")
              .getAttribute("aria-expanded"),
            "true",
            "사람이 펼친 상태를 지킴"
          )
          t.eq(
            await shown(t, '[data-testid="cb-1024"] .kui-fold-body'),
            false,
            "1024 기준 — 1000은 접힘"
          )
        },
      "UC-51-11 서버는 펼쳐 그림(HTML에 내용이 있고 숨기지 않음)": async (
        t
      ) => {
        const html = await (
          await t.page.request.get(`${t.base}/parts/disclosure`)
        ).text()
        const i = html.indexOf('data-testid="cb-767-body"')
        t.ok(i > 0, "내용이 HTML에")
        const panel = html.lastIndexOf("kui-fold-panel", i)
        t.ok(!/\shidden(=|\s|>)/.test(html.slice(panel, i)), "숨김 없음")
      },
      "UC-51-12 자바스크립트가 꺼진 폰 — 펼친 채 모두 보임": Object.assign(
        noJs(async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(`${t.base}/parts/disclosure`)
          t.eq(await shown(t, '[data-testid="cb-767-body"]'), true, "767")
          t.eq(await shown(t, '[data-testid="cb-768-body"]'), true, "768")
        }),
        {
          context: {
            javaScriptEnabled: false,
            viewport: { width: 375, height: 800 },
          },
        }
      ),
      "UC-51-13 긴 제목 · 표 셀 안 · 리스트 안 — 360 · 320 넘침 0 · 꺾쇠는 남음":
        async (t) => {
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            t.eq(await t.overflow(), 0, `${w} 넘침`)
            const c = await t
              .$("@in-cell")
              .locator(".kui-fold-chevron")
              .boundingBox()
            t.ok(c && c.width === 16, `${w} 꺾쇠`)
          }
        },
      "UC-51-14 비활성 0.5 · 눌러도 안 열림 · 인쇄에서 펼침 버튼 숨김": async (
        t
      ) => {
        await t.open()
        const b = trig(t, "line", "반품 안내(준비 중)")
        t.eq(await b.evaluate((e) => getComputedStyle(e).opacity), "0.5", "0.5")
        await b.click({ force: true })
        t.eq(await b.getAttribute("aria-expanded"), "false", "안 열림")
        await t.page.emulateMedia({ media: "print" })
        t.eq(
          await t
            .$("@notice-560")
            .locator(".kui-latest-toggle")
            .evaluate((e) => getComputedStyle(e).display),
          "none",
          "공지 펼치기 숨김"
        )
        t.eq(
          await trig(t, "line", "상품 정보")
            .locator(".kui-fold-chevron")
            .evaluate((e) => getComputedStyle(e).display),
          "none",
          "꺾쇠 숨김"
        )
      },
      "UC-51-14 동작 줄이기 — 꺾쇠가 바로": reduced(async (t) => {
        await t.open()
        t.ok(
          parseFloat(
            await trig(t, "line", "상품 정보")
              .locator(".kui-fold-chevron")
              .evaluate((e) => getComputedStyle(e).transitionDuration)
          ) < 0.02,
          "0초"
        )
      }),
    },
  },
]
