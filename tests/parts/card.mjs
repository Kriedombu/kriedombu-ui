// 48 Panel · 54 SummaryPanel · AsidePanel · ActivityPanel · 55 Banner — 명세 40의 시험 줄과 유즈케이스
import { checkRender } from "../../components/testing/index.ts"
import { SZ } from "../lib.mjs"

const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })
const DENS = [
  ["compact", 0],
  ["regular", 1],
  ["roomy", 2],
]
const inner = (t, s) =>
  t.$(s).evaluate((el) => {
    const c = getComputedStyle(el)
    return (
      el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)
    )
  })

const panel = {
  slug: "panel",
  tests: {
    "UC-48-01 · 11 바탕 surface · 선 separator · 그림자 0 · 여백 · 모서리 · 제목 — 세 밀도":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d, radius: "base" })
          t.eq(
            await t.css("@basic", "background-color"),
            await t.token("@basic", "surface"),
            `${d} 바탕`
          )
          t.eq(
            await t.css("@basic", "border-top-color"),
            await t.token("@basic", "separator"),
            `${d} 선`
          )
          t.eq(await t.css("@basic", "border-top-width"), "1px", `${d} 두께`)
          t.eq(await t.css("@basic", "box-shadow"), "none", `${d} 그림자`)
          t.eq(
            await t.css("@basic", "padding-top"),
            `${[12, 16, 24][i]}px`,
            `${d} 여백`
          )
          t.eq(
            await t.css("@basic", "border-top-left-radius"),
            `${[8, 8, 12][i]}px`,
            `${d} 모서리`
          )
          const h = t.$("@basic").locator(".kui-panel-title")
          t.eq(
            await h.evaluate((e) => getComputedStyle(e).fontSize),
            `${[16, 18, 20][i]}px`,
            `${d} 제목 글`
          )
          t.eq(
            await h.evaluate((e) => getComputedStyle(e).fontWeight),
            "600",
            `${d} 굵기`
          )
        }
      },
    "UC-48-02 · 03 · 04 · D-01 이름이 있을 때만 구역 · div는 역할 없음": async (
      t
    ) => {
      await t.open()
      const tag = (s) => t.$(s).evaluate((e) => e.tagName)
      t.eq(await tag("@basic"), "SECTION", "제목 있는 판")
      t.ok(
        /region "주문 정보"/.test(await t.aria("@basic")),
        "구역 이름 = 제목"
      )
      t.ok(
        /heading "주문 정보" \[level=3\]/.test(await t.aria("@basic")),
        "제목 단계 3"
      )
      t.eq(await tag("@label-only"), "SECTION", "이름만 준 판")
      t.ok(/region "품목 24개"/.test(await t.aria("@label-only")), "구역 이름")
      t.eq(await tag("@no-name"), "DIV", "이름 없는 판")
      t.eq(await tag("@as-div"), "DIV", "as=div")
      t.eq(
        await t.$("@as-div").getAttribute("aria-labelledby"),
        null,
        "div에 이름 없음"
      )
      t.ok(!/region/.test(await t.aria("@as-div")), "as=div는 구역이 아님")
      t.ok(/\[level=2\]/.test(await t.aria("@h2")), "headingLevel 2")
    },
    "UC-48-05 올려도 선 · 바탕 · 크기 · 커서 그대로": async (t) => {
      await t.open()
      const a = await t.rect("@basic")
      const bg = await t.css("@basic", "background-color")
      const line = await t.css("@basic", "border-top-color")
      await t.$("@basic").hover({ position: { x: 10, y: 60 } })
      await t.wait(200)
      t.eq(await t.rect("@basic"), a, "크기")
      t.eq(await t.css("@basic", "background-color"), bg, "바탕")
      t.eq(await t.css("@basic", "border-top-color"), line, "선")
      t.eq(await t.css("@basic", "cursor"), "auto", "커서")
    },
    "UC-48-06 판에는 초점이 서지 않음 · 앱이 제목에 초점을 보낼 때만 tabIndex=-1":
      async (t) => {
        await t.open()
        t.eq(await t.$("@basic").getAttribute("tabindex"), null, "판")
        t.eq(
          await t.$("@basic").locator("h3").getAttribute("tabindex"),
          null,
          "titleRef 없는 제목"
        )
        await t.page.locator("h1").click()
        await t.page.keyboard.press("Tab")
        t.eq(await t.focused(), "act", "첫 Tab은 판 안의 단추")
        await t.$("@to-title").click()
        t.eq(
          await t.page.evaluate(() => [
            document.activeElement.tagName,
            document.activeElement.getAttribute("tabindex"),
            document.activeElement.textContent,
          ]),
          ["H3", "-1", "배송지"],
          "제목에 초점"
        )
      },
    "UC-48-07 · D-02 긴 제목 + 동작 — 부모 480 이하에서 동작이 아랫줄 · 넘침 0":
      async (t) => {
        for (const w of [1280, 360, 320]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          for (const p of ["@long-360", "@long-320"]) {
            const title = await t
              .$(p)
              .locator(".kui-panel-titles")
              .boundingBox()
            const act = await t.$(p).locator(".kui-panel-actions").boundingBox()
            t.ok(act.y >= title.y + title.height - 0.5, `${w} ${p} 동작 아랫줄`)
            t.ok(
              title.x + title.width <= (await t.rect(p)).right + 0.5,
              `${w} ${p} 제목이 판 안`
            )
          }
        }
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const title = await t
          .$("@p-481")
          .locator(".kui-panel-titles")
          .boundingBox()
        const act = await t
          .$("@p-481")
          .locator(".kui-panel-actions")
          .boundingBox()
        t.ok(act.x >= title.x + title.width, "넓으면 동작은 오른쪽")
        t.near(act.y, title.y, 1, "같은 줄 위")
      },
    "UC-48-08 판 안 정보 — 이름 칸은 글에 맞추되 40%까지": async (t) => {
      await t.open()
      const [dt, dl] = await t
        .$("@kv-panel")
        .locator("dl")
        .evaluate((el) => [
          el.querySelector("dt").getBoundingClientRect().width,
          el.getBoundingClientRect().width,
        ])
      t.ok(dt <= dl * 0.4 + 0.5, `이름 칸 ${dt} ≤ ${dl * 0.4}`)
      const short = await t
        .$("@basic")
        .locator("dl")
        .evaluate((el) => [
          el.querySelector("dt").getBoundingClientRect().width,
          el.querySelector("dt").scrollWidth,
        ])
      t.ok(short[0] < 100, `짧은 이름은 글 폭 ${short[0]}`)
    },
    "UC-48-09 판 안 표의 바깥 테두리 0": async (t) => {
      await t.open()
      for (const side of ["top", "right", "bottom", "left"])
        t.eq(
          await t.css(
            '[data-testid="table"] .kui-table-box',
            `border-${side}-width`
          ),
          "0px",
          side
        )
    },
    "UC-48-10 부모 480 이하의 판에서 단추 꽉 · 481은 글 길이": async (t) => {
      await t.open()
      t.near(
        (await t.rect("@btn-480")).w,
        await inner(t, "@p-480"),
        0.5,
        "480 꽉"
      )
      t.ok((await t.rect("@btn-481")).w < 200, "481 글 길이")
    },
    "D10 ③ 표면 안 표면은 스스로 평평 — 안쪽 판 · 알림의 테두리 투명 · 그림자 0 · 바탕과 여백은 그대로 · 바깥 판은 그대로":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          t.eq(
            await t.css("@outer", "border-top-color"),
            await t.token("@outer", "separator"),
            `${d} 바깥 판 선`
          )
          for (const s of ["@inner", "@inner-alert"]) {
            t.eq(
              await t.css(s, "border-top-color"),
              "rgba(0, 0, 0, 0)",
              `${d} ${s} 선 투명`
            )
            t.eq(await t.css(s, "box-shadow"), "none", `${d} ${s} 그림자`)
            t.eq(
              await t.css(s, "padding-top"),
              `${[12, 16, 24][i]}px`,
              `${d} ${s} 여백 그대로`
            )
          }
          t.eq(
            await t.css("@inner", "background-color"),
            await t.token("@inner", "surface"),
            `${d} 안쪽 판 바탕 그대로`
          )
        }
      },
    "UC-48-12 강제 색 — 둘레 선이 보임": forced(async (t) => {
      await t.open()
      t.eq(await t.css("@basic", "border-top-style"), "solid", "선")
      t.eq(await t.css("@basic", "border-top-width"), "1px", "두께")
      t.eq(await t.css("@basic", "box-shadow"), "none", "그림자에 기대지 않음")
    }),
  },
}

/** 요소 글색과 판 바탕의 WCAG 대비 — 계산된 색을 캔버스에 칠해 sRGB로 읽는다(색 표기와 상관없이) */
const contrastOf = (t, fg, bg) =>
  t.page.evaluate(
    ([f, b]) => {
      const q = (s) =>
        document.querySelector(
          s.replace(/^@([\w-]+)/, (_, id) => `[data-testid="${id}"]`)
        )
      const ctx = document.createElement("canvas").getContext("2d")
      const rgb = (c) => {
        ctx.clearRect(0, 0, 1, 1)
        ctx.fillStyle = c
        ctx.fillRect(0, 0, 1, 1)
        return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)]
      }
      const lum = (c) =>
        rgb(c)
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
      const [hi, lo] = [
        lum(getComputedStyle(q(f)).color),
        lum(getComputedStyle(q(b)).backgroundColor),
      ].sort((x, y) => y - x)
      return (hi + 0.05) / (lo + 0.05)
    },
    [fg, bg]
  )
/** 견본 절 하나만 남김(null이면 모두 숨김) — 렌더 검사가 쪽 전체를 세므로(주 동작 수 · 표면 겹침) 다른 절을 숨기고 잰다 */
const only = (t, id) =>
  t.page.evaluate((keep) => {
    for (const s of document.querySelectorAll("[data-demo]"))
      s.style.display = s.getAttribute("data-demo") === keep ? "" : "none"
  }, id)
const htmlVar = (t, n) =>
  t.page.evaluate(
    (x) =>
      getComputedStyle(document.documentElement).getPropertyValue(x).trim(),
    n
  )

const summary = {
  slug: "summary-panel",
  tests: {
    "UC-54-01 제목 → 보조 줄 → 합계 → 동작 · 판 320에서 단추 꽉 · 여백 세 밀도":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          t.eq((await t.rect("@sum")).w, 320, `${d} 옆칸 320`)
          t.eq(
            await t.css("@sum", "padding-left"),
            `${[12, 16, 24][i]}px`,
            `${d} 여백`
          )
          t.near(
            (await t.rect("@order")).w,
            await inner(t, "@sum"),
            0.5,
            `${d} 단추 꽉`
          )
          const order = await t.$("@sum").evaluate((el) =>
            [...el.children].map((c) =>
              // 합계는 45 TotalsList(뿌리 data-slot) — 앱이 넣은 것
              c.getAttribute("data-slot") === "totals-list"
                ? "totals-list"
                : c.className || c.getAttribute("data-slot")
            )
          )
          t.eq(
            order,
            ["kui-summary-head", "totals-list", "kui-summary-footer"],
            `${d} 차례`
          )
          t.ok(
            /주문번호/.test(
              await t.$("@sum").locator(".kui-summary-meta").innerText()
            ),
            `${d} 보조 줄`
          )
        }
      },
    "UC-54-02 두 열에서 머리글 아래에 붙음 · 머리글이 얇아지면 따라감": async (
      t
    ) => {
      await t.open()
      t.eq(await t.css("@sum", "position"), "sticky", "따라옴")
      const top = await t.$("@main-col").evaluate((el) => {
        el.scrollIntoView()
        window.scrollBy(0, 600)
        return 0
      })
      void top
      await t.wait(100)
      t.near((await t.rect("@sum")).y, 64, 0.5, "4rem 아래")
      await t.page.evaluate(() =>
        document.documentElement.style.setProperty("--kui-header-h", "40px")
      )
      await t.wait(100)
      t.near((await t.rect("@sum")).y, 40, 0.5, "얇아진 머리글 아래")
      t.eq(await htmlVar(t, "--kui-header-h"), "40px", "변수")
    },
    "UC-54-03 · D-15 한 열(부모 600)은 따라오지 않고 본문 아래": async (t) => {
      await t.open()
      t.ok((await t.css("@one", "position")) !== "sticky", "한 열")
      const main = await t.rect("@one-main")
      t.ok((await t.rect("@one")).y >= main.bottom, "본문 아래")
    },
    "D-16 판이 화면보다 길면 따라오지 않음": async (t) => {
      await t.open()
      t.eq(await t.$("@tall").getAttribute("data-sticky"), null, "표지 없음")
      t.ok((await t.css("@tall", "position")) !== "sticky", "따라오지 않음")
      await t.page.setViewportSize({ width: 1280, height: 2400 })
      await t.page.waitForFunction(() =>
        document
          .querySelector('[data-testid="tall"]')
          .hasAttribute("data-sticky")
      )
      t.eq(await t.css("@tall", "position"), "sticky", "화면이 길어지면 따라옴")
    },
    "UC-54-04 폰에서 꽉 · 부모 481-799의 한 열은 글 길이": async (t) => {
      await t.open()
      t.near(
        (await t.rect("@phone-btn")).w,
        await inner(t, "@phone"),
        0.5,
        "폰 꽉"
      )
      t.ok((await t.rect("@one-btn")).w < 200, "한 열(600) 글 길이")
    },
    "UC-54-05 · 10 긴 합계 · 긴 이름 · 활동 50건 — 360 · 320 넘침 0": async (
      t
    ) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 900 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w} 넘침`)
        const r = await t.rect("@phone")
        const tot = await t.rect("@total")
        t.ok(tot.right <= r.right + 0.5, `${w} 합계가 판 안`)
      }
    },
    "UC-54-07 · D-17 옆칸 aside 이름 · 안의 요약 판은 section": async (t) => {
      await t.open()
      t.eq(await t.$("@aside").evaluate((e) => e.tagName), "ASIDE", "옆칸")
      t.ok(
        /complementary "주문 요약과 활동"/.test(await t.aria("@aside")),
        "이름"
      )
      t.eq(
        await t.$("@inner-sum").evaluate((e) => e.tagName),
        "SECTION",
        "안쪽 요약은 section"
      )
      t.eq(
        await t.$("@sum").evaluate((e) => e.tagName),
        "ASIDE",
        "밖의 요약은 aside"
      )
      t.eq(await t.page.locator("aside aside").count(), 0, "겹친 aside 0")
    },
    "UC-54-08 · 09 활동 — ol · 얼굴 사진은 읽지 않음 · 첫 글자 · 빈 이름은 사람 그림 · 0건 글":
      async (t) => {
        await t.open()
        const items = t.$("@activity").locator("ol > li")
        t.eq(await items.count(), 3, "줄 수")
        const face = items.first().locator('[data-slot="avatar"]')
        t.eq(await face.getAttribute("aria-hidden"), "true", "장식")
        t.eq(await face.innerText(), "김", "첫 글자")
        t.eq(
          await items.nth(2).locator('[data-slot="avatar"] svg').count(),
          1,
          "빈 이름은 사람 그림"
        )
        t.ok(/김민지 상태를/.test(await t.aria("@activity")), "누가 무엇을")
        t.ok(
          /heading "활동" \[level=3\]/.test(await t.aria("@activity")),
          "제목"
        )
        t.eq(
          (await t.$("@activity-empty").locator("p").innerText()).trim(),
          "아직 기록이 없습니다.",
          "0건"
        )
        t.eq(
          await t.css("@activity-empty", "padding-top"),
          await t.css("@activity", "padding-top"),
          "같은 판"
        )
        t.eq(
          await t.$("@activity-many").locator("ol > li").count(),
          50,
          "50건 모두"
        )
      },
    "UC-54-11 판에는 초점이 서지 않음": async (t) => {
      await t.open()
      for (const s of ["@sum", "@aside", "@activity"])
        t.eq(await t.$(s).getAttribute("tabindex"), null, s)
      await t.$("@order").focus()
      await t.page.keyboard.press("Tab")
      t.ok(
        await t.page.evaluate(
          () =>
            !document.activeElement.matches(
              '[data-slot="summary-panel"], aside'
            )
        ),
        "다음 Tab도 판이 아님"
      )
    },
    "UC-54-12 얼굴 사진 = 88 Avatar text — 본문 줄 + 보조 줄 · 모서리 8 · accent-soft 바탕 · 이름이 사진을 밀지 않음":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          const f = t
            .$("@activity-many")
            .locator('[data-slot="avatar"]')
            .first()
          t.eq(await f.getAttribute("data-size"), "text", `${d} 88 text`)
          t.eq(
            await f.evaluate((e) => getComputedStyle(e).backgroundColor),
            await t.token("@activity-many", "accent-soft"),
            `${d} 바탕`
          )
          t.eq(
            await f.evaluate((e) => getComputedStyle(e).color),
            await t.token("@activity-many", "accent-soft-foreground"),
            `${d} 글`
          )
          const b = await f.boundingBox()
          const s = [36, 44, 44][i]
          t.eq([b.width, b.height], [s, s], `${d} 크기`)
          t.eq(
            await f.evaluate((e) => getComputedStyle(e).borderTopLeftRadius),
            "8px",
            `${d} 모서리`
          )
        }
      },
  },
}

const banner = {
  slug: "banner",
  tests: {
    "UC-55-01 block 링크 — 바탕 action · 글 action-foreground · 테두리 0 · 올림 밑줄 · 이동":
      async (t) => {
        await t.open()
        t.eq(await t.$("@block-link").evaluate((e) => e.tagName), "A", "링크")
        t.eq(
          await t.css("@block-link", "background-color"),
          await t.token("@block-link", "action"),
          "바탕"
        )
        t.eq(
          await t.css("@block-link", "color"),
          await t.token("@block-link", "action-foreground"),
          "글"
        )
        t.eq(await t.css("@block-link", "border-top-width"), "0px", "테두리")
        const title = t.$("@block-link").locator(".kui-banner-title")
        const a = await t.rect("@block-link")
        await t.$("@block-link").hover()
        await t.wait(150)
        t.ok(
          /underline/.test(
            await title.evaluate((e) => getComputedStyle(e).textDecorationLine)
          ),
          "올림 밑줄"
        )
        t.eq(await t.rect("@block-link"), a, "크기")
        t.ok(
          /heading "연말 단가표가 나왔습니다" \[level=2\]/.test(
            await t.aria("@block-link")
          ),
          "제목 단계 2(05 40-18)"
        )
        await t.$("@block-link").click()
        await t.page.waitForURL(/from=block/)
      },
    "UC-55-02 block 링크 아님 — div · 초점 없음": async (t) => {
      await t.open()
      t.eq(await t.$("@block").evaluate((e) => e.tagName), "DIV", "div")
      t.eq(await t.$("@block").getAttribute("tabindex"), null, "초점")
      t.ok(/\[level=3\]/.test(await t.aria("@block")), "단계 3")
    },
    "UC-55-03 strip — 바탕 sel · 아래 선 border · 한 줄 높이 · 고정 아님(세 밀도)":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          t.eq(
            await t.css("@strip", "background-color"),
            await t.token("@strip", "sel"),
            `${d} 바탕`
          )
          t.eq(
            await t.css("@strip", "border-bottom-color"),
            await t.token("@strip", "border"),
            `${d} 아래 선`
          )
          t.eq(
            (await t.rect("@strip")).h,
            [16, 20, 20][i] + 16,
            `${d} 높이 x-lh + gut`
          )
          t.eq(await t.css("@strip", "position"), "static", `${d} 고정 아님`)
        }
      },
    "UC-55-04 · D-18 긴 글 — 한 줄 · 글은 말줄임 + 풍선 · 링크는 줄지 않음":
      async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          await t.open()
          t.eq((await t.rect("@strip-long")).h, 32, `${w} 한 줄`)
          const link = t.$("@strip-long").locator("a")
          t.eq(
            await link.evaluate((e) => e.scrollWidth <= e.clientWidth),
            true,
            `${w} 링크 글 다 보임`
          )
          const cut = t
            .$("@strip-long")
            .locator('[data-when="narrow"] [data-slot="truncate"]')
          await t.page.waitForFunction(() =>
            document
              .querySelector(
                '[data-testid="strip-long"] [data-when="narrow"] [data-slot="truncate"]'
              )
              ?.hasAttribute("data-cut")
          )
          await cut.focus()
          await t.page.getByRole("tooltip").waitFor()
          t.ok(
            (await t.page.getByRole("tooltip").innerText()).length >= 60,
            `${w} 풍선에 전체 글`
          )
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
    "UC-55-05 부모 641은 넓은 글 · 640 이하는 줄인 글 · 높이 같음": async (
      t
    ) => {
      await t.open()
      const vis = (s, which) =>
        t
          .$(s)
          .locator(`[data-when="${which}"]`)
          .evaluate((e) => getComputedStyle(e).display !== "none")
      t.eq(
        [await vis("@strip-641", "wide"), await vis("@strip-641", "narrow")],
        [true, false],
        "641"
      )
      t.eq(
        [await vis("@strip-640", "wide"), await vis("@strip-640", "narrow")],
        [false, true],
        "640"
      )
      t.eq(
        (await t.rect("@strip-641")).h,
        (await t.rect("@strip-640")).h,
        "높이"
      )
    },
    "UC-55-06 · 07 role note + 이름 · 링크 이름은 보이는 글 · 안내는 설명 · 알림 영역 아님":
      async (t) => {
        await t.open()
        t.eq(await t.$("@strip").getAttribute("role"), "note", "역할")
        t.eq(
          await t.$("@strip").getAttribute("aria-label"),
          "데모 사이트",
          "이름"
        )
        const link = t.$("@strip").locator("a")
        t.eq(
          await link.evaluate((e) => {
            const d = document.getElementById(
              e.getAttribute("aria-describedby")
            )
            return [d?.textContent, e.getAttribute("title"), e.target]
          }),
          [
            "새 탭에서 열립니다 · 체험 계정으로 로그인됩니다",
            "새 탭에서 열립니다 · 체험 계정으로 로그인됩니다",
            "_blank",
          ],
          "설명 · title · 새 탭"
        )
        t.ok(
          /link "관리자 화면 보기"/.test(await t.aria("@strip")),
          "링크 이름"
        )
        t.eq(
          await t
            .$("@strip")
            .evaluate(
              (e) =>
                e.closest("[aria-live]") === null &&
                e.querySelector("[aria-live], [role=status]") === null
            ),
          true,
          "알림 영역 아님"
        )
      },
    "UC-55-08 「--분」 → 「04분」 — 띠 폭 · 높이 · 아래 y 변화 0": async (
      t
    ) => {
      await t.page.addInitScript(() => {
        window.__kuiDash = null
        new MutationObserver(() => {
          const el = document.querySelector('[data-testid="strip"]')
          const below = document.querySelector('[data-testid="below"]')
          if (!el || !below || window.__kuiDash) return
          if (/--분/.test(el.textContent))
            window.__kuiDash = {
              h: el.getBoundingClientRect().height,
              w: el.getBoundingClientRect().width,
              y: below.getBoundingClientRect().y,
            }
        }).observe(document, { subtree: true, childList: true })
      })
      await t.page.setViewportSize({ width: 1500, height: 900 })
      await t.open()
      await t.page.waitForFunction(() =>
        /04분/.test(document.querySelector('[data-testid="strip"]').textContent)
      )
      const before = await t.page.evaluate(() => window.__kuiDash)
      t.ok(before, "「--분」을 봄")
      const after = await t.page.evaluate(() => {
        const el = document.querySelector('[data-testid="strip"]')
        return {
          h: el.getBoundingClientRect().height,
          w: el.getBoundingClientRect().width,
          y: document
            .querySelector('[data-testid="below"]')
            .getBoundingClientRect().y,
        }
      })
      t.eq(after, before, "변화 0")
    },
    "UC-55-09 Tab → 작은 링크(안쪽 고리 2 · 24 이상) → Enter": async (t) => {
      await t.open()
      const link = t.$("@strip-641").locator("a")
      await link.focus()
      // 초점이 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 그림 틀에 굴림 — check:test-waits ⑪)
      await t.still(":focus", { frames: 3 })
      t.eq(
        await link.evaluate((e) => [
          getComputedStyle(e).outlineWidth,
          getComputedStyle(e).outlineOffset,
        ]),
        ["2px", "-2px"],
        "안쪽 고리"
      )
      const b = await link.boundingBox()
      t.ok(b.height >= 24 && b.width >= 24, "24 이상")
      await t.page.keyboard.press("Enter")
      await t.page.waitForURL(/\/parts\/banner$/)
    },
    "UC-55-10 --kui-top-h = 띠 높이의 합 · --kui-float-h는 그대로": async (
      t
    ) => {
      await t.open()
      const sum = await t.page.evaluate(() =>
        [
          ...document.querySelectorAll(
            '[data-slot="banner"][data-variant="strip"]'
          ),
        ]
          .map((e) => e.offsetHeight)
          .reduce((a, b) => a + b, 0)
      )
      t.eq(await htmlVar(t, "--kui-top-h"), `${sum}px`, "위 띠 합")
      t.eq(await htmlVar(t, "--kui-float-h"), "0px", "아래 막대는 0")
    },
    "UC-55-11 인쇄에서 띠가 나오지 않음": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(
        await t
          .$("@strip")
          .evaluate((e) => getComputedStyle(e.parentElement).display),
        "none",
        "인쇄"
      )
    },
    "UC-55-12 강제 색 — block 경계 · strip 아래 선": forced(async (t) => {
      await t.open()
      t.eq(await t.css("@block", "border-top-style"), "solid", "block 선")
      t.eq(await t.css("@act2", "border-top-style"), "solid", "행동 판 선")
      t.eq(await t.css("@strip", "border-bottom-style"), "solid", "strip 선")
    }),
    "UC-55-13 G6-4 행동 있는 판 — 바탕 옅은 판(sel) · 글 foreground · 표지 글 muted · 대비 4.5 · 주 단추가 바탕과 갈림(두 테마 × 라이트 · 다크)":
      async (t) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.open({ theme, mode })
            const at = `${theme} ${mode}`
            const bg = await t.css("@act2", "background-color")
            t.eq(bg, await t.token("@act2", "sel"), `${at} 바탕`)
            t.eq(
              await t.css("@act2", "color"),
              await t.token("@act2", "foreground"),
              `${at} 글`
            )
            t.eq(
              await t.css('[data-testid="act2"] .kui-banner-eyebrow', "color"),
              await t.token("@act2", "muted"),
              `${at} 표지 글`
            )
            for (const part of [
              ".kui-banner-title",
              ".kui-banner-eyebrow",
              ".kui-banner-text",
            ]) {
              const c = await contrastOf(t, `@act2 ${part}`, "@act2")
              t.ok(c >= 4.5, `${at} ${part} 대비 ${c.toFixed(2)}`)
            }
            t.ok(
              (await t.css(
                '[data-testid="act2"] [data-variant="primary"]',
                "background-color"
              )) !== bg,
              `${at} 주 단추 바탕이 판 바탕과 다름(묻히지 않음)`
            )
          }
      },
    "UC-55-14 G6-4 행동 없는 판 — 바탕 action · 표지 글은 바탕 위 글색 · 대비 4.5(두 테마 × 라이트 · 다크)":
      async (t) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.open({ theme, mode })
            const at = `${theme} ${mode}`
            t.eq(
              await t.css("@media-641", "background-color"),
              await t.token("@media-641", "action"),
              `${at} 바탕`
            )
            t.eq(
              await t.css(
                '[data-testid="media-641"] .kui-banner-eyebrow',
                "color"
              ),
              await t.token("@media-641", "action-foreground"),
              `${at} 표지 글`
            )
            for (const part of [".kui-banner-title", ".kui-banner-eyebrow"]) {
              const c = await contrastOf(t, `@media-641 ${part}`, "@media-641")
              t.ok(c >= 4.5, `${at} ${part} 대비 ${c.toFixed(2)}`)
            }
          }
      },
    "UC-55-15 G6-11 · 12 제목 --kui-t(밀도 따라감) · 최소 높이 없음 — 세 밀도":
      async (t) => {
        for (const [d] of DENS) {
          await t.open({ density: d })
          for (const id of ["block", "act2", "media-wide"]) {
            const title = `[data-testid="${id}"] .kui-banner-title`
            t.eq(
              await t.css(title, "font-size"),
              `${SZ[d].t}px`,
              `${d} ${id} 크기`
            )
            t.eq(
              await t.css(title, "line-height"),
              `${SZ[d]["t-lh"]}px`,
              `${d} ${id} 줄 높이`
            )
            t.ok(
              ["auto", "0px"].includes(await t.css(`@${id}`, "min-height")),
              `${d} ${id} 최소 높이 없음`
            )
          }
        }
      },
    "UC-55-16 G6-2 행동 — 앞 주 단추 · 뒤 보조 · 판은 링크 아님 · 새 탭 안내는 설명":
      async (t) => {
        await t.open()
        t.eq(await t.$("@act2").evaluate((e) => e.tagName), "DIV", "판은 div")
        t.eq(
          await t
            .$("@act2")
            .evaluate((e) =>
              [...e.querySelectorAll("a")].map((a) => [
                a.getAttribute("data-variant"),
                a.textContent.trim(),
              ])
            ),
          [
            ["primary", "기획전 보기"],
            ["secondary", "쿠폰 받기"],
          ],
          "순서 · 꼴"
        )
        t.eq(
          await t
            .$("@act1")
            .locator("a")
            .evaluate((e) => [
              e.target,
              document.getElementById(e.getAttribute("aria-describedby"))
                ?.textContent,
            ]),
          ["_blank", "새 탭에서 열립니다"],
          "새 탭 · 설명"
        )
        t.ok(/\[level=3\]/.test(await t.aria("@act1")), "제목 단계 3")
      },
    "UC-55-17 G6-5 · 6 그림 끝 칸 — 넓으면 글 3 : 그림 2 · 판 641 나란히 · 640 장식 숨김 · 뜻 있는 그림은 글 위":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const part = (id, c) =>
          t
            .$(`@${id}`)
            .locator(c)
            .evaluate((e) => {
              const b = e.getBoundingClientRect()
              return {
                x: b.x,
                y: b.y,
                w: b.width,
                bottom: b.bottom,
                shown: getComputedStyle(e).display !== "none",
              }
            })
        const body = await part("media-wide", ".kui-banner-body")
        const media = await part("media-wide", ".kui-banner-media")
        t.near(body.w / media.w, 1.5, 0.01, "글 3 : 그림 2")
        t.ok(media.x > body.x + body.w, "그림이 끝 칸")
        const m641 = await part("media-641", ".kui-banner-media")
        const b641 = await part("media-641", ".kui-banner-body")
        t.ok(m641.shown && m641.x > b641.x, "641 나란히")
        t.eq(
          (await part("media-deco", ".kui-banner-media")).shown,
          false,
          "640 장식 그림 숨김"
        )
        const mm = await part("media-meant", ".kui-banner-media")
        const mb = await part("media-meant", ".kui-banner-body")
        t.ok(mm.shown, "640 뜻 있는 그림 보임")
        t.ok(mm.bottom <= mb.y + 0.5, "글 위로 쌓음")
        t.near(mm.w, await inner(t, "@media-meant"), 1, "한 열 폭")
        t.ok(
          /img "첫 주문 무료 배송 안내 그림"/.test(
            await t.aria("@media-meant")
          ),
          "뜻 있는 그림의 이름"
        )
        t.ok(!/img/.test(await t.aria("@media-wide")), "장식 그림은 읽지 않음")
      },
    "UC-55-18 G6-7 넘김 줄 — 장마다 그림 · 보이는 주 단추 하나(렌더 검사)":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        t.eq(
          await t.$("@rail").locator(".kui-banner .kui-banner-media").count(),
          3,
          "장마다 그림"
        )
        // 견본 쪽 틀(머리 · 목차)의 주 동작은 빼고 센다 — 절을 모두 숨긴 수가 바탕
        await only(t, null)
        const base = await checkRender(t.page, { font: false })
        await only(t, "rail")
        const r = await checkRender(t.page, { font: false })
        t.eq(r.primary[0].count - base.primary[0].count, 1, "보이는 주 단추")
        t.eq(r.nested, base.nested, "표면 안 표면")
      },
    "UC-55-19 좁은 폭 360 · 320 — 넘침 0 · 한글 60자 · 행동 둘이 판 안 · 뜻 있는 그림 보임":
      async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          const box = await t.rect("@narrow")
          t.ok(
            await t.$("@narrow").evaluate(
              (e, b) =>
                [
                  ...e.querySelectorAll(
                    ".kui-banner-title, .kui-banner-text, a"
                  ),
                ].every((c) => {
                  const r = c.getBoundingClientRect()
                  return r.left >= b.x - 0.5 && r.right <= b.right + 0.5
                }),
              box
            ),
            `${w} 글 · 단추가 판 안`
          )
          t.eq(
            await t
              .$("@narrow")
              .locator(".kui-banner-media")
              .evaluate((e) => getComputedStyle(e).display !== "none"),
            true,
            `${w} 뜻 있는 그림 보임`
          )
        }
      },
    "UC-55-20 G6-8 · 9 · 10 옆칸 회원 판 — 지금 부품 조립 · 표면 안 표면 0 · 그림 96 안쪽":
      async (t) => {
        await t.open()
        const card = await t.rect(
          '[data-testid="profile"] [data-slot="link-card"]'
        )
        const pic = await t.rect('[data-testid="profile"] .kui-link-card-media')
        t.eq(pic.w, 96, "그림 칸 96")
        t.ok(pic.y >= card.y && pic.x >= card.x, "그림이 카드 안쪽(걸침 없음)")
        t.ok(/heading "내 현황"/.test(await t.aria("@profile")), "판 제목")
        await only(t, null)
        const base = await checkRender(t.page, { font: false })
        await only(t, "profile")
        const r = await checkRender(t.page, { font: false })
        t.eq(r.nested, base.nested, "표면 안 표면")
      },
  },
}

export default [panel, summary, banner]
