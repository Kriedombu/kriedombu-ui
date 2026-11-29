// 91 Rail — 명세 40의 시험 줄 · 유즈케이스 UC-91 · 05 40-8 · 40-21
const q = (id, s = "") => `[data-testid="${id}"] ${s}`
const list = (id) => q(id, '[data-slot="rail-list"]')
const dots = (t, id) => t.page.locator(q(id, ".kui-rail-dot"))
const current = (t, id) =>
  dots(t, id).evaluateAll((els) =>
    els.findIndex((el) => el.getAttribute("aria-current") === "true")
  )
/** 스크롤이 멈출 때까지 지켜본다 — 공용 t.settledScroll(그림 틀 여섯 동안 같을 때 · 부드러운 굴림 · 붙임까지 · 5초 넘으면 빨강) */
const settle = (t, id) => t.settledScroll(list(id), { frames: 6 })
const scroll = (t, id) => t.$(list(id)).evaluate((el) => el.scrollLeft)

export default [
  {
    slug: "rail",
    tests: {
      "UC-91-01 열두 장 — 칸 160 · 사이 16 · 아래 8 · 첫 화면에서 이전 aria-disabled · 점":
        async (t) => {
          await t.open()
          const items = t.page.locator(q("r12", ".kui-rail-item"))
          t.eq((await items.nth(0).boundingBox()).width, 160, "칸 폭")
          const [a, b] = [
            await items.nth(0).boundingBox(),
            await items.nth(1).boundingBox(),
          ]
          t.eq(b.x - (a.x + a.width), 16, "사이")
          t.eq(await t.css(list("r12"), "padding-bottom"), "8px", "아래")
          t.eq(
            await t
              .$(q("r12", '[data-slot="rail-prev"]'))
              .getAttribute("aria-disabled"),
            "true",
            "이전 막힘"
          )
          t.eq(
            await t
              .$(q("r12", '[data-slot="rail-next"]'))
              .getAttribute("aria-disabled"),
            null,
            "다음 열림"
          )
          t.ok((await dots(t, "r12").count()) > 1, "점")
          t.eq(await current(t, "r12"), 0, "지금 점")
        },
      "UC-91-02 다음 — 한 화면씩 · 지금 점 16 foreground · 나머지 6 muted":
        async (t) => {
          await t.open()
          const w = await t
            .$(list("r12"))
            .evaluate((el) =>
              Math.min(el.clientWidth, el.scrollWidth - el.clientWidth)
            )
          await t.$(q("r12", '[data-slot="rail-next"]')).click()
          await settle(t, "r12")
          t.near(await scroll(t, "r12"), w, 2, "한 화면")
          t.eq(await current(t, "r12"), 1, "점 옮김")
          const mark = (i) =>
            dots(t, "r12")
              .nth(i)
              .locator(".kui-rail-mark")
              .evaluate((el) => [
                el.getBoundingClientRect().width,
                getComputedStyle(el).backgroundColor,
              ])
          await t.page.waitForTimeout(250)
          const [on, off] = [await mark(1), await mark(0)]
          t.eq(on, [16, await t.token("@r12", "foreground")], "지금 점")
          t.eq(off, [6, await t.token("@r12", "muted")], "나머지 점")
        },
      "UC-91-03 끝에 닿으면 다음이 aria-disabled · 초점은 그 단추에": async (
        t
      ) => {
        await t.open()
        const next = t.$(q("r12", '[data-slot="rail-next"]'))
        await next.focus()
        for (let i = 0; i < 12; i++) {
          if ((await next.getAttribute("aria-disabled")) === "true") break
          await t.page.keyboard.press("Enter")
          await settle(t, "r12")
        }
        t.eq(await next.getAttribute("aria-disabled"), "true", "끝")
        t.eq(
          await t.page.evaluate(() => document.activeElement.dataset.slot),
          "rail-next",
          "초점 남음"
        )
        await t.page.keyboard.press("Enter")
        t.eq(
          await t.page.evaluate(() => document.activeElement.dataset.slot),
          "rail-next",
          "끝에서 눌러도 남음"
        )
      },
      "UC-91-04 Tab 단추 → 줄 → 카드 · 줄에서 → 스크롤 · 줄에 고리": async (
        t
      ) => {
        await t.open()
        await t.$(q("r12", '[data-slot="rail-next"]')).focus()
        await t.page.keyboard.press("Tab")
        t.eq(
          await t.page.evaluate(() => document.activeElement.dataset.slot),
          "rail-list",
          "줄"
        )
        t.eq(await t.css(list("r12"), "outline-style"), "solid", "고리")
        await t.page.keyboard.press("ArrowRight")
        await settle(t, "r12")
        t.ok((await scroll(t, "r12")) > 0, "→ 스크롤")
        // 웹킷은 기본 설정에서 Tab이 링크에 서지 않는다(사파리 「Tab으로 각 항목 강조」 꺼짐) — 카드 링크가 차례에서 빠지지 않았는지만 본다
        if (t.engine === "webkit") {
          t.eq(
            await t.$(q("r12", 'a[href="#card-0"]')).getAttribute("tabindex"),
            null,
            "카드 링크가 차례에 있음"
          )
          return
        }
        await t.page.keyboard.press("Tab")
        t.eq(
          await t.page.evaluate(() =>
            document.activeElement.getAttribute("href")
          ),
          "#card-0",
          "카드"
        )
      },
      "UC-91-05 이름 — 제목 이전 · 다음 · 「n페이지 보기」 · 「제목 페이지」 · 글 아닌 제목은 「슬라이드」":
        async (t) => {
          await t.open()
          const label = (s) => t.$(s).getAttribute("aria-label")
          t.eq(
            await label(q("r12", '[data-slot="rail-prev"]')),
            "추천 상품 이전",
            "이전"
          )
          t.eq(
            await label(q("r12", '[data-slot="rail-next"]')),
            "추천 상품 다음",
            "다음"
          )
          t.eq(
            await label(q("r12", '[data-slot="rail-dots"]')),
            "추천 상품 페이지",
            "점 묶음"
          )
          t.eq(
            await dots(t, "r12").nth(1).getAttribute("aria-label"),
            "2페이지 보기",
            "점"
          )
          t.eq(
            await label(q("rnode", '[data-slot="rail-prev"]')),
            "슬라이드 이전",
            "글 아닌 제목"
          )
          t.eq(
            await t.$("@r12").getAttribute("aria-roledescription"),
            "carousel",
            "carousel"
          )
          const name = await t
            .$("@r12")
            .evaluate(
              (el) =>
                document.getElementById(el.getAttribute("aria-labelledby"))
                  .textContent
            )
          t.eq(name, "추천 상품", "뿌리 이름")
          t.eq(
            await t.$(list("r12")).getAttribute("aria-label"),
            null,
            "이름은 뿌리에만"
          )
          t.eq(
            await t.$(q("r12", ".kui-rail-title")).evaluate((el) => el.tagName),
            "H2",
            "단계 2"
          )
        },
      "UC-91-07 한 장 — 단추 · 점 없음 · 칸 160": async (t) => {
        await t.open()
        t.eq(await t.page.locator(q("r1", "button")).count(), 0, "단추 · 점")
        t.eq((await t.rect(q("r1", ".kui-rail-item"))).w, 160, "칸")
      },
      "UC-91-08 · 05 40-21 0장은 그리지 않음 · 접힌 안(폭 0)에서 펼치면 점이 맞음":
        async (t) => {
          await t.open()
          t.eq(await t.page.locator(q("r0-box", "*")).count(), 0, "0장")
          t.eq(await dots(t, "rfold").count(), 0, "접힌 채 점 없음")
          await t.$("@fold-open").click()
          await t.page.waitForFunction(
            () =>
              document.querySelectorAll('[data-testid="rfold"] .kui-rail-dot')
                .length > 1
          )
          t.eq(await current(t, "rfold"), 0, "지금 점")
        },
      "UC-91-09 1168 → 360 — 점 수 다시 · 지금 점이 범위 안 · 넘침 0": async (
        t
      ) => {
        await t.open()
        const wide = await dots(t, "r12").count()
        await t
          .$(list("r12"))
          .evaluate((el) => (el.scrollLeft = el.scrollWidth))
        await settle(t, "r12")
        await t.page.setViewportSize({ width: 360, height: 900 })
        await t.page.waitForFunction(
          (n) =>
            document.querySelectorAll('[data-testid="r12"] .kui-rail-dot')
              .length !== n,
          wide
        )
        const narrow = await dots(t, "r12").count()
        t.ok(narrow > wide, `점 ${wide} → ${narrow}`)
        const cur = await current(t, "r12")
        t.ok(cur >= 0 && cur < narrow, `지금 점 ${cur}`)
        t.eq(await t.overflow(), 0, "넘침")
      },
      "UC-91-10 · 05 40-21 점이 20을 넘으면 「n / m」 · 이전 · 다음은 끝까지":
        async (t) => {
          await t.open()
          t.eq(await dots(t, "rmany").count(), 0, "점 없음")
          const text = await t
            .$(q("rmany", '[data-slot="rail-count"]'))
            .textContent()
          const m = text.match(/(\d+) \/ (\d+)$/)
          t.ok(m && m[1] === "1" && Number(m[2]) > 20, `글 ${text}`)
          t.ok(text.startsWith("많은 칸 페이지"), "숨은 앞말")
          await t
            .$(list("rmany"))
            .evaluate((el) => (el.scrollLeft = el.scrollWidth))
          await settle(t, "rmany")
          await t.page.waitForFunction(
            () =>
              document
                .querySelector('[data-testid="rmany"] [data-slot="rail-next"]')
                .getAttribute("aria-disabled") === "true"
          )
          const end = await t
            .$(q("rmany", '[data-slot="rail-count"]'))
            .textContent()
          t.ok(/(\d+) \/ \1$/.test(end), `끝 ${end}`)
        },
      "UC-91-11 hasDots false · controls footer · hasControls false": async (
        t
      ) => {
        await t.open()
        t.eq(await dots(t, "rnodots").count(), 0, "점 없음")
        t.eq(
          await t.page.locator(q("rnodots", '[data-slot="rail-next"]')).count(),
          1,
          "단추는 있음"
        )
        const l = await t.rect(list("rfoot"))
        const n = await t.rect(q("rfoot", '[data-slot="rail-next"]'))
        t.ok(n.y >= l.bottom, "단추가 줄 아래")
        t.ok((await dots(t, "rfoot").count()) > 1, "footer 점")
        t.eq(
          await t.page.locator(q("rnoctl", '[data-slot="rail-next"]')).count(),
          0,
          "단추 없음"
        )
        t.ok((await dots(t, "rnoctl").count()) > 1, "점은 있음")
      },
      "UC-91-12 카드 안 숨은 글 — 줄 relative · 문서 넘침 0": async (t) => {
        for (const w of [1280, 360, 320]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          await t.open()
          t.eq(await t.css(list("rsr"), "position"), "relative", "relative")
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
      "UC-91-02 저절로 넘어가지 않음(1분)": async (t) => {
        await t.page.clock.install()
        await t.open()
        await t.page.clock.runFor(60000)
        t.eq(await scroll(t, "r12"), 0, "그대로")
      },
      "UC-91-13 움직임 줄이기 — 누르면 바로": Object.assign(
        async (t) => {
          await t.open()
          const w = await t
            .$(list("r12"))
            .evaluate((el) =>
              Math.min(el.clientWidth, el.scrollWidth - el.clientWidth)
            )
          // 「바로」 — 누른 그 evaluate 안에서(그림 틀이 지나기 전) 잰다. 붙임(scroll-snap)이 다음 틀에 옮기면 그 뒤에 재는 값이 흐려진다
          const now = await t
            .$(q("r12", '[data-slot="rail-next"]'))
            .evaluate((el) => {
              el.click()
              return el
                .closest('[data-testid="r12"]')
                .querySelector('[data-slot="rail-list"]').scrollLeft
            })
          t.near(now, w, 2, "바로")
          // 멈춘 뒤에도 그 자리
          t.near((await settle(t, "r12")).left, w, 2, "그 자리에 멈춤")
        },
        { context: { reducedMotion: "reduce" } }
      ),
      "UC-91-14 자바스크립트 꺼짐 — 가로 스크롤로 모든 카드": Object.assign(
        async (t) => {
          await t.page.goto(`${t.base}/parts/rail`, { waitUntil: "load" })
          t.eq(
            await t.page.locator(q("r12", ".kui-rail-item")).count(),
            12,
            "열두 장"
          )
          t.eq(await t.css(list("r12"), "overflow-x"), "auto", "스크롤")
          t.ok(
            await t
              .$(list("r12"))
              .evaluate((el) => el.scrollWidth > el.clientWidth),
            "넘침은 줄 안에서"
          )
        },
        { context: { javaScriptEnabled: false } }
      ),
      "머리 — 제목 --s 600 · 설명 --x muted · 점 누르는 자리 24": async (t) => {
        for (const d of ["compact", "roomy"]) {
          await t.open({ density: d })
          const v = (n) =>
            t
              .$("@r12")
              .evaluate(
                (el, n) => getComputedStyle(el).getPropertyValue(n).trim(),
                n
              )
          t.eq(
            await t.css(q("r12", ".kui-rail-title"), "font-size"),
            await v("--kui-s"),
            `${d} 제목`
          )
          t.eq(
            await t.css(q("r12", ".kui-rail-title"), "font-weight"),
            "600",
            `${d} 굵기`
          )
          t.eq(
            await t.css(q("r12", ".kui-rail-description"), "color"),
            await t.token("@r12", "muted"),
            "설명 색"
          )
          const b = await dots(t, "r12").nth(0).boundingBox()
          t.eq([b.width, b.height], [24, 24], "점 24")
        }
      },
    },
  },
  {
    slug: "rail",
    // 파이어폭스는 isMobile을 받지 않아 (hover: none)을 꾸밀 수 없다
    engines: ["chromium", "webkit"],
    context: {
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
    },
    tests: {
      "UC-91-06 · 05 40-21 터치 — 단추 없이 점만 · 점이 없으면 단추 · 칸에 맞춰 섬":
        async (t) => {
          await t.open()
          t.ok(
            await t.page.evaluate(() => matchMedia("(hover: none)").matches),
            "터치 기기"
          )
          t.eq(
            await t.page
              .locator(q("r12", '[data-slot="rail-next"]'))
              .isVisible(),
            false,
            "단추 감춤"
          )
          t.ok((await dots(t, "r12").count()) > 1, "점")
          t.eq(
            await t.page
              .locator(q("rnodots", '[data-slot="rail-next"]'))
              .isVisible(),
            true,
            "점 없으면 단추"
          )
          t.eq(
            await t.css(list("r12"), "scroll-snap-type"),
            "x mandatory",
            "스냅"
          )
          t.eq(
            await t.css(q("r12", ".kui-rail-item"), "scroll-snap-align"),
            "start",
            "칸 맞춤"
          )
        },
    },
  },
]
