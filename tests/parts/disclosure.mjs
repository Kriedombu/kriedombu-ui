// 51 Disclosure · DisclosureGroup · LatestFold — 명세 40의 시험 줄과 유즈케이스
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
      "UC-51-01 line — 누르면 펼침 · 꺾쇠 반 바퀴 0.15초 · 다시 누르면 접힘 · 머리 최소 높이":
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
      "UC-51-02 · 03 Tab 머리마다 · Enter 펼침 · Space 접음 · 접힌 내용엔 초점이 가지 않음":
        async (t) => {
          await t.open()
          const spec = trig(t, "line", "상품 정보")
          await spec.focus()
          await tab(t)
          t.eq(
            await t.page.evaluate(() => document.activeElement.textContent),
            "배송배송 안내",
            "접힌 내용 건너 다음 머리"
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
      "UC-51-04 제목 안의 단추 · aria-expanded · aria-controls": async (t) => {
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
      "UC-51-05 · 06 · D-09 공지 — 「공지 펼치기 / 공지 접기」 · 최신은 링크 · 단추 폭 같음 · 목록에서 최신을 뺌 · 0개면 최신만":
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
          t.eq((await c.boundingBox()).width, w0, "폭 같음")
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
      "card — 머리 48 · 카드 사이 8 · 답 위 선 · 올림 row-hover · 초점 안쪽 · 조절됨 · 비활성":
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
      "UC-51-11 · 05 40-7 collapseBelow — 768은 단추 없이 펼침 · 767은 붙은 뒤 접힘 · 넘나들면 사람이 바꾼 상태":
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
            "768 단추 없음"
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
            "넓히면 단추 없음"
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
      "UC-51-13 긴 제목 · 표 칸 안 · 줄 목록 안 — 360 · 320 넘침 0 · 꺾쇠는 남음":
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
      "UC-51-14 비활성 0.5 · 눌러도 안 열림 · 인쇄에서 펼침 단추 숨김": async (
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
      "UC-51-14 움직임 줄이기 — 꺾쇠가 바로": reduced(async (t) => {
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
