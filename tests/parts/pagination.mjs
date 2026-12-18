// 41 Pagination — 명세 30의 41 테스트 케이스 · UC-41
import { hydrated } from "../overlay-lib.mjs"
import { WAIT_MS } from "../lib.mjs"

const wide = (id) => `[data-testid="${id}"] .kui-pager-list[data-wide]`
const narrow = (id) => `[data-testid="${id}"] .kui-pager-list[data-narrow]`
const texts = (t, sel) =>
  t.page.locator(`${sel} > li`).evaluateAll((a) =>
    a.map((li) => {
      const x = li.firstElementChild
      if (x?.hasAttribute("data-spot")) return "(감춤)"
      return x?.textContent.replace(/ 페이지$/, "").trim()
    })
  )
const summary = (t, id) =>
  t.page
    .locator(`[data-testid="${id}"] .kui-pager-summary > span`)
    .first()
    .textContent()
const css = (t, sel, p) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((e, q) => getComputedStyle(e)[q], p)
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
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

export default [
  {
    slug: "pagination",
    tests: {
      "315건 · 5페이지 — 요약(하이픈) · 첫 · 끝 · 지금 ±1 · 지금 페이지는 강조색 채움 accent + 글 accent-foreground + 600(UC-41-01 · W2 판정 10)":
        async (t) => {
          await t.open({ page: "5" })
          t.eq(await summary(t, "live"), "41-50 / 315건", "요약")
          t.eq(
            await texts(t, wide("live")),
            ["이전", "1", "…", "4", "5", "6", "…", "32", "다음"],
            "번호"
          )
          const cur = `${wide("live")} a[aria-current="page"]`
          t.eq(
            await t.page.locator(cur).getAttribute("aria-label"),
            "5 페이지",
            "이름"
          )
          t.eq(
            await css(t, cur, "backgroundColor"),
            await t.token(cur, "accent"),
            "accent 채움"
          )
          t.eq(
            await css(t, cur, "color"),
            await t.token(cur, "accent-foreground"),
            "accent-foreground 글"
          )
          t.eq(await css(t, cur, "boxShadow"), "none", "안쪽 선 없음")
          t.eq(await css(t, cur, "fontWeight"), "600", "600")
          t.eq(
            await t.page
              .locator(`${wide("live")} .kui-pager-gap`)
              .first()
              .getAttribute("aria-hidden"),
            "true",
            "…은 읽지 않음"
          )
          const w = (await t.rect(cur)).w
          const hist = await t.page.evaluate(() => history.length)
          await hydrated(t, cur)
          await t.page
            .locator(`${wide("live")} a[aria-label="6 페이지"]`)
            .click()
          await t.page.waitForURL(/page=6/)
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="now"]').textContent ===
              "6/10"
          )
          t.eq(
            await t.page.evaluate(() => history.length),
            hist + 1,
            "기록에 쌓임(push · 05 70-7)"
          )
          t.eq(
            (await t.rect(`${wide("live")} a[aria-current="page"]`)).w,
            w,
            "지금 칸 너비 그대로"
          )
          await t.page.goBack()
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="now"]').textContent ===
              "5/10"
          )
        },
      "W2 판정 10 — 글 --c-fs/--c-lh(번호 · 「…」 · 좁은 너비 지금 칸) · 둥근 칸 9999 · 지금 페이지 글 대비 4.5(네 테마)":
        async (t) => {
          for (const [d, fs, lh] of [
            ["compact", "14px", "20px"],
            ["regular", "16px", "24px"],
          ]) {
            await t.open({ page: "5", density: d })
            const cur = `${wide("live")} a[aria-current="page"]`
            const num = `${wide("live")} a[aria-label="4 페이지"]`
            for (const [sel, what] of [
              [cur, "지금"],
              [num, "번호"],
            ]) {
              t.eq(
                [
                  await css(t, sel, "fontSize"),
                  await css(t, sel, "lineHeight"),
                ],
                [fs, lh],
                `${d} ${what} 글`
              )
              t.eq(
                await css(t, sel, "borderTopLeftRadius"),
                "9999px",
                `${d} ${what} 둥근 칸`
              )
            }
            t.eq(
              await css(t, `${wide("live")} .kui-pager-gap`, "fontSize"),
              fs,
              `${d} … 글`
            )
            t.eq(
              await css(t, `${narrow("w-639")} .kui-pager-now`, "fontSize"),
              fs,
              `${d} 좁은 너비 지금 칸 글`
            )
          }
          for (const theme of ["web", "admin"])
            for (const mode of ["light", "dark"]) {
              await t.open({ page: "5", theme, mode })
              const cur = `${wide("live")} a[aria-current="page"]`
              const c = contrast(
                await css(t, cur, "color"),
                await css(t, cur, "backgroundColor")
              )
              t.ok(c >= 4.5, `${theme} ${mode} 대비 ${c.toFixed(2)}`)
            }
        },
      "1 → 끝 → 1 — 이전 · 다음은 영역만 남기고 숨김 · 번호 위치가 밀리지 않음 · 1페이지 주소에 page 없음(UC-41-02)":
        async (t) => {
          await t.open()
          const one = `${wide("live")} a[aria-label="1 페이지"]`
          const x1 = (await t.rect(one)).x
          const spot = `${wide("live")} [data-spot]`
          t.eq(
            await t.page.locator(spot).getAttribute("aria-hidden"),
            "true",
            "감춘 이전 읽지 않음"
          )
          t.eq(await css(t, spot, "visibility"), "hidden", "보이지 않음")
          t.ok((await t.rect(spot)).w > 40, "영역은 남음")
          await hydrated(t, one)
          await t.page
            .locator(`${wide("live")} a[aria-label="32 페이지"]`)
            .click()
          await t.page.waitForURL(/page=32/)
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="now"]').textContent ===
              "32/10"
          )
          t.eq((await t.rect(one)).x, x1, "끝에서 1의 위치")
          t.eq(
            await texts(t, wide("live")).then((a) => a.at(-1)),
            "(감춤)",
            "끝의 다음 감춤"
          )
          t.ok(
            !(await t.page.locator(one).getAttribute("href")).includes("page="),
            "1페이지 주소"
          )
          await t.page.locator(one).click()
          await t.page.waitForURL((u) => !u.searchParams.has("page"))
          t.eq((await t.rect(one)).x, x1, "다시 1")
        },
      "번호 창 — 일곱 페이지 4 · 5(UC-41-03) · 0 · 1 · 10건은 없음 · 11건은 둘(UC-41-04)":
        async (t) => {
          await t.open()
          t.eq(
            await texts(t, wide("seven-4")),
            ["이전", "1", "2", "3", "4", "5", "6", "7", "다음"],
            "4"
          )
          t.eq(
            await texts(t, wide("seven-5")),
            ["이전", "1", "…", "4", "5", "6", "7", "다음"],
            "5"
          )
          for (const id of ["zero", "one-row", "ten"])
            t.eq(
              await t.page.locator(`[data-testid="${id}"] *`).count(),
              0,
              `${id} 그리지 않음`
            )
          t.eq(await summary(t, "eleven"), "1-10 / 11건", "11 요약")
          t.eq(
            await texts(t, wide("eleven")),
            ["(감춤)", "1", "2", "다음"],
            "11 번호"
          )
          t.eq(
            await summary(t, "sizes-one"),
            "1-23 / 23건",
            "행 수가 있으면 한 페이지라도(05 30-9)"
          )
          t.eq(
            await t.page
              .locator('[data-testid="sizes-one"] .kui-pager-list')
              .count(),
            0,
            "번호는 없음"
          )
        },
      "없는 페이지 · 한 페이지뿐인 없는 페이지 · 0 · 음수 · 글자(UC-41-05 · 05 30-10 · 30-11)":
        async (t) => {
          await t.open()
          t.eq(await summary(t, "missing"), "없는 페이지 · 전체 315건", "요약")
          t.eq(
            await texts(t, wide("missing")),
            ["이전", "1", "…", "31", "32", "(감춤)"],
            "끝 둘레"
          )
          t.eq(
            await summary(t, "missing-one"),
            "없는 페이지 · 전체 8건",
            "한 페이지 요약"
          )
          t.ok(
            await t.page
              .locator('[data-testid="missing-one"]')
              .getByRole("link", { name: "첫 페이지로" })
              .isVisible(),
            "첫 페이지로"
          )
          for (const id of ["zero-page", "neg-page", "nan-page"]) {
            t.eq(await summary(t, id), "1-10 / 315건", `${id} 요약`)
            t.eq(
              await t.page
                .locator(`${wide(id)} a[aria-current="page"]`)
                .getAttribute("aria-label"),
              "1 페이지",
              `${id} 1`
            )
          }
        },
      "좁은 너비 — 639는 「이전 · 124 / 1,235 · 다음」(요약과 한 줄 · W2 판정 2-6) · 360은 요약이 윗줄 · 읽기 「전체 1,235페이지 중 124 페이지」 · 지금 칸 tabIndex -1 · 640은 번호(UC-41-07 · 08 · 05 30-12)":
        async (t) => {
          await t.open()
          t.ok(
            await t.page.locator(narrow("w-639")).isVisible(),
            "639 좁은 형태"
          )
          t.ok(
            !(await t.page.locator(wide("w-639")).isVisible()),
            "639 번호 감춤"
          )
          t.ok(await t.page.locator(wide("w-640")).isVisible(), "640 번호")
          t.eq(await summary(t, "w-639"), "1,231-1,240 / 12,345건", "쉼표")
          const now = `${narrow("w-639")} .kui-pager-now`
          t.eq(
            await t.page.locator(now).getAttribute("tabindex"),
            "-1",
            "tabIndex"
          )
          t.eq(
            (await t.page.locator(now).textContent()).replace(/\s+/g, " "),
            "전체 1,235페이지 중 124 / 1,235 페이지",
            "글"
          )
          t.eq(
            await t.page.locator(`${now} [aria-hidden]`).textContent(),
            " / 1,235",
            "「/ 전체」는 읽지 않음"
          )
          const snap = await t.page
            .locator('[data-testid="w-639"]')
            .ariaSnapshot()
          t.ok(!/link "1 페이지"/.test(snap), "숨은 번호는 읽히지 않음")
          const s = await t.rect(`[data-testid="w-639"] .kui-pager-summary`)
          const l = await t.rect(narrow("w-639"))
          t.near(l.y + l.h / 2, s.y + s.h / 2, 0.5, "639 요약과 한 줄")
          t.ok(l.x >= s.right, "639 번호는 요약 오른쪽")
          const s3 = await t.rect(`[data-testid="w-360"] .kui-pager-summary`)
          const l3 = await t.rect(narrow("w-360"))
          t.ok(l3.y >= s3.bottom - 1, "360 요약이 윗줄")
          for (const w of ["w-360", "w-639"]) {
            const box = await t.rect(`[data-testid="${w}"]`)
            const list = await t.rect(narrow(w))
            t.ok(list.right <= box.right + 0.5, `${w} 넘침 0`)
          }
        },
      "키보드 — 끝 페이지에서 「다음」이 사라지면 포커스가 지금 페이지로(UC-41-06)":
        async (t) => {
          await t.open({ page: "31" })
          const next = `${wide("live")} a[data-nav]:last-of-type`
          await hydrated(t, `${wide("live")} a[aria-label="32 페이지"]`)
          const nextLink = t.page
            .locator(wide("live"))
            .getByRole("link", { name: "다음 페이지" })
          await nextLink.focus()
          await t.page.keyboard.press("Enter")
          await t.page.waitForURL(/page=32/)
          await t.page.waitForFunction(
            () =>
              document.activeElement?.getAttribute("aria-current") === "page",
            null,
            { timeout: WAIT_MS }
          )
          t.eq(
            await t.page.evaluate(
              () => getComputedStyle(document.activeElement).outlineWidth
            ),
            "2px",
            "고리"
          )
          void next
        },
      "⌘ · Ctrl 누름은 새 탭 — 지금 화면 그대로(UC-41-10)": async (t) => {
        await t.open({ page: "5" })
        const six = `${wide("live")} a[aria-label="6 페이지"]`
        await hydrated(t, six)
        const { y } = await t.scrolledTo(400)
        const pop = t.page.context().waitForEvent("page")
        await t.page.locator(six).click({ modifiers: ["ControlOrMeta"] })
        const other = await pop
        await other.close()
        await t.wait(300)
        t.ok(/page=5/.test(t.page.url()), "주소 그대로")
        t.eq(await t.page.evaluate(() => scrollY), y, "위치 그대로")
      },
      "넘기면 목록 맨 위가 화면 위보다 올라가 있을 때만 목록 맨 위로(UC-41-09)":
        async (t) => {
          await t.page.setViewportSize({ width: 1280, height: 300 })
          await t.open({ page: "5" })
          const six = `${wide("live")} a[aria-label="6 페이지"]`
          await hydrated(t, six)
          await t.page.evaluate(() => document.fonts.ready)
          // 번호가 화면 아래쪽에 오게 — 목록 맨 위는 화면 위로 올라간다
          await t.page.evaluate((s) => {
            const r = document.querySelector(s).getBoundingClientRect()
            window.scrollTo(0, scrollY + r.top - 240)
          }, six)
          await t.scrolledTo(null)
          t.ok(
            (await t.rect('[data-testid="list"]')).y < 0,
            "목록 맨 위가 위로 올라감"
          )
          await t.page.locator(six).click()
          await t.page.waitForURL(/page=6/)
          await t.wait(300)
          const pad = await t.page.evaluate(
            () =>
              parseFloat(
                getComputedStyle(document.documentElement).scrollPaddingTop
              ) || 0
          )
          const top = (await t.rect('[data-testid="list"]')).y
          // 세 엔진 모두 목록 맨 위가 화면 위(scroll-padding-top) 줄에(웹킷 — 헤더 밑으로 들어가지 않음 · 맨 위로 가지 않음)
          t.ok(top >= pad - 2 && top <= pad + 24, `목록 맨 위로 ${top}/${pad}`)
          // 맨 위가 보이면 그대로 — 0이 아닌 위치에서(문서 맨 위로 옮겨지지 않음)
          await t.page.setViewportSize({ width: 1280, height: 1000 })
          await t.scrolledTo(0)
          const listY = (await t.rect('[data-testid="list"]')).y
          const y0 = Math.max(1, Math.floor((listY - pad) / 2))
          await t.scrolledTo(y0)
          t.ok((await t.rect('[data-testid="list"]')).y >= pad, "맨 위가 보임")
          await t.page
            .locator(`${wide("live")} a[aria-label="7 페이지"]`)
            .click()
          await t.page.waitForURL(/page=7/)
          await t.wait(300)
          t.eq(await t.page.evaluate(() => scrollY), y0, "보이면 그대로")
        },
      "행 수 선택 — 25를 고르면 1페이지 · replace · 요약 1-25(05 30-9 · UC-41-12)":
        async (t) => {
          await t.open({ page: "3" })
          const trig = '[data-testid="live"] [data-slot="select"] button'
          await hydrated(t, trig)
          t.ok(
            (
              await t.page
                .locator('[data-testid="live"] [data-slot="select"]')
                .ariaSnapshot()
            ).includes("페이지당 행 수"),
            "이름"
          )
          const hist = await t.page.evaluate(() => history.length)
          await t.page.locator(trig).click()
          await t.page.getByRole("option", { name: "25행씩" }).click()
          await t.page.waitForURL(/size=25/)
          t.ok(!new URL(t.page.url()).searchParams.has("page"), "1페이지")
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="now"]').textContent ===
              "1/25"
          )
          t.eq(await summary(t, "live"), "1-25 / 315건", "요약")
          t.eq(await t.page.evaluate(() => history.length), hist, "replace")
        },
      "한 화면에 둘 — 이름이 다르고 다른 조건이 링크에 남음 · 단위(UC-41-14)":
        async (t) => {
          await t.open({ page: "2" })
          t.eq(
            await t.page
              .locator('[data-testid="second"] nav')
              .getAttribute("aria-label"),
            "거래처 페이지 이동",
            "둘째 이름"
          )
          t.eq(
            await t.page
              .locator('[data-testid="live"] nav')
              .getAttribute("aria-label"),
            "페이지 이동",
            "기본 이름"
          )
          t.ok(
            (
              await t.page
                .locator(`${wide("second")} a[aria-label="2 페이지"]`)
                .getAttribute("href")
            ).includes("page=2"),
            "다른 조건이 남음"
          )
          t.eq(await summary(t, "second"), "1-10 / 70개", "단위")
        },
      "밀도마다 칸 크기 · 올림 hover · 누를 때 줄지 않음(UC-41-13)": async (
        t
      ) => {
        for (const [d, h] of [
          ["compact", 32],
          ["regular", 40],
          ["roomy", 48],
        ]) {
          await t.open({ density: d, page: "5" })
          const r = await t.rect(`${wide("live")} a[aria-label="4 페이지"]`)
          t.eq([Math.round(r.w), Math.round(r.h)], [h, h], `${d}`)
        }
        const four = `${wide("live")} a[aria-label="4 페이지"]`
        await t.page.locator(four).hover()
        await t.wait(150)
        t.eq(
          await css(t, four, "backgroundColor"),
          await t.token(four, "hover"),
          "올림"
        )
        const a = await t.rect(four)
        await t.page.mouse.down()
        await t.wait(120)
        t.eq(await t.size(four), t.sizeOf(a), "누름 크기")
        await t.page.mouse.up()
      },
      "자바스크립트 끔 — 링크로 넘김(UC-41-11)": noJs(async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/pagination?page=5`, {
          waitUntil: "load",
        })
        await t.page.locator(`${wide("live")} a[aria-label="6 페이지"]`).click()
        await t.page.waitForURL(/page=6/)
        t.eq(await summary(t, "live"), "51-60 / 315건", "서버가 그린 요약")
      }),
      "인쇄에서 감춤": async (t) => {
        await t.open()
        await t.page.emulateMedia({ media: "print" })
        t.eq(await css(t, '[data-testid="live"]', "display"), "none", "감춤")
      },
      "강제 색상 — 지금 페이지가 구분됨": Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open({ page: "5" })
          t.eq(
            await css(
              t,
              `${wide("live")} a[aria-current="page"]`,
              "outlineWidth"
            ),
            "2px",
            "Highlight 선"
          )
        },
        { context: { forcedColors: "active" } }
      ),
    },
  },
]
