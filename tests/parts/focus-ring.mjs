// 108 포커스 링 · 앵커 위치 — 명세 70의 테스트 케이스 · UC-108(앵커 여백은 명세대로 --kui-header-h + 12)
import { hydrated } from "../overlay-lib.mjs"

const start = async (t) => {
  await t.open()
  await hydrated(t, '[data-testid="toggle-thick"]')
}
/** 포커스가 선 것의 고리 — 그 컴포넌트 루트(data-slot) 안에서 outline이 그려진 요소 */
const ring = (t) =>
  t.page.evaluate(() => {
    const el = document.activeElement
    if (!el || el === document.body) return null
    const root = el.closest("[data-slot]") ?? el
    const all = [el, ...root.querySelectorAll("*"), root]
    for (let x = el; x && x !== root.parentElement; x = x.parentElement)
      all.unshift(x)
    // 바래는 영역(96)은 고리를 바깥 상자에 그린다(05 40-96)
    all.push(root.parentElement, root.parentElement?.parentElement)
    for (const x of all.filter(Boolean)) {
      const s = getComputedStyle(x)
      if (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2)
        return {
          width: s.outlineWidth,
          style: s.outlineStyle,
          color: s.outlineColor,
          offset: s.outlineOffset,
          shadow: s.boxShadow,
          slot: root.getAttribute("data-slot"),
        }
    }
    return { width: "0px", style: "none", slot: root.getAttribute("data-slot") }
  })
/** 포커스를 키보드로 그 위치까지 */
const tabTo = async (t, testid) => {
  for (let i = 0; i < 60; i++) {
    await t.page.keyboard.press("Tab")
    const inside = await t.page.evaluate(
      (id) =>
        Boolean(
          document.activeElement?.closest(`[data-testid="${id}"]`) ||
          document.activeElement?.getAttribute("data-testid") === id
        ),
      testid
    )
    if (inside) return
  }
  throw new Error(`${testid}에 포커스가 닿지 않음`)
}
const pad = (t, side) =>
  t.page.evaluate(
    (s) => getComputedStyle(document.documentElement)[`scrollPadding${s}`],
    side
  )

export default {
  slug: "focus-ring",
  tests: {
    "UC-108-01 Tab — 모두 바깥 2px --focus · 띄움: 버튼 · 고르는 컴포넌트 2 · 입력 -1 · 스크롤 칸 -2":
      async (t) => {
        await start(t)
        const focusColor = await t.token("@button", "focus")
        const want = {
          button: "2px",
          check: "2px",
          segment: "2px",
          field: "-1px",
          // 명세 108은 -2(안쪽) — 05 40-96이 고리를 바깥 상자로 옮겨 2로 그림(05 줄로 올림)
          scroll: "2px",
        }
        const got = {}
        for (const id of ["button", "check", "segment"]) {
          await t.page.evaluate(() => document.activeElement?.blur())
          await t.$('[data-testid="header-search"] input').focus()
          await tabTo(t, id)
          const r = await ring(t)
          t.eq([r.width, r.style, r.color], ["2px", "solid", focusColor], id)
          got[id] = r.offset
        }
        for (const id of ["field", "scroll"]) {
          await t.$("@toggle-thick").focus()
          await tabTo(t, id)
          const r = await ring(t)
          t.eq([r.width, r.style, r.color], ["2px", "solid", focusColor], id)
          got[id] = r.offset
        }
        t.eq(got, want, "띄움")
      },
    "UC-108-02 · 03 마우스로 누르면 고리 없음 · HeroUI 고리와 두 겹이 아님":
      async (t) => {
        await start(t)
        await t.$("@button").click()
        t.eq(await t.css("@button", "outline-style"), "none", "마우스는 고리 0")
        await t.page.keyboard.press("Shift+Tab")
        await t.page.keyboard.press("Tab")
        const r = await ring(t)
        t.eq(r.width, "2px", "키보드는 고리")
        t.eq(r.shadow, "none", "box-shadow 고리 0")
        await t.$("@toggle-thick").focus()
        await tabTo(t, "field")
        t.eq((await ring(t)).shadow, "none", "입력 칸 box-shadow 0")
      },
    "UC-108-04 붙은 헤더 두 높이에서 Tab · Shift+Tab — 헤더 · 아래 막대에 가린 포커스 0":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 600 })
        await start(t)
        for (const thick of [false, true]) {
          if (thick) {
            await t.scrolledTo(0)
            await t.$("@toggle-thick").click()
            await t.page.waitForFunction(
              () =>
                parseFloat(
                  getComputedStyle(document.documentElement).getPropertyValue(
                    "--kui-header-h"
                  )
                ) > 80
            )
          }
          const hidden = []
          const check = async (key) => {
            await t.page.keyboard.press(key)
            // 브라우저의 포커스 스크롤 · 웹킷 보정의 밀기(page-vars — 포커스 다음 그림 템플릿)가 끝난 뒤의 위치
            await t.still(":focus", { frames: 3 })
            const r = await t.page.evaluate(() => {
              const el = document.activeElement
              if (!el?.closest("[data-demo='long']")) return null
              const b = el.getBoundingClientRect()
              const head = document
                .querySelector('[data-testid="header"]')
                .getBoundingClientRect().bottom
              const bar = document
                .querySelector('[data-testid="bar"]')
                .getBoundingClientRect().top
              return b.top < head - 0.5 || b.bottom > bar + 0.5
                ? `${el.textContent} ${Math.round(b.top)}/${Math.round(head)}`
                : null
            })
            if (r) hidden.push(`${key} ${r}`)
          }
          await t.$("@item-0").focus()
          for (let i = 0; i < 29; i++) await check("Tab")
          for (let i = 0; i < 29; i++) await check("Shift+Tab")
          t.eq(hidden, [], `${thick ? "두꺼운" : "얇은"} 헤더 — 가린 포커스`)
        }
      },
    "UC-108-05 헤더 안 칸에 포커스 — 화면이 끌려가지 않음 · 표지 켜고 끔 · CSS에 :has() 0":
      async (t) => {
        await start(t)
        // 내린 뒤 스크롤 · 헤더가 멈춘 위치에서 칸의 좌표를 읽는다(움직이는 중의 좌표를 누르면 옆을 누른다)
        const { y } = await t.scrolledTo(1200)
        // 사람처럼 그 위치를 눌러 포커스 — locator.click은 누르기 전에 스스로 스크롤해(sticky 요소도) 측정하는 값을 흐린다
        const box = await t.rect('[data-testid="header-search"] input')
        await t.page.mouse.click(box.x + 8, box.y + box.h / 2)
        t.eq(
          await t.page.evaluate(() =>
            document.documentElement.hasAttribute("data-focus-in-header")
          ),
          true,
          "표지"
        )
        t.eq(await pad(t, "Top"), "0px", "위 여백 0")
        await t.type("상자")
        t.eq(await t.page.evaluate(() => scrollY), y, "끌려가지 않음")
        await t.$("@item-20").focus()
        t.eq(
          await t.page.evaluate(() =>
            document.documentElement.hasAttribute("data-focus-in-header")
          ),
          false,
          "나가면 꺼짐"
        )
        const has = await t.page.evaluate(() => {
          const found = []
          const walk = (rules, inKui) => {
            for (const r of rules) {
              const kui =
                inKui ||
                (r.constructor.name === "CSSLayerBlockRule" &&
                  r.name?.startsWith("kriedombu"))
              if (kui && r.selectorText?.includes(":has("))
                found.push(r.selectorText)
              if (r.cssRules) walk(r.cssRules, kui)
            }
          }
          for (const s of document.styleSheets) {
            try {
              walk(s.cssRules, false)
            } catch {
              // 다른 출처 — 패키지 CSS가 아니다
            }
          }
          return found
        })
        t.eq(has, [], "패키지 층의 :has()")
      },
    "UC-108-06 아래 막대가 있는 화면 끝의 칸 — 아래 여백 막대 + 12 · 가리지 않음":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 600 })
        await start(t)
        await t.page.waitForFunction(
          () =>
            getComputedStyle(document.documentElement)
              .getPropertyValue("--kui-float-h")
              .trim() === "56px"
        )
        t.eq(await pad(t, "Bottom"), "68px", "아래 여백 = 56 + 12")
        await t.$("@item-29").focus()
        await tabTo(t, "last-field")
        // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 그림 템플릿에 굴림 — check:test-waits ⑪)
        await t.still(":focus", { frames: 3 })
        await t.wait(100)
        const field = await t.rect('[data-testid="last-field"] input')
        const bar = await t.rect("@bar")
        t.ok(field.bottom <= bar.y + 0.5, `막대 위 ${field.bottom}/${bar.y}`)
      },
    "UC-108-06 아래 막대 바로 뒤의 칸으로 Tab — 막대 + 12 위로 밀림(세 엔진 · 웹킷 보정) · Tab이 아닌 포커스는 밀지 않음":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 600 })
        await start(t)
        await t.page.waitForFunction(
          () =>
            getComputedStyle(document.documentElement)
              .getPropertyValue("--kui-float-h")
              .trim() === "56px"
        )
        // item-20을 반쯤 바 뒤(위 끝이 바 위 6px — 화면 안이라 엔진이 「보인다」고 볼 위치)에 두고 그 앞 항목에서 Tab
        const place = async () => {
          await t.page.evaluate(() => {
            const el = document.querySelector('[data-testid="item-20"]')
            const r = el.getBoundingClientRect()
            window.scrollBy({
              top: r.top - (innerHeight - 56 - 6),
              behavior: "instant",
            })
          })
          await t.wait(100)
        }
        await place()
        await t.$("@item-19").focus({ preventScroll: true })
        await t.page.keyboard.press("Tab")
        // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 그림 템플릿에 굴림 — check:test-waits ⑪)
        await t.still(":focus", { frames: 3 })
        await t.page.waitForFunction(
          () =>
            document.activeElement?.getAttribute("data-testid") === "item-20"
        )
        await t.wait(150)
        const r = await t.rect("@item-20")
        const bar = await t.rect("@bar")
        t.ok(r.bottom <= bar.y - 12 + 1, `막대 + 12 위 ${r.bottom}/${bar.y}`)
        // Tab이 아닌 포커스(코드 포커스 · preventScroll)는 밀지 않음 — 앱이 고른 위치를 지킴
        await t.page.evaluate(() => document.activeElement?.blur())
        await t.wait(600)
        await place()
        const y = await t.page.evaluate(() => scrollY)
        await t.page.evaluate(() =>
          document
            .querySelector('[data-testid="item-20"]')
            .focus({ preventScroll: true })
        )
        await t.wait(150)
        t.eq(
          await t.page.evaluate(() =>
            document.activeElement?.getAttribute("data-testid")
          ),
          "item-20",
          "코드 포커스"
        )
        t.eq(
          await t.page.evaluate(() => scrollY),
          y,
          "Tab이 아닌 포커스는 그대로"
        )
      },
    "UC-108-07 강제 색상 모드 — 고리가 남음(outline)": Object.assign(
      async (t) => {
        await start(t)
        const forced = await t.page.evaluate(
          () => matchMedia("(forced-colors: active)").matches
        )
        if (!forced) return // 이 엔진은 강제 색상을 흉내 내지 못함(웹킷)
        await t.$("@toggle-thick").focus()
        await t.page.keyboard.press("Shift+Tab")
        await t.page.keyboard.press("Tab")
        const r = await ring(t)
        t.eq([r.width, r.style], ["2px", "solid"], "고리")
      },
      { context: { forcedColors: "active" } }
    ),
    "UC-108-08 앱 Tailwind utilities가 이김": async (t) => {
      await start(t)
      await t.$("@scroll").focus()
      await tabTo(t, "utility")
      t.eq(await t.css("@utility", "outline-width"), "4px", "utilities")
    },
    "앵커 — 두 헤더 높이에서 구역이 헤더 + 12 아래": async (t) => {
      await start(t)
      for (const thick of [false, true]) {
        if (thick) {
          await t.scrolledTo(0)
          await t.$("@toggle-thick").click()
          await t.wait(150)
        }
        await t.$("@anchor").click()
        await t.page.waitForFunction(() => scrollY > 100)
        await t.wait(150)
        const head = (await t.rect("@header")).bottom
        const title = await t.rect("@sec-far")
        t.near(
          title.y - head,
          12,
          1.5,
          `${thick ? "두꺼운" : "얇은"} 헤더 + 12`
        )
        t.eq(
          await t.page.evaluate(() =>
            getComputedStyle(document.documentElement)
              .getPropertyValue("--kui-top-h")
              .trim()
          ),
          "0px",
          "위 밴드 없음(앵커 여백과 따로)"
        )
      }
    },
    "UC-108-09 하이드레이션 전(자바스크립트 없음) #id로 들어옴 — 기본 헤더 높이 4rem + 12":
      Object.assign(
        async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(`${t.base}/parts/focus-ring#sec-far`, {
            waitUntil: "load",
          })
          await t.wait(200)
          t.eq(await pad(t, "Top"), "76px", "위 여백 76")
          const head = (await t.rect("@header")).bottom
          const title = await t.rect("@sec-far")
          t.ok(title.y >= head - 0.5, `헤더 아래 ${title.y}/${head}`)
          t.near(title.y, 76, 1.5, "76 자리")
        },
        { context: { javaScriptEnabled: false } }
      ),
  },
}
