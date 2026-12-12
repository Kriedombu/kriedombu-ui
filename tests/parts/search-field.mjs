// 19 SearchField — 명세 19의 테스트와 유즈케이스 UC-19(종류 선택 UC-19-08 — 31 Select)
import { DENSITIES, beforeHydration } from "../input-tools.mjs"
import { CLOCK_T0, WAIT_MS } from "../lib.mjs"

const input = (t, id) =>
  t.page.locator(`[data-testid="${id}"] input[type="search"]`)
const go = (t, id) => t.page.locator(`[data-testid="${id}"] .kui-search-go`)
const clear = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-search-clear`)
const log = (t, id) => t.$(`@${id}-log`).textContent()
const kind = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-select-trigger`)
/** 종류를 클릭으로 고른다 */
const pick = async (t, id, label) => {
  await kind(t, id).click()
  // 시계를 멈추면 닫힌 패널이 사라지는 모션이 끝나지 않는다 — 막 연 패널(마지막)에서 고른다
  await t.page.getByRole("option", { name: label, exact: true }).last().click()
}
/** 조건이 맞을 때까지 본다(바쁜 기계에서 시각에 매이지 않게 — 쥔 시계에서는 알림 뒤 React가 그리기를 기다림) */
const until = async (t, get, want, what) => {
  const end = Date.now() + WAIT_MS
  let v = await get()
  while (v !== want && Date.now() < end) {
    await t.wait(30)
    v = await get()
  }
  t.eq(v, want, what)
}
/** 알림 글이 want가 될 때까지 */
const logged = (t, id, want, what) => until(t, () => log(t, id), want, what)
const active = (loc) => loc.evaluate((x) => x === document.activeElement)
/** 조합 사건을 흉내 낸다(세 엔진 같은 길) */
const compose = (loc, text, end = false) =>
  loc.evaluate(
    (el, [v, e]) => {
      el.focus()
      if (!el.dataset.composing) {
        el.dataset.composing = "1"
        el.dispatchEvent(
          new CompositionEvent("compositionstart", { bubbles: true })
        )
      }
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value"
      ).set.call(el, v)
      el.dispatchEvent(
        new InputEvent("input", {
          bubbles: true,
          isComposing: !e,
          inputType: "insertCompositionText",
        })
      )
      if (e) {
        delete el.dataset.composing
        el.dispatchEvent(
          new CompositionEvent("compositionend", { bubbles: true, data: v })
        )
      }
    },
    [text, end]
  )

export default {
  slug: "search-field",
  tests: {
    "UC-19-01 멈춘 뒤 0.3초에 한 번 · 앞에서는 0회 · 결과 글은 polite 라이브 리전":
      async (t) => {
        // 디바운스 300은 앱의 setTimeout — 쥔 시계로 옮긴다(실제 시간으로 측정하면 부하에서 「0.3초 앞」을 지나 읽거나 0.45초 안에 알림이 오지 않는다)
        await t.openHeld()
        await input(t, "leading").focus()
        await t.type("감귤")
        await t.tick(200)
        t.eq(await log(t, "leading"), "", "0.3초 앞")
        await t.tick(300)
        await logged(t, "leading", "「감귤」", "한 번")
        await t.tick(400)
        t.eq(await log(t, "leading"), "「감귤」", "더 부르지 않음")
        const live = t.$('[data-testid="list"] .kui-search-result')
        t.eq(await live.getAttribute("aria-live"), "polite", "live")
        t.eq(await live.textContent(), "5개", "처음")
        await input(t, "list").fill("박스")
        await t.tick(450)
        await until(t, () => live.textContent(), "2개", "결과 글")
        t.eq(await t.page.locator('[data-testid="rows"] li').count(), 2, "목록")
        await input(t, "list").fill("없는 것")
        await t.tick(450)
        await until(
          t,
          () => live.textContent(),
          "일치하는 상품이 없습니다",
          "빈 결과"
        )
        await clear(t, "list").click()
        t.eq(await live.textContent(), "5개", "삭제하면 바로")
      },
    "0.3초 앞뒤(가짜 시계) — 299에는 0회, 300에는 1회": async (t) => {
      await t.page.clock.install({ time: new Date("2026-11-26T00:00:00Z") })
      await t.open()
      await t.page.clock.pauseAt(new Date("2026-11-26T01:00:00Z"))
      await input(t, "leading").focus()
      await t.type("감")
      await t.tick(299)
      t.eq(await log(t, "leading"), "", "299")
      await t.tick(2)
      t.eq(await log(t, "leading"), "「감」", "300")
    },
    "UC-19-02 조합 중 「박ㅅ」에 알림 · 끝나면 「박스」 · 조합을 끝내는 Enter는 부르지 않음":
      async (t) => {
        // 디바운스 300 — 쥔 시계로(실제 0.45초 뒤 한 번 읽으면 부하에서 알림 앞을 읽는다)
        await t.openHeld()
        const el = input(t, "leading")
        await compose(el, "박ㅅ")
        await t.tick(450)
        await logged(t, "leading", "「박ㅅ」", "조합 중")
        await compose(el, "박스")
        const prevented = await el.evaluate((x) => {
          const e = new KeyboardEvent("keydown", {
            key: "Enter",
            bubbles: true,
            cancelable: true,
            isComposing: true,
          })
          x.dispatchEvent(e)
          return e.defaultPrevented
        })
        t.ok(prevented, "조합 중 Enter는 폼을 내지 않음")
        t.eq(await log(t, "leading"), "「박ㅅ」", "Enter로 부르지 않음")
        await compose(el, "박스", true)
        await t.tick(450)
        await logged(t, "leading", "「박ㅅ」「박스」", "끝")
        t.eq(await el.inputValue(), "박스", "글이 겹치지 않음")
        if (t.engine !== "chromium") return
        // 실제 IME
        await t.openHeld()
        await input(t, "leading").focus()
        const cdp = await t.page.context().newCDPSession(t.page)
        for (const s of ["ㅂ", "바", "박", "박ㅅ"])
          await cdp.send("Input.imeSetComposition", {
            text: s,
            selectionStart: s.length,
            selectionEnd: s.length,
          })
        await t.tick(450)
        await logged(t, "leading", "「박ㅅ」", "실제 조합")
        await cdp.send("Input.insertText", { text: "박스" })
        await t.tick(450)
        await logged(t, "leading", "「박ㅅ」「박스」", "실제 확정")
      },
    "조합 중 Esc는 입력기의 것 — 비우지 않음(05 20-23)": async (t) => {
      await t.open()
      const el = input(t, "leading")
      await compose(el, "박ㅅ")
      await el.evaluate((x) =>
        x.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
            isComposing: true,
          })
        )
      )
      await t.wait(50)
      t.eq(await el.inputValue(), "박ㅅ", "남음")
      // 조합 중임을 키 사건에 적지 않는 엔진(웹킷의 차례)
      await el.evaluate((x) =>
        x.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
          })
        )
      )
      await t.wait(50)
      t.eq(await el.inputValue(), "박ㅅ", "사건에 적히지 않아도 남음")
    },
    "UC-19-03 Enter는 기다리던 것을 지금 · 같은 값은 한 번": async (t) => {
      await t.open()
      await input(t, "leading").focus()
      await t.type("감귤")
      await t.page.keyboard.press("Enter")
      t.eq(await log(t, "leading"), "「감귤」", "지금")
      await t.page.keyboard.press("Enter")
      await go(t, "leading").click()
      await t.wait(450)
      t.eq(await log(t, "leading"), "「감귤」", "한 번")
    },
    "UC-19-04 삭제 — 24 × 24 · 바로 알림 · 위치 그대로 · 포커스는 필드 · 글이 없으면 안 보임":
      async (t) => {
        for (const id of ["leading", "inside"]) {
          // 디바운스 300 — 쥔 시계로(알림이 온 뒤에 지우고, 지운 뒤에는 시계를 옮기지 않아 「바로」가 디바운스가 아님을 본다)
          await t.openHeld()
          const w = (await input(t, id).boundingBox()).width
          t.eq(
            await clear(t, id).evaluate((x) => getComputedStyle(x).visibility),
            "hidden",
            `${id} 빈 필드`
          )
          await input(t, id).fill("감귤")
          await t.tick(450)
          await logged(t, id, "「감귤」", `${id} 알림`)
          const b = await clear(t, id).boundingBox()
          t.eq([b.width, b.height], [24, 24], `${id} 24`)
          t.eq((await input(t, id).boundingBox()).width, w, `${id} 너비`)
          t.eq(
            await clear(t, id).getAttribute("aria-label"),
            "검색어 삭제",
            "이름"
          )
          await clear(t, id).click()
          await logged(t, id, "「감귤」「」", `${id} 바로`)
          t.eq(await input(t, id).inputValue(), "", `${id} 비움`)
          t.ok(await active(input(t, id)), `${id} 포커스`)
          t.eq((await input(t, id).boundingBox()).width, w, `${id} 위치`)
          await t.tick(400)
          t.eq(await log(t, id), "「감귤」「」", `${id} 더 부르지 않음`)
        }
      },
    "UC-19-05 Esc — 글이 있으면 비우고 바로, 비었으면 다이얼로그의 Esc로":
      async (t) => {
        // 디바운스 300 — 쥔 시계로(Esc 뒤에는 시계를 옮기지 않는다 — 「바로」)
        await t.openHeld()
        await input(t, "esc").fill("감귤")
        await t.tick(450)
        await logged(t, "esc", "「감귤」", "알림")
        await input(t, "esc").press("Escape")
        await logged(t, "esc", "「감귤」「」", "비우고 알림")
        t.eq(await t.$("@esc-count").textContent(), "0", "다이얼로그는 그대로")
        await input(t, "esc").press("Escape")
        await t.wait(40)
        t.eq(await t.$("@esc-count").textContent(), "1", "다이얼로그의 Esc")
      },
    "UC-19-06 앞뒤 빈칸을 뗌 · 빈칸만은 알리지 않음 · 긴 글이 버튼을 덮지 않음":
      async (t) => {
        // 디바운스 300 — 쥔 시계로
        await t.openHeld()
        await input(t, "leading").fill("   ")
        await t.tick(450)
        t.eq(await log(t, "leading"), "", "빈칸만")
        await input(t, "leading").fill("  감귤  ")
        await t.tick(450)
        await logged(t, "leading", "「감귤」", "뗌")
        for (const id of ["long", "long-in"]) {
          const i = await input(t, id).boundingBox()
          const c = await clear(t, id).boundingBox()
          t.ok(i.x + i.width <= c.x + 0.5, `${id} 덮지 않음`)
        }
      },
    "UC-19-07 치는 중 밖 값이 바뀌어도 글이 남고, 포커스가 없으면 바뀜": async (
      t
    ) => {
      await t.open()
      await input(t, "outer").fill("감귤")
      await input(t, "outer").focus()
      await t.$("@set-outer").evaluate((b) => b.click())
      await t.wait(60)
      t.eq(await input(t, "outer").inputValue(), "감귤", "치는 중")
      await t.open()
      t.eq(await input(t, "outer").inputValue(), "박스", "처음")
      await t.$("@set-outer").click()
      await t.wait(60)
      t.eq(await input(t, "outer").inputValue(), "봉투", "포커스 없음")
    },
    "UC-19-08 종류 — 기본 「전체」 · 이름 · 고른 행 체크 · 글이 비면 종류만":
      async (t) => {
        await t.open()
        t.eq((await kind(t, "kind").textContent()).trim(), "전체", "기본")
        const s = t.page.getByRole("search", {
          name: "상품 검색 종류",
          exact: true,
        })
        t.eq(
          await s.getByRole("button", { name: /검색 종류/ }).count(),
          1,
          "종류 버튼 이름"
        )
        await kind(t, "kind").click()
        const all = t.page.getByRole("option", { name: "전체", exact: true })
        t.eq(await all.getAttribute("aria-selected"), "true", "고른 행")
        t.eq(
          await all
            .locator(".kui-option-check")
            .evaluate((x) => getComputedStyle(x).visibility),
          "visible",
          "체크"
        )
        await t.page
          .getByRole("option", { name: "상품명", exact: true })
          .click()
        await until(t, () => t.$("@kind-kinds").textContent(), "[name]", "종류")
        await t.wait(450)
        t.eq(await log(t, "kind"), "", "글이 비면 알리지 않음")
        t.eq((await kind(t, "kind").textContent()).trim(), "상품명", "보임")
        await input(t, "kind").fill("감귤")
        await input(t, "kind").press("Enter")
        t.eq(await log(t, "kind"), "「감귤/name」", "Enter는 고른 종류로")
      },
    "UC-19-08 종류를 바꾸면 기다리던 것을 버리고 바로 — 늦은 알림이 덮지 않음(가짜 시계)":
      async (t) => {
        await t.page.clock.install({ time: new Date("2026-11-26T00:00:00Z") })
        await t.open()
        await t.page.clock.pauseAt(new Date("2026-11-26T01:00:00Z"))
        await input(t, "kind").focus()
        await t.type("감귤")
        await t.tick(100)
        t.eq(await log(t, "kind"), "", "기다리는 중")
        await pick(t, "kind", "상품 코드")
        await until(t, () => log(t, "kind"), "「감귤/code」", "바로")
        t.eq(await t.$("@kind-kinds").textContent(), "[code]", "종류 알림")
        await t.tick(1000)
        t.eq(await log(t, "kind"), "「감귤/code」", "기다리던 것은 버림")
        await input(t, "kind").press("Enter")
        t.eq(await log(t, "kind"), "「감귤/code」", "같은 값은 한 번")
      },
    "UC-19-08 필드가 비어도 걸린 검색어가 있으면 종류를 바꿀 때 알림 · 버튼으로만이면 종류만":
      async (t) => {
        // 비운 글의 0.3초 알림이 먼저 가지 않게 시계를 멈춘다
        await t.page.clock.install({ time: new Date("2026-11-26T00:00:00Z") })
        await t.open()
        await t.page.clock.pauseAt(new Date("2026-11-26T01:00:00Z"))
        await input(t, "kind-set").fill("")
        await pick(t, "kind-set", "상품명")
        await until(t, () => log(t, "kind-set"), "「/name」", "걸린 것을 품")
        await t.tick(1000)
        t.eq(await log(t, "kind-set"), "「/name」", "한 번")
        await input(t, "kind-manual").fill("감귤")
        await pick(t, "kind-manual", "상품명")
        await until(
          t,
          () => t.$("@kind-manual-kinds").textContent(),
          "[name]",
          "종류"
        )
        await t.tick(1000)
        t.eq(await log(t, "kind-manual"), "", "알리지 않음")
        await go(t, "kind-manual").click()
        t.eq(await log(t, "kind-manual"), "「감귤/name」", "버튼은 새 종류로")
      },
    "UC-19-08 종류 — 최소 88 · 글 --x · 선 없음 · 오른쪽 separator · 높이 상자 안 · 비활성은 한 번 흐림":
      async (t) => {
        for (const [d, h] of [
          ["compact", 32],
          ["regular", 40],
          ["roomy", 48],
        ]) {
          await t.open({ theme: "web", density: d })
          const box = await t.rect('[data-testid="kind"] .kui-box')
          const k = await kind(t, "kind").boundingBox()
          t.ok(k.width >= 88, `${d} 최소 88 (${k.width})`)
          t.eq([k.x, k.y, k.height], [box.x + 1, box.y + 1, h - 2], `${d} 위치`)
          const sel = '[data-testid="kind"] .kui-select-trigger'
          t.eq(
            await t.css(sel, "font-size"),
            await t.page.evaluate(
              (s) =>
                getComputedStyle(document.querySelector(s)).getPropertyValue(
                  "--kui-x"
                ),
              sel
            ),
            `${d} 글 --x`
          )
          t.eq(
            [
              await t.css(sel, "border-top-width"),
              await t.css(sel, "border-left-width"),
              await t.css(sel, "border-right-width"),
              await t.css(sel, "border-right-color"),
            ],
            ["0px", "0px", "1px", await t.token("@kind", "separator")],
            `${d} 선`
          )
          const i = await input(t, "kind").boundingBox()
          t.eq(i.x, k.x + k.width, `${d} 글은 종류 바로 뒤`)
        }
        await t.open()
        t.eq(await t.css("@kind-disabled", "opacity"), "0.5", "루트 흐림")
        t.eq(
          await t.css('[data-testid="kind-disabled"] .kui-select', "opacity"),
          "1",
          "다시 흐리지 않음"
        )
        t.ok(await kind(t, "kind-disabled").isDisabled(), "종류 막힘")
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          const box = await t.rect('[data-testid="kind-long"] .kui-box')
          const g = await go(t, "kind-long").boundingBox()
          t.eq(g.x + g.width, box.right - 1, `${w} 돋보기가 상자 안`)
        }
      },
    "UC-19-09 Tab — 종류 → 글 → 돋보기 · 고리는 하나(종류 · 돋보기는 안쪽 -2)":
      async (t) => {
        await t.open({ theme: "web" })
        const tab = t.engine === "webkit" ? "Alt+Tab" : "Tab"
        await input(t, "kind").fill("감귤")
        await kind(t, "kind").focus()
        const ring = () =>
          t.css('[data-testid="kind"] .kui-box', "outline-style")
        await until(t, ring, "none", "종류에 포커스 — 상자 고리 없음")
        t.eq(
          [
            await t.css(
              '[data-testid="kind"] .kui-select-trigger',
              "outline-width"
            ),
            await t.css(
              '[data-testid="kind"] .kui-select-trigger',
              "outline-offset"
            ),
          ],
          ["2px", "-2px"],
          "종류 고리 안쪽"
        )
        await t.page.keyboard.press(tab)
        t.ok(await active(input(t, "kind")), "종류 → 글")
        await until(t, ring, "solid", "글 — 상자 고리")
        await t.page.keyboard.press(tab)
        t.ok(await active(go(t, "kind")), "글 → 돋보기(삭제는 건너뜀)")
        await until(t, ring, "none", "돋보기 — 상자 고리 없음")
      },
    "UC-19-09 Tab — 보이는 순서(leading 돋보기 → 글 / inside 글 → 돋보기) · 삭제는 건너뜀 · 고리":
      async (t) => {
        await t.open({ theme: "web" })
        const tab = t.engine === "webkit" ? "Alt+Tab" : "Tab"
        await input(t, "leading").fill("감귤")
        await go(t, "leading").focus()
        await t.page.keyboard.press(tab)
        t.ok(await active(input(t, "leading")), "돋보기 → 글")
        t.eq(
          [
            await t.css('[data-testid="leading"] .kui-box', "outline-width"),
            await t.css('[data-testid="leading"] .kui-box', "outline-offset"),
            await t.css(
              '[data-testid="leading"] .kui-input-inner',
              "outline-style"
            ),
          ],
          ["2px", "-1px", "none"],
          "고리는 상자 하나"
        )
        await input(t, "inside").fill("감귤")
        await t.page.keyboard.press(tab)
        t.ok(await active(go(t, "inside")), "글 → 돋보기(삭제는 건너뜀)")
        t.eq(
          await go(t, "inside").evaluate(
            (x) => getComputedStyle(x).outlineOffset
          ),
          "-2px",
          "돋보기 고리는 안쪽"
        )
      },
    "UC-19-10 영역과 필드의 이름 · 돋보기 「검색」": async (t) => {
      await t.open()
      for (const name of ["주문 검색", "거래처 검색"]) {
        const s = t.page.getByRole("search", { name, exact: true })
        t.eq(await s.count(), 1, `${name} 영역`)
        t.eq(
          await s.getByRole("searchbox", { name, exact: true }).count(),
          1,
          `${name} 필드`
        )
        t.eq(
          await s.getByRole("button", { name: "검색", exact: true }).count(),
          1,
          `${name} 돋보기`
        )
      }
      t.eq(
        await t.$('[data-testid="hidden"] [aria-live]').textContent(),
        "3개",
        "감춘 결과 글도 읽힘"
      )
    },
    "UC-19-11 isInstant=false — 기다려도 0회 · 누르면 1회 · 두 번 눌러도 1회 · 삭제는 바로":
      async (t) => {
        await t.open()
        await input(t, "manual").fill("감귤")
        await t.wait(1000)
        t.eq(await log(t, "manual"), "", "0회")
        // 시계무관: 같은 값은 한 번만 알린다(use-search-text same) — 두 번째 클릭이 언제 와도 1회
        await t.dbl(go(t, "manual"))
        t.eq(await log(t, "manual"), "「감귤」", "1회")
        await input(t, "manual").fill("박스")
        await input(t, "manual").press("Enter")
        t.eq(await log(t, "manual"), "「감귤」「박스」", "Enter")
        await clear(t, "manual").click()
        t.eq(await log(t, "manual"), "「감귤」「박스」「」", "삭제")
      },
    "UC-19-12 하이드레이션 전에 친 글이 남고 0.3초 뒤 알림(05 20-22)": async (
      t
    ) => {
      // 하이드레이션 직후 건 디바운스 300 — 쥔 시계로(페이지를 열기 전에 멈춘다 · 실제 0.7초 뒤 한 번 읽으면 부하에서 알림 앞을 읽는다)
      await t.page.clock.install({ time: new Date(CLOCK_T0) })
      await t.page.clock.pauseAt(new Date(Date.parse(CLOCK_T0) + 3_600_000))
      await beforeHydration(t, "search-field", async () => {
        await input(t, "early").focus()
        await t.type("감")
      })
      t.eq(await input(t, "early").inputValue(), "감", "글")
      await t.tick(300)
      await logged(t, "early", "「감」", "알림")
    },
    "UC-19-12 onSearch가 없으면 GET — 앞뒤 빈칸을 뗀 글과 숨은 필드가 포함됨":
      async (t) => {
        await t.open()
        await input(t, "get").fill("  감귤 ")
        await input(t, "get").press("Enter")
        await t.page.waitForURL("**/parts/button?**")
        t.eq(
          [...new URL(t.page.url()).searchParams].sort(),
          [
            ["q", "감귤"],
            ["sort", "new"],
          ],
          "주소"
        )
      },
    "UC-19-12 GET — 고른 종류가 숨은 필드 field로 포함되고 keep의 field는 빠짐":
      async (t) => {
        await t.open()
        await input(t, "get-kind").fill("감귤")
        await input(t, "get-kind").press("Enter")
        await t.page.waitForURL("**/parts/button?**")
        t.eq(
          [...new URL(t.page.url()).searchParams].sort(),
          [
            ["field", "code"],
            ["q", "감귤"],
            ["sort", "new"],
          ],
          "주소"
        )
      },
    "UC-19-12 자바스크립트가 꺼져도 GET으로 감": Object.assign(
      async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/search-field`, { waitUntil: "load" })
        await input(t, "get").fill("감귤")
        await input(t, "get").press("Enter")
        await t.page.waitForURL("**/parts/button?**")
        t.eq(new URL(t.page.url()).searchParams.get("q"), "감귤", "주소")
      },
      { context: { javaScriptEnabled: false } }
    ),
    "UC-19-13 높이 · 왼쪽 돋보기 위치 · 24 · 360 · 320 넘침 0 · 올림": async (
      t
    ) => {
      for (const [d, h, px] of [
        ["compact", 32, 8],
        ["regular", 40, 12],
        ["roomy", 48, 12],
      ]) {
        await t.open({ theme: "web", density: d })
        for (const id of ["leading", "inside"]) {
          const box = await t.rect(`[data-testid="${id}"] .kui-box`)
          t.eq(box.h, h, `${d} ${id} 높이`)
          const g = await go(t, id).boundingBox()
          if (id === "leading") {
            t.eq([g.width, g.height], [24, 24], `${d} 돋보기 24`)
            t.eq(g.x - box.x - 1, px - 4, `${d} 돋보기 위치`)
            const i = await input(t, id).evaluate(
              (x) =>
                x.getBoundingClientRect().left +
                parseFloat(getComputedStyle(x).paddingLeft)
            )
            t.eq(i - box.x - 1, px + 24, `${d} 글 시작`)
          } else {
            t.eq([g.width, g.height], [h, h - 2], `${d} 안쪽 돋보기`)
            t.eq(g.x + g.width, box.right - 1, `${d} 오른쪽 끝`)
          }
        }
      }
      for (const w of [360, 320])
        for (const density of DENSITIES) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open({ density })
          t.eq(await t.overflow(), 0, `${w} ${density} 넘침`)
        }
      await t.page.setViewportSize({ width: 1280, height: 900 })
      await t.open({ theme: "web" })
      await t.$('[data-testid="leading"] .kui-box').hover()
      t.eq(
        await t.css('[data-testid="leading"] .kui-box', "border-top-color"),
        await t.token("@leading", "muted"),
        "올림"
      )
      t.eq(
        await t.css('[data-testid="leading"] .kui-box', "background-color"),
        await t.token("@leading", "surface"),
        "올림 바탕 그대로"
      )
    },
    "비활성 — 0.5 · 필드 · 삭제 · 돋보기 모두 안 눌림": async (t) => {
      await t.open()
      for (const id of ["disabled", "disabled-in"]) {
        t.eq(await t.css(`@${id}`, "opacity"), "0.5", `${id} 흐림`)
        t.ok(await input(t, id).isDisabled(), `${id} 필드`)
        t.ok(await go(t, id).isDisabled(), `${id} 돋보기`)
        await clear(t, id).click({ force: true })
        t.eq(await input(t, id).inputValue(), "감귤", `${id} 삭제`)
        t.eq(await log(t, id), "", `${id} 알림`)
      }
    },
    "강제 색상에서 아이콘이 보임": Object.assign(
      async (t) => {
        if (t.engine === "webkit") return
        await t.open()
        t.eq(
          await go(t, "leading").evaluate((x) => {
            const s = getComputedStyle(x)
            return s.color !== s.backgroundColor
          }),
          true,
          "돋보기"
        )
      },
      { context: { forcedColors: "active" } }
    ),
  },
}
