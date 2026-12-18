// 35 SegmentedControl · 37 FilterChips · 38 StatusTabs — 명세 10의 테스트 케이스와 유즈케이스
import { beforeHydration } from "../input-tools.mjs"
import { NEW_TAB_TIMEOUT, WAIT_MS, hydratedPage, srText } from "../lib.mjs"

const DENS = [
  ["compact", 32],
  ["regular", 40],
  ["roomy", 48],
]
const item = (id, n = 0) => `[data-testid="${id}"] .kui-seg-item >> nth=${n}`
const input = (id, n = 0) =>
  `[data-testid="${id}"] input[type="radio"] >> nth=${n}`
const frame = (id) => `[data-testid="${id}"] .kui-seg-frame`
const chip = (id, n = 0) => `[data-testid="${id}"] .kui-chip >> nth=${n}`
const x = (id, n = 0) => `[data-testid="${id}"] .kui-chip-x >> nth=${n}`
const clear = (id) => `[data-testid="${id}"] [data-chips-clear]`
const chips = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-chip-text`).allTextContents()
const isFocus = (t, sel) =>
  t.$(sel).evaluate((el) => el === document.activeElement)
/** 칩 글이 want가 될 때까지(쥔 시계를 옮긴 뒤 React가 그리기를 기다림) — 끝내 아니면 읽는 위치에서 실패 */
const chipsAre = (t, id, want) =>
  t.page
    .waitForFunction(
      ([i, w]) =>
        JSON.stringify(
          [
            ...document.querySelectorAll(`[data-testid="${i}"] .kui-chip-text`),
          ].map((e) => e.textContent)
        ) === JSON.stringify(w),
      [id, want],
      { timeout: WAIT_MS }
    )
    .catch(() => {})
const inside = (t, id) =>
  t.page.evaluate(
    (i) => Boolean(document.activeElement?.closest(`[data-testid="${i}"]`)),
    id
  )
/** 결과 영역에 읽히는 글 */
const said = (t, id) =>
  t.$(`[data-testid="${id}"] [role="status"]`).textContent()
const fade = (t, sel) =>
  t.$(sel).evaluate((el) => {
    let o = 1
    for (let n = el; n; n = n.parentElement)
      o *= Number(getComputedStyle(n).opacity)
    return o
  })
const desc = (t, sel) =>
  t.$(sel).evaluate((el) =>
    (el.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .filter(Boolean)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join("|")
  )
/** 링크 프리페치가 끝난 뒤 — 도중에 옮기면 웹킷이 끊긴 요청을 오류로 적는다 */
// networkidle: 미리 받기가 끝나기를 기다리는 것이 뜻 — 데모 페이지 링크는 모두 있는 주소라 끝난다(테스트마다 runUnit이 묶음)
const idle = (t) => t.page.waitForLoadState("networkidle")
const noOverflow = async (t) => {
  for (const [d] of DENS)
    for (const w of [360, 320]) {
      await t.page.setViewportSize({ width: w, height: 800 })
      await t.open({ density: d })
      t.eq(await t.overflow(), 0, `${d} ${w} 넘침`)
      await idle(t)
    }
}
// 사파리 엔진은 링크를 Option+Tab으로만 옮긴다(브라우저 설정)
const tab = (t) =>
  t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })
const reduced = (f) =>
  Object.assign(f, { context: { reducedMotion: "reduce" } })
/** 바탕이 want가 될 때까지(전환 100ms가 끝날 때까지 — 끝내 안 되면 그대로 두고 단언이 마지막 값을 보인다) */
const bgSettled = async (t, sel, want, pseudo = null) => {
  const el = await t.$(sel).elementHandle()
  await t.page
    .waitForFunction(
      ([e, ps, w]) => getComputedStyle(e, ps).backgroundColor === w,
      [el, pseudo, want],
      { timeout: WAIT_MS }
    )
    .catch(() => {})
  return t.css(sel, "background-color", pseudo)
}
/** 바탕 전환 한 항목 — transition 목록에서 background-color의 길이 · 곡선 */
const bgMove = (t, sel, pseudo = null) =>
  t.$(sel).evaluate((el, ps) => {
    const c = getComputedStyle(el, ps)
    const list = (v) => v.split(/,(?![^(]*\))/).map((x) => x.trim())
    const props = list(c.transitionProperty)
    const i = props.findIndex((x) => x === "background-color" || x === "all")
    const at = (v) => {
      const l = list(v)
      return l[i % l.length]
    }
    return i < 0
      ? null
      : [at(c.transitionDuration), at(c.transitionTimingFunction)]
  }, pseudo)

const segmented = {
  slug: "segmented-control",
  tests: {
    "05 20-5 하이드레이션 전에 누른 항목 — 하이드레이션 직후 받음 · onChange 한 번 · 그 값에서 이어짐 · 마감은 받지 않음":
      async (t) => {
        const press = (sel) => t.page.locator(sel).evaluate((i) => i.click())
        const on = (sel) => t.$(sel).isChecked()
        await beforeHydration(t, "segmented-control", async () => {
          for (const id of ["early", "early-u", "early-ro"])
            await press(`[data-testid="${id}"] input[value="q"]`)
        })
        t.eq(
          await t.$("@early-out").textContent(),
          "q|1",
          "제어됨 — 3개월 · 알림 한 번"
        )
        t.ok(
          await on('[data-testid="early"] input[value="q"]'),
          "제어됨 — 켜짐"
        )
        t.ok(
          await on('[data-testid="early-u"] input[value="q"]'),
          "조절 안 됨 — 켜짐"
        )
        t.ok(
          await on('[data-testid="early-ro"] input[value="w"]'),
          "마감 — 처음 값 그대로"
        )
        // 하이드레이션 후 클릭은 이어받은 값에서 시작
        await t.$(item("early", 0)).click()
        t.eq(await t.$("@early-out").textContent(), "w|2", "이어짐")
        await t.$(item("early-u", 1)).click()
        t.ok(
          !(await on('[data-testid="early-u"] input[value="q"]')),
          "조절 안 됨 — 이어짐(앞 항목 꺼짐)"
        )
        t.ok(
          await on('[data-testid="early-u"] input[value="m"]'),
          "조절 안 됨 — 이어짐(새 항목 켜짐)"
        )
      },
    "UC-35-01 누르면 흰 항목(segment) + 선 · 다른 글 muted · onChange 1 · 너비 변화 0":
      async (t) => {
        for (const mode of ["light", "dark"]) {
          await t.open({ theme: "web", mode })
          const f = await t.rect(frame("base"))
          const w = []
          for (const i of [0, 1, 2]) w.push((await t.rect(item("base", i))).w)
          await t.$(item("base", 1)).click()
          await t.page.mouse.move(0, 0)
          t.eq(await t.$("@base-value").textContent(), "m", "값")
          t.eq(await t.$("@base-count").textContent(), "1", "onChange")
          t.eq(
            await t.css(item("base", 1), "background-color"),
            await t.token("@base", "segment"),
            `${mode} 항목`
          )
          t.eq(
            await t.css(item("base", 1), "border-top-color"),
            await t.token("@base", "border"),
            `${mode} 선`
          )
          t.eq(
            await t.css(item("base", 1), "color"),
            await t.token("@base", "foreground"),
            `${mode} 글`
          )
          t.eq(
            await t.css(item("base", 0), "color"),
            await t.token("@base", "muted"),
            `${mode} 다른 글`
          )
          t.eq(
            await t.css(frame("base"), "background-color"),
            await t.token("@base", "surface-secondary"),
            `${mode} 템플릿`
          )
          t.eq(await t.rect(frame("base")), f, "템플릿 상자")
          for (const i of [0, 1, 2])
            t.eq((await t.rect(item("base", i))).w, w[i], `항목 ${i}`)
        }
      },
    "UC-35-02 다시 눌러도 그대로 · onChange 0": async (t) => {
      await t.open()
      await t.$(item("base", 0)).click()
      t.eq(await t.$("@base-value").textContent(), "w", "값")
      t.eq(await t.$("@base-count").textContent(), "0", "onChange")
    },
    "UC-35-03 Tab 한 번 · 방향키 넷이 옮기며 선택 · 끝에서 처음으로": async (
      t
    ) => {
      await t.open()
      await t.$(input("base")).focus()
      for (const [k, v] of [
        ["ArrowRight", "m"],
        ["ArrowDown", "q"],
        ["ArrowRight", "w"],
        ["ArrowLeft", "q"],
        ["ArrowUp", "m"],
      ]) {
        await t.page.keyboard.press(k)
        t.eq(await t.$("@base-value").textContent(), v, k)
      }
      await t.page.keyboard.press("Tab")
      t.ok(!(await inside(t, "base")), "나감")
      await t.page.keyboard.press("Shift+Tab")
      t.ok(await isFocus(t, input("base", 1)), "고른 항목으로")
      t.eq(await t.css(item("base", 1), "outline-width"), "2px", "고리")
      t.eq(await t.css(item("base", 1), "outline-offset"), "2px", "띄움")
    },
    "UC-35-04 안 고른 그룹 — 첫 항목에 포커스 · Space로 선택 · 비활성 건너뜀":
      async (t) => {
        await t.open()
        await t.$(input("none")).focus()
        t.eq(await t.$("@none-value").textContent(), "null", "포커스만")
        await t.page.keyboard.press("Space")
        t.eq(await t.$("@none-value").textContent(), "ko", "Space")
        await t.page.keyboard.press("ArrowRight")
        t.eq(await t.$("@none-value").textContent(), "ja", "비활성 건너뜀")
        t.eq(await fade(t, item("none", 1)), 0.5, "비활성 항목")
      },
    "UC-35-05 역할 radiogroup · 이름 · 점수 항목 이름": async (t) => {
      await t.open()
      t.ok(/radiogroup "기간"/.test(await t.aria("@base")), "이름")
      t.ok(/radio "1주" \[checked\]/.test(await t.aria("@base")), "checked")
      t.ok(/radio "내 점수 8"/.test(await t.aria("@score")), "점수 이름")
    },
    "UC-35-06 읽기 전용 — 값 그대로 · muted · aria-readonly · Tab은 닿음 · 저장 중은 모양 그대로":
      async (t) => {
        await t.open()
        for (const id of ["ro", "pend"]) {
          await t.$(input(id)).focus()
          t.ok(await isFocus(t, input(id)), `${id} 닿음`)
          await t.page.keyboard.press("ArrowRight")
          t.ok(await t.$(input(id)).isChecked(), `${id} 방향키`)
          await t.$(item(id, 2)).click({ force: true })
          t.ok(await t.$(input(id)).isChecked(), `${id} 누름`)
        }
        t.eq(
          await t.css(item("ro"), "color"),
          await t.token("@ro", "muted"),
          "muted"
        )
        t.eq(
          await t.$("@ro").getAttribute("aria-readonly"),
          "true",
          "aria-readonly"
        )
        t.eq(await fade(t, item("ro")), 1, "흐리지 않음")
        t.eq(
          await t.css(item("pend"), "color"),
          await t.token("@pend", "foreground"),
          "저장 중"
        )
        // 읽기 전용은 이름에 — NVDA는 라디오 그룹의 읽기 전용을 말하지 않는다(결정 184)
        t.ok(
          /radiogroup "기간\(마감\) 읽기 전용"/.test(await t.aria("@ro")),
          "마감 · 이름에 읽기 전용"
        )
        t.eq(await fade(t, item("dis")), 0.5, "비활성")
      },
    "UC-35-07 점수 — 401 한 줄 · 400 다섯씩 두 줄 · 최대 480 · 사이 4 · 24 이상":
      async (t) => {
        await t.open()
        const y = async (id, n) => (await t.rect(item(id, n))).y
        t.eq(await y("s401", 0), await y("s401", 9), "401 한 줄")
        t.eq(await y("s400", 0), await y("s400", 4), "400 첫 줄")
        t.ok((await y("s400", 5)) > (await y("s400", 0)), "400 둘째 줄")
        t.ok((await y("plain", 5)) > (await y("plain", 0)), "보통 부모 380")
        t.eq((await t.rect(frame("s600"))).w, 480, "최대 480")
        const a = await t.rect(item("s600", 0))
        const b = await t.rect(item("s600", 1))
        t.near(b.x - a.right, 4, 0.5, "사이 4")
        await t.page.setViewportSize({ width: 360, height: 800 })
        t.ok((await y("score", 5)) > (await y("score", 0)), "360 두 줄")
        const c = await t.rect(item("score"))
        t.ok(c.w >= 24 && c.h >= 24, "24")
      },
    "UC-35-08 점수 선택 — sel + sel-border + 600 · 너비 변화 0": async (t) => {
      await t.open({ theme: "web" })
      const a = await t.rect(item("score", 9))
      await t.$(item("score", 9)).click()
      await t.page.mouse.move(0, 0)
      t.eq(
        await t.css(item("score", 9), "background-color"),
        await t.token("@score", "sel"),
        "바탕"
      )
      t.eq(
        await t.css(item("score", 9), "border-top-color"),
        await t.token("@score", "sel-border"),
        "선"
      )
      t.eq(await t.css(item("score", 9), "font-weight"), "600", "굵기")
      const b = await t.rect(item("score", 9))
      t.eq([b.w, b.h], [a.w, a.h], "크기")
    },
    "UC-35-09 같은 너비로 채움": async (t) => {
      await t.open()
      const w = []
      for (const i of [0, 1, 2]) w.push((await t.rect(item("full", i))).w)
      t.near(w[0], w[1], 0.5, "같은 너비")
      t.near(w[1], w[2], 0.5, "같은 너비")
      t.eq((await t.rect(frame("full"))).w, (await t.rect("@full")).w, "채움")
    },
    "UC-35-10 360 · 320 — 넘침 0 · 안 들어가면 줄을 바꿈(템플릿은 그대로)":
      async (t) => {
        await noOverflow(t)
        t.ok(
          (await t.rect(item("five", 4))).y > (await t.rect(item("five", 0))).y,
          "줄바꿈"
        )
        t.eq(
          await t.css(frame("five"), "background-color"),
          await t.token("@five", "surface-secondary"),
          "템플릿"
        )
      },
    "UC-35-11 거절 — 첫 항목에 포커스 · 오류가 도움말 위치 · 이어짐": async (
      t
    ) => {
      await t.open()
      await t.page
        .locator('[data-testid="req-form"] button[type="submit"]')
        .click()
      await t.wait(150)
      t.ok(await isFocus(t, input("req")), "포커스")
      t.ok(/결제 주기를 선택/.test(await desc(t, input("req"))), "이어짐")
      t.ok(!/나중에 바꿀/.test(await t.$("@req").innerText()), "도움말")
      t.ok(
        (await t.css(frame("req"), "box-shadow")).includes(
          (await t.token("@req", "danger")).slice(4, -1)
        ),
        "선 danger"
      )
      t.eq(
        await t.$("@req").getAttribute("aria-required"),
        "true",
        "aria-required"
      )
      t.ok(!/\*/.test(await t.aria("@req")), "별표 안 읽힘")
      t.eq(
        await t.css(item("score-bad"), "border-top-color"),
        await t.token("@score-bad", "danger"),
        "점수 오류"
      )
    },
    "UC-35-12 폼 값 · 처음 값 · 폼 동작": async (t) => {
      await t.open()
      const f = t.page.locator('[data-testid="echo"]')
      await f.locator('button[type="submit"]').click()
      t.eq(await t.$("@echo-out").textContent(), "period=m", "값")
      await t.$(item("f", 2)).click()
      await f.locator('button[type="submit"]').click()
      t.eq(await t.$("@echo-out").textContent(), "period=q", "바뀐 값")
      await f.locator('button[type="reset"]').click()
      t.ok(await t.$(input("f", 1)).isChecked(), "처음 값")
      await t.page
        .locator('[data-testid="echo-action"] button[type="submit"]')
        .click()
      await t.wait(100)
      t.eq(await t.$("@echo-action-out").textContent(), "period=q", "폼 동작")
    },
    "UC-35-12 자바스크립트 없이도 값이 나감": noJs(async (t) => {
      // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
      await t.page.goto(`${t.base}/parts/segmented-control`)
      await t.page
        .locator('[data-testid="f"] label', { hasText: "1주" })
        .click()
      await t.page.locator('[data-testid="echo"] button[type="submit"]').click()
      await t.page.waitForURL(/period=/)
      t.eq(new URL(t.page.url()).searchParams.get("period"), "w", "값")
    }),
    "UC-35-13 밀도 — 템플릿이 옆 버튼과 같은 높이 · 항목은 4 작음 · 글 x 500":
      async (t) => {
        for (const [d, h] of DENS) {
          await t.open({ density: d })
          t.eq((await t.rect(frame("base"))).h, h, `${d} 템플릿`)
          t.eq((await t.rect("@btn")).h, h, `${d} 버튼`)
          t.eq((await t.rect(item("base"))).h, h - 4, `${d} 항목`)
          t.eq(
            await t.css(item("base"), "font-size"),
            d === "compact" ? "12px" : "14px",
            `${d} 글`
          )
          t.eq(await t.css(item("base"), "font-weight"), "500", `${d} 굵기`)
          t.eq((await t.rect(item("score"))).h, h, `${d} 점수 항목`)
        }
      },
    "보기 0개는 글": async (t) => {
      await t.open()
      t.ok(/항목이 없습니다/.test(await t.$("@empty").innerText()), "빈 글")
    },
    "UC-35-14 강제 색상 — 선택이 2px": forced(async (t) => {
      await t.open()
      t.eq(await t.css(item("base", 0), "border-top-width"), "2px", "선택")
      t.eq(await t.css(item("base", 1), "border-top-width"), "1px", "평소")
      const a = (await t.rect(item("base", 1))).h
      t.eq((await t.rect(item("base", 0))).h, a, "높이 같음")
    }),
    "UC-35-14 동작 줄이기": reduced(async (t) => {
      await t.open()
      t.ok(
        parseFloat(await t.css(item("base"), "transition-duration")) < 0.001,
        "모션"
      )
    }),
  },
}

const filterChips = {
  slug: "filter-chips",
  tests: {
    "UC-37-01 × 를 누르면 그 칩만 · onRemove 1 · 옅은 선 · 바탕 없음 · 500 · × 칸 7 · 올림은 × 둘레 원 15(W2 판정 1 · 4-1)":
      async (t) => {
        await t.open({ theme: "web" })
        t.eq(
          await t.css(chip("state"), "border-top-color"),
          await t.token("@state", "border"),
          "옅은 선"
        )
        t.eq(
          await t.css(chip("state"), "background-color"),
          "rgba(0, 0, 0, 0)",
          "바탕 없음"
        )
        t.eq(await t.css(chip("state"), "font-weight"), "500", "굵기")
        const r = await t.rect(x("state"))
        t.eq([r.w, r.h], [7, 7], "× 칸 7")
        await t.$(x("state", 1)).hover()
        t.eq(
          await bgSettled(
            t,
            x("state", 1),
            await t.token("@state", "lite"),
            "::before"
          ),
          await t.token("@state", "lite"),
          "× 올림(원)"
        )
        const o = await t.$(x("state", 1)).evaluate((e) => {
          const b = getComputedStyle(e, "::before")
          return [b.width, b.height, b.borderTopLeftRadius]
        })
        t.eq(o, ["15px", "15px", "50%"], "× 원 지름 15 = 그림 7 + 양쪽 4")
        t.eq(
          await t.css(x("state", 1), "background-color", "::after"),
          "rgba(0, 0, 0, 0)",
          "터치 영역 24는 바탕 없음"
        )
        t.eq(
          await t.css(chip("state", 1), "background-color"),
          "rgba(0, 0, 0, 0)",
          "칩은 그대로"
        )
        await t.$(x("state", 1)).click()
        t.eq(await chips(t, "state"), ["재고 있음", "묶음 할인"], "남은 칩")
        t.eq(await t.$("@state-log").textContent(), "box", "onRemove")
        await t.wait(150)
        t.ok(await isFocus(t, chip("state", 1)), "마우스도 다음 칩에 포커스")
      },
    "UC-37-02 링크 꼴 — 그 조건만 뺀 주소 · ul · 새 문서 아님 · 이동 뒤 첫 링크":
      async (t) => {
        await t.open()
        await t.page.evaluate(() => (window.__same = 1))
        t.eq(
          await t.page.locator('[data-testid="link"] ul > li a').count(),
          3,
          "ul"
        )
        const a = t.$('[data-testid="link"] li >> nth=1 >> a')
        t.eq(
          await a.getAttribute("href"),
          "/parts/filter-chips?cond=stock.sale",
          "주소"
        )
        await a.click()
        await t.page.waitForURL(/cond=stock\.sale/)
        await t.page.waitForFunction(
          () =>
            document.querySelectorAll('[data-testid="link"] li').length === 2
        )
        await t.wait(200)
        t.eq(await t.page.evaluate(() => window.__same), 1, "같은 문서")
        t.ok(
          await isFocus(t, '[data-testid="link"] li >> nth=0 >> a'),
          "첫 링크"
        )
      },
    "UC-37-02 자바스크립트 없이 · 새 탭": noJs(async (t) => {
      // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
      await t.page.goto(`${t.base}/parts/filter-chips?cond=stock.box`)
      await t.page.locator('[data-testid="link"] li a').first().click()
      await t.page.waitForURL(/cond=box/)
      t.eq(
        await t.page.locator('[data-testid="link"] li a').count(),
        1,
        "그 조건만"
      )
      await t.page.locator('[data-testid="link"] [data-chips-clear]').click()
      await t.page.waitForURL(/cond=$/)
      t.eq(await t.page.locator('[data-testid="link"] li a').count(), 0, "모두")
    }),
    "UC-37-03 상태 variant — Tab 한 번 · 방향키 · Delete · Backspace · 포커스 · 다 풀면 검색 필드":
      async (t) => {
        await t.open()
        await t.$("@search").focus()
        await t.page.keyboard.press("Tab")
        t.ok(await isFocus(t, chip("state", 0)), "첫 칩")
        await t.page.keyboard.press("Tab")
        t.ok(await isFocus(t, clear("state")), "줄에 한 번 — 다음은 초기화")
        await t.page.keyboard.press("Shift+Tab")
        await t.page.keyboard.press("ArrowRight")
        t.ok(await isFocus(t, chip("state", 1)), "→")
        await t.page.keyboard.press("ArrowLeft")
        t.ok(await isFocus(t, chip("state", 0)), "←")
        t.eq(await t.css(chip("state"), "outline-width"), "2px", "고리")
        await t.page.keyboard.press("Delete")
        await t.wait(150)
        t.eq(await chips(t, "state"), ["분류: 박스", "묶음 할인"], "Delete")
        t.ok(await isFocus(t, chip("state", 0)), "다음 칩")
        await t.page.keyboard.press("ArrowRight")
        await t.page.keyboard.press("Backspace")
        await t.wait(150)
        t.eq(await chips(t, "state"), ["분류: 박스"], "Backspace")
        t.ok(await isFocus(t, chip("state", 0)), "끝 칩이면 남은 칩")
        await t.page.keyboard.press("Delete")
        await t.wait(200)
        t.ok(await isFocus(t, "@search"), "다 풀면 검색 필드")
      },
    "05 10-29 검색 필드가 없으면 결과 수 영역 · 같은 칩은 한 번만": async (
      t
    ) => {
      // 데모 앱의 늦은 응답 0.3초(setTimeout) · 푼 뒤 포커스(두 프레임 rAF) — 쥔 시계로. 세 번 클릭이 응답 앞에 드는지 · 응답 뒤를 실제 시간에 맡기면 부하에서 어긋난다
      await t.openHeld()
      await t.dbl(t.$(x("slow", 0)))
      await t.$(x("slow", 0)).click()
      t.eq(await t.$("@slow-count").textContent(), "1", "한 번")
      await t.tick(600)
      await chipsAre(t, "slow", ["분류: 박스"])
      t.eq(await chips(t, "slow"), ["분류: 박스"], "남은 칩")
      await t.$(x("slow", 0)).click()
      await t.tick(700)
      await chipsAre(t, "slow", [])
      t.eq(await chips(t, "slow"), [], "다 풂")
      // 그린 뒤의 포커스 옮김(두 프레임)
      await t.tick(50)
      await t.page
        .waitForFunction(
          () =>
            document.activeElement ===
            document.querySelector('[data-testid="slow"] .kui-chips-result'),
          null,
          { timeout: WAIT_MS }
        )
        .catch(() => {})
      t.ok(
        await isFocus(t, '[data-testid="slow"] .kui-chips-result'),
        "결과 수 영역"
      )
    },
    "UC-37-04 링크 꼴 — 칩마다 Tab · Enter": async (t) => {
      await t.open()
      await t.$('[data-testid="link"] li >> nth=0 >> a').focus()
      await tab(t)
      t.ok(await isFocus(t, '[data-testid="link"] li >> nth=1 >> a'), "Tab")
      t.eq(
        await t.css('[data-testid="link"] li >> nth=1 >> a', "outline-width"),
        "2px",
        "고리"
      )
      await t.page.keyboard.press("Enter")
      await t.page.waitForURL(/cond=stock\.sale/)
    },
    "UC-37-05 라벨 · × 이름(Remove tag 아님)": async (t) => {
      await t.open()
      const a = await t.aria("@state")
      t.ok(/grid "적용된 필터"/.test(a), `라벨 ${a.slice(0, 80)}`)
      t.ok(/button "재고 있음 필터 해제"/.test(a), `× ${a}`)
      t.ok(!/Remove/.test(a), "영어")
      const l = await t.aria("@link")
      t.ok(/list "적용된 필터"/.test(l), "링크 목록")
      t.ok(/link "재고 있음 필터 해제"/.test(l), `링크 이름 ${l}`)
    },
    "UC-37-06 결과 — 「결과 31건」만 읽히고 전체는 보이기만": async (t) => {
      await t.open()
      t.eq(await said(t, "state"), "결과 24건", "처음")
      await t.$("@state").evaluate((el) => {
        window.__n = 0
        new MutationObserver(() => window.__n++).observe(
          el.querySelector('[role="status"]'),
          { subtree: true, childList: true, characterData: true }
        )
      })
      await t.$(x("state")).click()
      t.eq(await said(t, "state"), "결과 31건", "읽히는 글")
      t.eq(
        await t.$('[data-testid="state"] .kui-chips-result').evaluate(srText),
        "결과 31건 / 전체 312건",
        "보이는 글"
      )
      await t.wait(200)
      t.eq(await t.page.evaluate(() => window.__n), 1, "한 번만 바뀜")
      t.eq(
        await t.page.locator('[data-testid="state"] [role="status"]').count(),
        1,
        "라이브 리전 하나"
      )
    },
    "UC-37-07 0개면 칩 · 라벨 · 초기화 없음 · 줄 32 남음 · 목록 위치 변화 0":
      async (t) => {
        await t.open()
        const gap = async () =>
          (await t.rect("@list")).y - (await t.rect("@search")).y
        const y = await gap()
        t.eq((await t.rect("@state")).h, 32, "줄 32")
        for (let i = 0; i < 3; i++) await t.$(x("state")).click()
        await t.wait(150)
        t.eq(await chips(t, "state"), [], "칩 없음")
        t.eq(
          await t.page
            .locator('[data-testid="state"] .kui-chips-label')
            .count(),
          0,
          "라벨 없음"
        )
        t.eq(await t.page.locator(clear("state")).count(), 0, "초기화 없음")
        t.near(await gap(), y, 0.5, "0개")
        t.eq(await said(t, "state"), "전체 312건", "전체")
        await t.$("@add").click()
        t.near(await gap(), y, 0.5, "1개")
        t.eq(await t.$(clear("state")).innerText(), "필터 초기화", "초기화")
        t.eq(
          await t.css(clear("state"), "color"),
          await t.token("@state", "muted"),
          "회색 글"
        )
        await t.$(clear("state")).hover()
        t.eq(
          await t.css(clear("state"), "color"),
          await t.token("@state", "danger-soft-foreground"),
          "올리면 빨간 글"
        )
      },
    "UC-37-08 초기화 → 「실행 취소」가 남고(다음 조건을 걸 때까지) 누르면 되살아남":
      async (t) => {
        await t.open()
        const w = (await t.rect(clear("state"))).w
        await t.$(clear("state")).focus()
        // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪)
        await t.still(":focus", { frames: 3 })
        await t.page.keyboard.press("Enter")
        await t.wait(150)
        t.eq(await chips(t, "state"), [], "모두 풀림")
        t.eq(
          await t
            .$('[data-testid="state"] [data-chips-clear] .kui-stable > span')
            .textContent(),
          "실행 취소",
          "글"
        )
        t.eq((await t.rect(clear("state"))).w, w, "너비 그대로")
        t.ok(await isFocus(t, clear("state")), "포커스 그대로")
        await t.wait(1500)
        t.eq(await t.page.locator(clear("state")).count(), 1, "초를 세지 않음")
        await t.page.keyboard.press("Enter")
        await t.wait(150)
        t.eq((await chips(t, "state")).length, 3, "되살아남")
        t.ok(await isFocus(t, clear("state")), "포커스")
        // 다음 조건을 걸면 사라진다
        await t.$(clear("state")).click()
        await t.$("@add").click()
        for (const k of ["Delete"]) {
          await t.$(chip("state")).focus()
          await t.page.keyboard.press(k)
        }
        await t.wait(150)
        t.eq(
          await t.page.locator(clear("state")).count(),
          0,
          "조건을 건 뒤에는 없음"
        )
      },
    "UC-37-08 링크 꼴 — 초기화 주소 · 「실행 취소」는 앞 주소": async (t) => {
      await t.page.goto(`${t.base}/parts/filter-chips?cond=stock.box`)
      await hydratedPage(t.page)
      await t.$(clear("link")).click()
      await t.page.waitForURL(/cond=$/)
      await t.page.waitForFunction(
        () =>
          document
            .querySelector('[data-testid="link"] [data-chips-clear]')
            ?.getAttribute("href") === "/parts/filter-chips?cond=stock.box"
      )
      await t.$(clear("link")).click()
      await t.page.waitForURL(/cond=stock\.box/)
      await t.page.waitForFunction(
        () => document.querySelectorAll('[data-testid="link"] li').length === 2
      )
    },
    "UC-37-09 서로 다른 칩을 이어 누르면 둘 다": async (t) => {
      await t.open()
      await t.$(x("state", 0)).click()
      await t.$(x("state", 0)).click()
      t.eq(await chips(t, "state"), ["묶음 할인"], "둘 다 풀림")
      t.eq(await t.$("@state-log").textContent(), "stock,box", "한 번씩")
    },
    "UC-37-09 · 결정 188 더블클릭이면 첫 칩만 — 두 번째 클릭은 같은 위치로 올라온 칩에 닿지 않음":
      async (t) => {
        // 쥔 시계 — 두 클릭 사이 performance.now가 0이라 부하에서도 같은 더블클릭(실제 시간이면 두 번째 클릭이 500ms를 넘어 둘 다 풀릴 수 있다)
        await t.openHeld()
        await hydratedPage(t.page)
        await t.dbl(t.$(x("state", 0)))
        t.eq(await chips(t, "state"), ["분류: 박스", "묶음 할인"], "첫 칩만")
        t.eq(await t.$("@state-log").textContent(), "stock", "한 번")
      },
    "UC-37-10 0건 · 단위 · total만 · 불러오는 중에는 앞 수 + aria-busy": async (
      t
    ) => {
      await t.open()
      t.eq(await said(t, "zero"), "결과 0개", "0개")
      t.eq(await said(t, "only"), "결과 7건", "total만")
      t.eq(
        await t.page.locator('[data-testid="nocount"] [role="status"]').count(),
        0,
        "수 없음"
      )
      t.eq(await t.$(clear("nocount")).innerText(), "조건 모두 해제", "앱의 글")
      await t.$("@load").click()
      await t.wait(150)
      t.eq(await said(t, "loading"), "결과 24건", "앞 수")
      t.eq(
        await t
          .$('[data-testid="loading"] [role="status"]')
          .getAttribute("aria-busy"),
        "true",
        "aria-busy"
      )
      await t.page
        .locator('[data-testid="loading"] [role="status"]', {
          hasText: "1,234",
        })
        .waitFor({ timeout: WAIT_MS })
      t.eq(await said(t, "loading"), "결과 1,234건", "새 수(쉼표)")
      t.eq(
        await t
          .$('[data-testid="loading"] [role="status"]')
          .getAttribute("aria-busy"),
        null,
        "끝"
      )
    },
    "UC-37-11 긴 조건 — 부모 너비까지 + 말줄임 + 툴팁(05 30-32) · 칩은 다음 줄로 · 넘침 0":
      async (t) => {
        await noOverflow(t)
        const p = await t.rect("@long-box")
        const c = await t.rect(chip("long"))
        t.ok(c.w <= p.w + 0.5, "부모 너비까지")
        t.eq(c.h, 24, "한 줄(W2 판정 1 — 칩 24)")
        t.ok((await t.rect(chip("long", 5))).y > c.y, "다음 줄로")
        await t.page.setViewportSize({ width: 800, height: 900 })
        await t.open()
        // 칩(줄)에 포커스가 오면 툴팁
        await t.$(chip("long")).focus()
        await t.page.keyboard.press("ArrowRight")
        await t.page
          .locator('[data-slot="tooltip"]')
          .waitFor({ timeout: WAIT_MS })
        t.ok(
          /Pneumono/.test(await t.$('[data-slot="tooltip"]').textContent()),
          "포커스 툴팁"
        )
        await t.page.keyboard.press("Escape")
        await t.$('[data-testid="long"] .kui-chip-text >> nth=0').hover()
        await t.wait(500)
        t.ok(
          /온누리농산물/.test(await t.$('[data-slot="tooltip"]').textContent()),
          "올림 툴팁"
        )
      },
    "UC-37-12 밀도 — 칩 24(W2 판정 1) · 글 x · radius · 다크 · 옆의 정렬 32":
      async (t) => {
        for (const [d] of DENS) {
          await t.open({ density: d, radius: "base" })
          await idle(t)
          t.eq((await t.rect(chip("state"))).h, 24, `${d} 칩`)
          t.eq(
            await t.css(chip("state"), "font-size"),
            d === "compact" ? "12px" : "14px",
            `${d} 글`
          )
          t.eq(
            await t.css(chip("state"), "border-top-left-radius"),
            { compact: "4px", regular: "6px", roomy: "8px" }[d],
            `${d} radius`
          )
          t.eq((await t.rect("@sort")).h, 32, `${d} 정렬`)
        }
        await t.open({ theme: "web", mode: "dark" })
        t.eq(
          await t.css(chip("state"), "border-top-color"),
          await t.token("@state", "border"),
          "다크 선"
        )
        t.eq(
          await t.css(chip("state"), "background-color"),
          "rgba(0, 0, 0, 0)",
          "다크 바탕 없음"
        )
      },
    "W2 판정 1 × 쪽 — 보이는 거리 = 칩 끝 → 글 · 터치 영역 24 이상(상태 variant · 링크 variant · 세 밀도 · 10:738)":
      async (t) => {
        for (const [d] of DENS) {
          await t.open({ density: d })
          await idle(t)
          for (const id of ["state", "link"]) {
            const m = await t.$(chip(id)).evaluate((c) => {
              const r = c.getBoundingClientRect()
              const t = c
                .querySelector(".kui-chip-text")
                .getBoundingClientRect()
              const svg = c.querySelector(".kui-chip-x svg")
              // × 그림 끝 — 선의 상자(getBBox) + 선 반폭
              const sw = parseFloat(getComputedStyle(svg).strokeWidth)
              const bb = svg.getBBox()
              const k = svg.getScreenCTM()
              const inkL = k.a * (bb.x - sw / 2) + k.e
              const inkR = k.a * (bb.x + bb.width + sw / 2) + k.e
              const inkT = k.d * (bb.y - sw / 2) + k.f
              const inkB = k.d * (bb.y + bb.height + sw / 2) + k.f
              const cx = (inkL + inkR) / 2
              const cy = (inkT + inkB) / 2
              const isLink = c.tagName === "A"
              // 터치 영역 — 상태 variant는 × 버튼(::after 24 상자), 링크 variant는 칩 전체가 링크(×는 장식)
              const hit = (px, py) => {
                const e = document.elementFromPoint(px, py)
                return (
                  !!e &&
                  (isLink
                    ? e.closest("a.kui-chip") === c
                    : !!e.closest(".kui-chip-x") && c.contains(e))
                )
              }
              const a = getComputedStyle(
                c.querySelector(".kui-chip-x"),
                "::after"
              )
              return {
                h: r.height,
                left: t.left - r.left,
                right: r.right - inkR,
                ink: [inkR - inkL, inkB - inkT],
                // 터치 영역의 상자 — 상태 variant는 ::after의 크기, 링크 variant는 칩
                box: isLink
                  ? [r.width, r.height]
                  : [parseFloat(a.width), parseFloat(a.height)],
                // × 그림 가운데에서 네 쪽으로 11(24 상자 안 — 엔진마다 끝 0.5 안쪽 픽셀 맞춤이 달라 끝은 측정하지 않는다)
                edges: [
                  [-11, 0],
                  [11, 0],
                  [0, -11],
                  [0, 11],
                ].map(([dx, dy]) => hit(cx + dx, cy + dy)),
              }
            })
            t.eq(m.h, 24, `${d} ${id} 높이 24`)
            t.near(m.left, 9, 0.1, `${d} ${id} 칩 끝 → 글 9`)
            t.near(
              m.right,
              m.left,
              0.1,
              `${d} ${id} × 그림 끝 → 칩 끝 = 칩 끝 → 글`
            )
            t.near(m.ink[0], 7, 0.1, `${d} ${id} × 그림 너비 7`)
            t.near(m.ink[1], 7, 0.1, `${d} ${id} × 그림 높이 7`)
            t.ok(
              m.box[0] >= 24 && m.box[1] >= 24,
              `${d} ${id} 터치 영역 ${m.box.join(" × ")} ≥ 24`
            )
            t.eq(m.edges, [true, true, true, true], `${d} ${id} 네 쪽 11`)
          }
        }
      },
    "UC-37-12 강제 색상 — 칩이 2px": forced(async (t) => {
      await t.open()
      t.eq(await t.css(chip("state"), "border-top-width"), "2px", "칩")
    }),
    "W2 판정 4-1 링크 칩 — 칩 전체 올림 hover · 누름 sel · × 쪽 올림 없음 · 상태 칩 × 원 · 전환은 버튼과 같음(바탕 100ms)":
      async (t) => {
        await t.open({ theme: "web" })
        const hover = await t.token("@link", "hover")
        const sel = await t.token("@link", "sel")
        const free = "rgba(0, 0, 0, 0)"
        t.eq(
          await t.css(chip("link"), "background-color"),
          free,
          "평소 바탕 없음"
        )
        const a = await t.rect(chip("link"))
        await t.$('[data-testid="link"] .kui-chip-text >> nth=0').hover()
        t.eq(await bgSettled(t, chip("link"), hover), hover, "칩 전체 올림")
        t.eq(
          await t.css(x("link"), "background-color", "::after"),
          free,
          "× 쪽 올림 없음(::after)"
        )
        t.eq(
          await t.css(x("link"), "content", "::before"),
          "none",
          "× 쪽 원 없음"
        )
        await t.page.mouse.down()
        t.eq(await bgSettled(t, chip("link"), sel), sel, "누름")
        t.eq(
          await t.size(chip("link")),
          t.sizeOf(a),
          "올려도 누르고 있어도 크기 같음"
        )
        // 떼기 전에 비켜 이동하지 않는다
        await t.page.mouse.move(0, 0)
        await t.page.mouse.up()
        // 전환 — 같은 줄의 버튼(초기화 · button kui-button)이 받는 바탕 전환과 같음
        const btn = await bgMove(t, '[data-testid="link"] [data-chips-clear]')
        t.eq(btn, ["0.1s", "cubic-bezier(0, 0, 0.2, 1)"], "버튼 바탕 전환")
        t.eq(await bgMove(t, chip("link")), btn, "링크 칩 = 버튼")
        t.eq(await bgMove(t, x("state"), "::before"), btn, "× 원 = 버튼")
      },
    "W2 판정 4-1 동작 줄이기 — 링크 칩 · × 원 전환 0": reduced(async (t) => {
      await t.open({ theme: "web" })
      for (const [s, ps] of [
        [chip("link"), null],
        [x("state"), "::before"],
      ]) {
        const m = await bgMove(t, s, ps)
        t.ok(m && parseFloat(m[0]) < 0.001, `${ps ?? "링크 칩"} 전환 ${m}`)
      }
    }),
    "W2 판정 4-1 강제 색상 — 링크 칩 올려도 선 2px · × 쪽 원 없음 · × 원 15":
      forced(async (t) => {
        await t.open()
        await t.$('[data-testid="link"] .kui-chip-text >> nth=0').hover()
        t.eq(await t.css(chip("link"), "border-top-width"), "2px", "링크 칩 선")
        t.eq(
          await t.css(x("link"), "content", "::before"),
          "none",
          "× 쪽 원 없음"
        )
        await t.$(x("state", 1)).hover()
        t.eq(
          await t
            .$(x("state", 1))
            .evaluate((e) => [
              getComputedStyle(e, "::before").width,
              getComputedStyle(e, "::after").width,
            ]),
          ["15px", "24px"],
          "× 원 15 · 터치 영역 24"
        )
      }),
    "05 70-7 링크 꼴은 기록을 더하지 않는다 — 풀기 · 초기화 · 실행 취소":
      async (t) => {
        // 미리 받기가 없는 앞 화면
        // 하이드레이션 전: 앞 화면(기록 한 항목)만 만든다 — 다음 줄에서 이 페이지를 다시 연다
        await t.page.goto(`${t.base}/icon.svg`)
        await t.open()
        const before = await t.page.evaluate(() => history.length)
        await t.$('[data-testid="link"] li >> nth=0 >> a').click()
        await t.page.waitForURL(/cond=box\.sale/)
        await t.$('[data-testid="link"] [data-chips-clear]').click()
        await t.page.waitForURL(/cond=$/)
        await t.$('[data-testid="link"] [data-chips-clear]').click()
        await t.page.waitForURL(/cond=box\.sale/)
        await t.wait(200)
        t.eq(await t.page.evaluate(() => history.length), before, "기록 수")
        await t.page.goBack()
        t.eq(new URL(t.page.url()).pathname, "/icon.svg", "뒤로")
      },
    "UC-37-14 뒤로 · 새로고침 — 주소의 조건대로(기록을 더하는 패턴)": async (
      t
    ) => {
      await t.open({ history: "push" })
      await t.$('[data-testid="link"] li >> nth=0 >> a').click()
      await t.page.waitForURL(/cond=box\.sale/)
      await t.wait(200)
      await idle(t)
      await t.page.reload({ waitUntil: "load" })
      t.eq(await chips(t, "link"), ["분류: 박스", "묶음 할인"], "새로고침")
      await t.page.goBack()
      await t.page.waitForFunction(
        () => document.querySelectorAll('[data-testid="link"] li').length === 3
      )
    },
  },
}

const tabs = {
  slug: "status-tabs",
  tests: {
    "UC-38-01 누르면 이동 · 선택 형태가 옮겨지고 이웃이 안 밀림 · 수는 글 안":
      async (t) => {
        await t.open({ theme: "web" })
        const xs = async () => {
          const out = []
          for (let i = 0; i < 7; i++) {
            const r = await t.rect(chip("live", i))
            out.push([r.x, r.w])
          }
          return out
        }
        const a = await xs()
        t.eq(
          await t.$(chip("live", 1)).textContent(),
          "승인 대기 5",
          "수는 글 안"
        )
        t.eq(await t.$(chip("live", 0)).textContent(), "전체 1,312", "쉼표")
        t.eq(await t.$(chip("live", 2)).textContent(), "출고 준비 0", "수 0")
        await t.$(chip("live", 1)).click()
        await t.page.waitForURL(/state=wait/)
        await t.wait(200)
        await t.page.mouse.move(0, 0)
        // 글자 배열의 반올림(0.1 아래) 말고는 밀리지 않는다
        for (const [i, [bx, bw]] of (await xs()).entries()) {
          t.near(bx, a[i][0], 0.3, `이웃 ${i} 위치`)
          t.near(bw, a[i][1], 0.3, `이웃 ${i} 너비`)
        }
        t.eq(
          await t.css(chip("live", 1), "background-color"),
          await t.token("@live", "accent-soft"),
          "바탕 — 옅은 강조(결정 155)"
        )
        t.eq(
          await t.css(chip("live", 1), "border-top-color"),
          await t.token("@live", "accent"),
          "선 — 강조(결정 155)"
        )
        t.eq(await t.css(chip("live", 1), "font-weight"), "600", "굵기")
        t.eq(await t.css(chip("live", 0), "font-weight"), "400", "앞 것")
      },
    "UC-38-02 링크마다 Tab · 방향키는 안 옮김 · Enter로 이동": async (t) => {
      await t.open()
      await t.$(chip("live", 0)).focus()
      await t.page.keyboard.press("ArrowRight")
      t.ok(await isFocus(t, chip("live", 0)), "방향키")
      await tab(t)
      t.ok(await isFocus(t, chip("live", 1)), "Tab")
      await t.page.keyboard.press("Enter")
      await t.page.waitForURL(/state=wait/)
    },
    "UC-38-03 nav 이름 · 지금 것만 aria-current=page · 이름에 수 · 겹친 글은 안 읽힘":
      async (t) => {
        await t.open()
        const a = await t.aria("@live")
        t.ok(/navigation "주문 상태"/.test(a), "nav")
        t.ok(/link "승인 대기 5"/.test(a), `이름 ${a}`)
        t.eq(
          await t.page
            .locator('[data-testid="live"] [aria-current]')
            .evaluateAll((e) => e.map((n) => n.getAttribute("aria-current"))),
          ["page"],
          "지금 것"
        )
      },
    "UC-38-04 보던 위치에 머문다": async (t) => {
      await t.open()
      await t.page.evaluate(() => window.scrollTo(0, 500))
      await t.wait(100)
      const y = await t.page.evaluate(() => window.scrollY)
      await t.page
        .locator(chip("live", 3).split(" >> ")[0])
        .nth(3)
        .evaluate((el) => el.click())
      await t.page.waitForURL(/state=ship/)
      await t.wait(400)
      t.eq(await t.page.evaluate(() => window.scrollY), y, "스크롤")
    },
    "UC-38-05 자바스크립트 없이 이동": noJs(async (t) => {
      // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
      await t.page.goto(`${t.base}/parts/status-tabs`)
      await t.page
        .locator('[data-testid="live"] a', { hasText: "배송 중" })
        .click()
      await t.page.waitForURL(/state=ship/)
      t.eq(
        await t.page.locator('[data-testid="now"]').textContent(),
        "ship",
        "선택"
      )
    }),
    "UC-38-05 새 탭 열기(플랫폼 키) — 원래 탭은 그대로": async (t) => {
      await t.open()
      // 새 탭이 생기고 그 주소로 가기 시작할 때까지(다 받기는 검사하지 않음 — 36 UC-36-06과 같음). 시각 한도로 끊지 않는다
      const wait = t.page
        .context()
        .waitForEvent("page", { timeout: NEW_TAB_TIMEOUT })
      await t.$(chip("live", 3)).click({ modifiers: ["ControlOrMeta"] })
      const p = await wait
      await p.waitForURL(/state=ship/, {
        waitUntil: "commit",
        timeout: NEW_TAB_TIMEOUT,
      })
      t.ok(!/state=/.test(t.page.url()), "원래 탭")
      await p.close()
    },
    "05 70-7 거르기는 기록을 더하지 않는다 — 뒤로는 목록 앞 화면": async (
      t
    ) => {
      // 미리 받기가 없는 앞 화면
      // 하이드레이션 전: 앞 화면(기록 한 항목)만 만든다 — 다음 줄에서 이 페이지를 다시 연다
      await t.page.goto(`${t.base}/icon.svg`)
      await t.open()
      const before = await t.page.evaluate(() => history.length)
      for (const [i, u] of [
        [3, /state=ship/],
        [1, /state=wait/],
      ]) {
        await t.$(chip("live", i)).click()
        await t.page.waitForURL(u)
      }
      await t.wait(200)
      t.eq(await t.page.evaluate(() => history.length), before, "기록 수")
      await t.page.goBack()
      t.eq(new URL(t.page.url()).pathname, "/icon.svg", "뒤로")
    },
    "UC-38-06 뒤로 · 새로고침 — 선택이 주소와 맞음(기록을 더하는 패턴)": async (
      t
    ) => {
      await t.open({ history: "push" })
      const now = () =>
        t.page
          .locator('[data-testid="live"] [aria-current="page"]')
          .textContent()
      await t.$(chip("live", 3)).click()
      await t.page.waitForURL(/state=ship/)
      await t.$(chip("live", 0)).click()
      await t.page.waitForURL(/status-tabs\?history=push$/)
      await t.page.goBack()
      await t.page.waitForURL(/state=ship/)
      await t.wait(200)
      t.eq(await now(), "배송 중 12", "뒤로")
      await t.page.reload()
      t.eq(await now(), "배송 중 12", "새로고침")
    },
    "UC-38-07 빠르게 이어 누르면 마지막 것": async (t) => {
      await t.open()
      await t.page.evaluate(() => {
        const a = document.querySelectorAll('[data-testid="live"] a')
        a[1].click()
        a[4].click()
      })
      await t.page.waitForURL(/state=done/)
      await t.wait(400)
      t.eq(
        await t.page
          .locator('[data-testid="live"] [aria-current="page"]')
          .textContent(),
        "배송 완료 840",
        "선택"
      )
    },
    "UC-38-08 360 · 320 — 다음 줄로 · 넘침 0 · 높이 24": async (t) => {
      await noOverflow(t)
      t.ok(
        (await t.rect(chip("live", 6))).y > (await t.rect(chip("live", 0))).y,
        "다음 줄"
      )
      t.ok((await t.rect(chip("live", 6))).h >= 24, "24")
    },
    "UC-38-09 평소 선 lite · 바탕 surface · 올림 hover · 포커스 2": async (
      t
    ) => {
      await t.open({ theme: "web" })
      t.eq(
        await t.css(chip("live", 1), "border-top-color"),
        await t.token("@live", "lite"),
        "선"
      )
      t.eq(
        await t.css(chip("live", 1), "background-color"),
        await t.token("@live", "surface"),
        "바탕"
      )
      const a = await t.rect(chip("live", 1))
      await t.$(chip("live", 1)).hover()
      t.eq(
        await t.css(chip("live", 1), "background-color"),
        await t.token("@live", "hover"),
        "올림"
      )
      t.eq((await t.rect(chip("live", 1))).w, a.w, "크기")
      await t.$(chip("live", 0)).focus()
      await tab(t)
      t.eq(await t.css(chip("live", 1), "outline-width"), "2px", "고리")
      t.eq(await t.css(chip("live", 1), "outline-offset"), "2px", "띄움")
    },
    "UC-38-10 단위 그룹과 기간 그룹 사이에 세로 구분선(95)": async (t) => {
      await t.open()
      const [u, d, p] = await t
        .$("@groups")
        .evaluate((el) =>
          [...el.children].map((c) => [
            c.getAttribute("data-testid"),
            c.getBoundingClientRect().toJSON(),
          ])
        )
      t.eq([u[0], d[0], p[0]], ["g-unit", "g-divider", "g-period"], "차례")
      t.eq([d[1].width, d[1].height], [1, 16], "선 1 × 16")
      t.ok(d[1].left >= u[1].right && d[1].right <= p[1].left, "두 그룹 사이")
      t.near(
        d[1].top + d[1].height / 2,
        u[1].top + u[1].height / 2,
        1,
        "세로 가운데"
      )
      t.eq(
        await t.css("@g-divider", "border-left-color"),
        await t.token("@g-divider", "border"),
        "색 border"
      )
      t.eq(await t.$("@g-divider").getAttribute("role"), "none", "읽지 않음")
    },
    "UC-38-11 지금 것 없음 · 0개는 안 그림": async (t) => {
      await t.open()
      t.eq(
        await t.page
          .locator('[data-testid="nocurrent"] [aria-current]')
          .count(),
        0,
        "없음"
      )
      t.eq(await t.page.locator('[data-testid="empty"] nav').count(), 0, "0개")
    },
    "UC-38-12 밀도 — 높이 24(37과 같음 · 결정 155) · 글 x": async (t) => {
      for (const [d] of DENS) {
        await t.open({ density: d })
        await idle(t)
        t.eq((await t.rect(chip("live"))).h, 24, d)
        t.eq(
          await t.css(chip("live"), "font-size"),
          d === "compact" ? "12px" : "14px",
          d
        )
      }
    },
    "UC-38-13 한 줄(wrap={false}) — 줄을 안 바꿈 · 바 높이 안 · 제 안 가로 스크롤 · Tab으로 끝 칩까지 — 가려지지 않음(WCAG 2.4.11 AA) · 위아래 포커스 테두리가 안 잘림(D10 F3)":
      async (t) => {
        for (const w of [360, 1280]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          const bar = await t.rect('[data-testid="bar"]')
          const nav = await t.rect('[data-testid="oneline"]')
          const ys = []
          for (let i = 0; i < 7; i++)
            ys.push((await t.rect(chip("oneline", i))).y)
          t.ok(
            ys.every((y) => Math.abs(y - ys[0]) < 0.5),
            `${w} 한 줄 ${ys}`
          )
          t.ok(
            nav.y >= bar.y - 0.5 && nav.y + nav.h <= bar.y + bar.h + 0.5,
            `${w} 바 안 nav ${nav.y}–${nav.y + nav.h} · 바 ${bar.y}–${bar.y + bar.h}`
          )
          const row = '[data-testid="oneline"] .kui-chip-row'
          const [sw, cw] = await t
            .$(row)
            .evaluate((e) => [e.scrollWidth, e.clientWidth])
          t.ok(sw > cw, `${w} 제 안 스크롤 ${sw} > ${cw}`)
          t.eq(await t.overflow(), 0, `${w} 페이지 넘침`)
          // Tab으로 끝 칩까지 — 가로는 일부라도 보임(WCAG 2.4.11 AA 「모두 가려지지 않음」 — Chromium · Firefox는 일부 보이면 스크롤하지 않음 · 모두 보임은 2.4.12 AAA) ·
          // 위아래는 둘레 4(테두리 2 + 떨어짐 2)가 칩 줄 안(스크롤 컨테이너가 세로도 자름)
          const box0 = await t
            .$(row)
            .evaluate((e) => e.getBoundingClientRect().left + e.clientWidth)
          t.ok(
            (await t.rect(chip("oneline", 6))).x >= box0,
            `${w} 처음엔 끝 칩이 가려짐(Tab이 옮기는지 재는 전제)`
          )
          await t.$(chip("oneline", 0)).focus()
          for (let i = 1; i < 7; i++) await tab(t)
          t.ok(await isFocus(t, chip("oneline", 6)), `${w} 끝 칩 포커스`)
          // 포커스가 건 칩 줄 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪)
          await t.still(":focus", { frames: 3 })
          const box = await t.$(row).evaluate((e) => {
            const r = e.getBoundingClientRect()
            return {
              l: r.left,
              r: r.left + e.clientWidth,
              t: r.top,
              b: r.top + e.clientHeight,
            }
          })
          const c = await t.rect(chip("oneline", 6))
          t.ok(
            Math.min(c.x + c.w, box.r) - Math.max(c.x, box.l) > 1,
            `${w} 끝 칩이 보임 칩 ${c.x}–${c.x + c.w} · 칩 줄 ${box.l}–${box.r}`
          )
          t.ok(
            c.y - 4 >= box.t - 0.5 && c.y + c.h + 4 <= box.b + 0.5,
            `${w} 위아래 포커스 테두리 칩 ${c.y}–${c.y + c.h} · 칩 줄 ${box.t}–${box.b}`
          )
        }
      },
    "UC-38-12 강제 색상 — 지금 것 2px · 높이 그대로": forced(async (t) => {
      await t.open()
      t.eq(await t.css(chip("live", 0), "border-top-width"), "2px", "지금")
      t.eq(await t.css(chip("live", 1), "border-top-width"), "1px", "평소")
      t.eq((await t.rect(chip("live", 0))).h, 24, "높이")
    }),
  },
}

export default [segmented, filterChips, tabs]
