// 80 TopNav 뼈대(StickyHeader · NavLinks · NavDrawer · HeaderIconLink) — 명세 60의 테스트 · UC-80 · 05 60·70-2 · 3 · 10
import { axe } from "../axe.mjs"
import { WAIT_MS, headerH, headerThinH, openReady } from "../lib.mjs"

const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)
const inner = (t) => t.rect('[data-testid="header"] .kui-site-header-in')
/** 헤더가 얇아지는 동안(0.2초) 아래 내용이 16 올라간다 — 내리기는 t.scrolledTo(얇아짐 표시 · 헤더 모션 끝 · 스크롤 멈춤)로.
 *  흐름 안 높이는 아래 바깥 여백으로 그대로라 브라우저의 스크롤 고정(overflow-anchor)이 위치를 당기지 않는다(D8 후속 — 전에는 16만큼 당겼다) */
/** 임계값 테스트 — 스크롤 고정을 끄고 정확한 위치에서 검사한다 */
const exact = async (t, y) => {
  await t.page.evaluate((v) => {
    document.documentElement.style.overflowAnchor = "none"
    window.scrollTo(0, v)
  }, y)
  await t.page.waitForFunction((v) => Math.abs(scrollY - v) < 1, y)
  await t.page.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  )
}
const scrolled = (t) => t.$("@header").getAttribute("data-scrolled")
const visible = (t, sel) => t.page.locator(sel).first().isVisible()

export default {
  slug: "top-nav",
  tests: {
    "임계값 64 · 65 · 9 · 8 — 65에 얇아지고 8에 되돌아옴 · 아래 선은 내리기 전에도 --separator(W2 판정 3-3)":
      async (t) => {
        await t.open()
        t.eq((await inner(t)).h, headerH(), "처음 c-h + gut + k")
        t.eq(
          [
            await t.css("@header", "border-bottom-width"),
            await t.css("@header", "border-bottom-color"),
          ],
          ["1px", await t.token("@header", "separator")],
          "내리기 전 선 1px separator"
        )
        await exact(t, 64)
        t.eq(await scrolled(t), null, "64 그대로")
        await exact(t, 65)
        // 얇아지는 모션(0.2초)이 끝난 뒤에 되돌림 임계값을 측정한다
        await t.scrolledTo(null, { scrolled: true })
        await exact(t, 9)
        t.eq(await scrolled(t), "", "9 얇은 채")
        await exact(t, 8)
        await t.page.waitForFunction(
          () =>
            !document
              .querySelector('[data-testid="header"]')
              .hasAttribute("data-scrolled")
        )
        await t.scrolledTo(300, { scrolled: true })
        t.eq((await inner(t)).h, headerThinH(), "얇은 c-h + k")
        t.eq(
          await t.css("@header", "border-bottom-color"),
          await t.token("@header", "separator"),
          "내린 뒤 선 그대로"
        )
        t.ok(
          /0\.2s/.test(
            await t.css(
              '[data-testid="header"] .kui-site-header-in',
              "transition-duration"
            )
          ),
          "200ms"
        )
      },
    "D8 후속 얇아지고 되돌아와도 scrollY 그대로 — 흐름 안 높이(헤더 + 아래 바깥 여백)가 늘 같아 스크롤 고정(CSS Scroll Anchoring)이 자리를 당기지 않음":
      async (t) => {
        await t.open()
        /** 문서 흐름 안에서 헤더가 차지하는 높이 */
        const flow = () =>
          t
            .$("@header")
            .evaluate(
              (el) =>
                el.getBoundingClientRect().height +
                parseFloat(getComputedStyle(el).marginBottom)
            )
        const tall = await flow()
        await t.scrolledTo(240, { scrolled: true })
        t.eq(await t.page.evaluate(() => window.scrollY), 240, "240 그대로")
        t.near(await flow(), tall, 0.5, "얇아져도 흐름 안 높이 그대로")
        await t.scrolledTo(5, { scrolled: false })
        t.eq(
          await t.page.evaluate(() => window.scrollY),
          5,
          "되돌아와도 5 그대로"
        )
        t.near(await flow(), tall, 0.5, "되돌아와도 흐름 안 높이 그대로")
      },
    "밀도 — 평소 · 얇음(c-h + gut + k / c-h + k)": async (t) => {
      for (const [d, a, b] of ["compact", "regular", "roomy"].map((n) => [
        n,
        headerH(n),
        headerThinH(n),
      ])) {
        await t.open({ density: d })
        t.eq((await inner(t)).h, a, `${d} 평소`)
        await t.scrolledTo(400, { scrolled: true })
        t.eq((await inner(t)).h, b, `${d} 얇음`)
      }
    },
    "문서가 창보다 70쯤 긴 화면 — 끝까지 내려도 떨리지 않음": async (t) => {
      await t.open()
      await t.page.evaluate(() => {
        const body = document.querySelector('[data-testid="body"]')
        body.style.display = "none"
        const extra =
          window.innerHeight + 70 - document.documentElement.scrollHeight
        const s = document.createElement("div")
        s.style.height = `${Math.max(0, extra)}px`
        body.after(s)
      })
      await t.page.evaluate(() => {
        window.__flips = 0
        new MutationObserver(() => window.__flips++).observe(
          document.querySelector('[data-testid="header"]'),
          { attributes: true, attributeFilter: ["data-scrolled"] }
        )
      })
      await t.page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight)
      )
      await t.wait(1200)
      t.ok((await t.page.evaluate(() => window.__flips)) <= 1, "떨림 없음")
    },
    "지금 위치 — 600 + 아래 2px 본문색 · 바탕 없음 · radius 0 · aria-current 하나 · 굵어져도 너비 그대로":
      async (t) => {
        await t.open()
        const cur = '[data-testid="links"] [aria-current="page"]'
        t.eq(await t.page.locator(cur).count(), 1, "하나")
        t.eq(
          await t.page.locator(cur).textContent(),
          "상품상품".slice(0, 2),
          "상품"
        )
        t.eq(await t.css(cur, "font-weight"), "600", "굵기")
        t.ok(
          (await t.css(cur, "box-shadow")).includes(
            await t.token("@links", "foreground")
          ),
          "아래 줄"
        )
        t.eq(await t.css(cur, "background-color"), "rgba(0, 0, 0, 0)", "바탕")
        t.eq(await t.css(cur, "border-top-left-radius"), "0px", "radius")
        const a = await t.page
          .locator('[data-testid="links"] a')
          .nth(0)
          .boundingBox()
        const b = await t.page
          .locator('[data-testid="fixed"] a')
          .nth(0)
          .boundingBox()
        t.near(a.width, b.width, 0.1, "굵어져도 너비")
        // 굵은 글은 두 번 읽지 않는다
        t.ok(
          (await t.page.locator(cur).ariaSnapshot()).match(/상품/g).length ===
            1,
          "한 번만 읽음"
        )
      },
    "currentHref — 쿼리까지 맞는 것 · 해시 링크는 고르지 않음": async (t) => {
      await t.open()
      t.eq(
        await t.$("@pick").textContent(),
        "/products",
        "아래 경로 · 쿼리 링크는 같은 경로만"
      )
      t.eq(
        await t.$("@pick2").textContent(),
        "/products?sort=new",
        "같은 경로 + 쿼리"
      )
      t.eq(await t.$("@pick3").textContent(), "null", "해시")
    },
    "메뉴로 옮기면 지금 위치도 옮겨 감(앱이 준 주소)": async (t) => {
      await t.open()
      await t.page
        .locator('[data-testid="links"] a', { hasText: "견적" })
        .click()
      await t.page.waitForURL("**/parts/top-nav?tab=quote")
      await t.page.waitForFunction(() =>
        document
          .querySelector('[data-testid="links"] [aria-current="page"]')
          ?.textContent.startsWith("견적")
      )
    },
    "wideFrom 1024 — 셸 1023은 메뉴 버튼만, 1024는 가로 메뉴만 · 찜은 1024 아래에서 접힘":
      async (t) => {
        for (const [w, wide] of [
          [1023, false],
          [1024, true],
        ]) {
          // 데모 페이지의 좌우 여백 16 × 2
          await t.page.setViewportSize({ width: w + 32, height: 800 })
          await t.open()
          t.eq((await t.rect("@shell")).w, w, "셸 너비")
          t.eq(
            await visible(t, '[data-testid="links"] a'),
            wide,
            `${w} 가로 메뉴`
          )
          t.eq(
            await visible(t, '[data-testid="drawer"] button'),
            !wide,
            `${w} 메뉴 버튼`
          )
          t.eq(await visible(t, '[data-testid="wish"] a'), wide, `${w} 찜`)
          t.eq(
            await visible(t, '[data-testid="cart"] a'),
            true,
            `${w} 장바구니`
          )
        }
      },
    "아이콘 링크 — 이름 「장바구니 4개」 · 수는 읽지 않음 · 16 · 11/16 · 둥글게 · --action · 0은 없음 · 99+":
      async (t) => {
        await t.open()
        t.eq(
          await t.page
            .getByRole("link", { name: "장바구니 4개", exact: true })
            .count(),
          1,
          "이름"
        )
        const badge = '[data-testid="cart"] [data-slot="count-badge"]'
        t.eq(await t.$(badge).getAttribute("aria-hidden"), "true", "읽지 않음")
        t.eq((await t.rect(badge)).h, 16, "높이")
        t.eq(await t.css(badge, "font-size"), "11px", "글")
        t.eq(
          await t.css(badge, "background-color"),
          await t.token("@cart", "action"),
          "바탕"
        )
        t.ok(
          parseFloat(await t.css(badge, "border-top-left-radius")) >= 8,
          "둥글게"
        )
        const link = await t.rect('[data-testid="cart"] a')
        t.eq([link.w, link.h], [32, 32], "정사각 --c-h")
        t.eq((await t.rect('[data-testid="cart"] a svg')).w, 20, "아이콘 20")
        t.eq(
          await t.page
            .locator('[data-testid="zero"] [data-slot="count-badge"]')
            .count(),
          0,
          "0"
        )
        t.eq(
          await t.page.getByRole("link", { name: "알림", exact: true }).count(),
          1,
          "0이면 이름만"
        )
        t.eq(
          await t
            .$('[data-testid="many"] [data-slot="count-badge"]')
            .textContent(),
          "99+",
          "99+"
        )
      },
    "드로어 — 375에서 메뉴 버튼 · 왼쪽 288(85%) · 줄 --row-h + 4 · 사이 0 · 지금 줄은 81과 같은 꼴(D10 ①) · 링크를 누르면 이동하고 닫힘":
      async (t) => {
        await t.page.setViewportSize({ width: 375, height: 800 })
        await t.open()
        const trig = t.page.getByRole("button", { name: "메뉴 열기" })
        await trig.click()
        const dlg = t.page.getByRole("dialog", { name: "크리돔부" })
        await dlg.waitFor()
        // 왼쪽에서 들어오는 동안에도 「x ≤ 1」은 맞다 — 다 들어온 뒤의 위치(x = 0 ±1)를 측정한다
        const box = await t.box(dlg)
        t.near(box.x, 0, 1, "왼쪽")
        t.near(box.width, Math.min(288, 375 * 0.85), 1, "너비")
        const rows = dlg.locator("nav a")
        const r0 = await rows.nth(0).boundingBox()
        const r1 = await rows.nth(1).boundingBox()
        t.eq(r0.height, 40, "줄 높이")
        t.near(r1.y - (r0.y + r0.height), 0, 0.5, "사이 0")
        t.eq(
          await rows
            .nth(0)
            .evaluate((e) => getComputedStyle(e).borderBottomColor),
          "rgba(0, 0, 0, 0)",
          "지금 줄은 구분선 감춤"
        )
        t.eq(await rows.nth(0).getAttribute("aria-current"), "page", "지금 줄")
        // 지금 항목 = 81 사이드바의 지금 위치와 같은 형태(D10 ①): 바탕 nav-active · 글 accent-soft-foreground · 시작 쪽 2px accent 밴드(위아래 8 안쪽) · 굵은 글
        const cur = await rows.nth(0).evaluate((e) => {
          const cs = getComputedStyle(e)
          const bar = getComputedStyle(e, "::before")
          const r = e.getBoundingClientRect()
          const icon = e.querySelector(".kui-nav-icon")
          return {
            bg: cs.backgroundColor,
            fg: cs.color,
            weight: cs.fontWeight,
            bar: [
              bar.content,
              bar.width,
              bar.backgroundColor,
              parseFloat(bar.top),
              parseFloat(bar.bottom),
              parseFloat(bar.left),
            ],
            h: r.height,
            iconFg: icon && getComputedStyle(icon).color,
          }
        })
        t.eq(cur.bg, await t.token("@header", "nav-active"), "지금 바탕")
        t.eq(
          cur.fg,
          await t.token("@header", "accent-soft-foreground"),
          "지금 글"
        )
        t.ok(Number(cur.weight) >= 600, `지금 굵은 글 ${cur.weight}`)
        t.eq(
          cur.bar.slice(0, 3),
          ['""', "2px", await t.token("@header", "accent")],
          "시작 쪽 밴드"
        )
        t.eq(cur.bar.slice(3), [8, 8, 0], "밴드 위아래 8 · 시작 끝")
        if (cur.iconFg) t.eq(cur.iconFg, cur.fg, "아이콘도 같은 글색")
        // 다른 항목은 바탕 · 밴드 없음
        const other = await rows
          .nth(1)
          .evaluate((e) => [
            getComputedStyle(e).backgroundColor,
            getComputedStyle(e, "::before").content,
          ])
        t.eq(other, ["rgba(0, 0, 0, 0)", "none"], "다른 줄은 바탕 · 밴드 없음")
        await rows.nth(1).click()
        await t.page.waitForURL("**/parts/top-nav?tab=quote")
        await dlg.waitFor({ state: "detached" })
      },
    "드로어 — Esc · 바깥 · ×에 닫히고 포커스는 메뉴 버튼 · 이름 열기 · 닫기 · 드로어 머리":
      async (t) => {
        await t.page.setViewportSize({ width: 375, height: 800 })
        await t.open()
        const trig = t.page.getByRole("button", { name: "메뉴 열기" })
        const dlg = t.page.getByRole("dialog", { name: "크리돔부" })
        for (const how of ["esc", "x", "outside"]) {
          await trig.focus()
          await t.page.keyboard.press("Enter")
          await dlg.waitFor()
          if (how === "esc") await t.page.keyboard.press("Escape")
          if (how === "x")
            await dlg.getByRole("button", { name: "메뉴 닫기" }).click()
          if (how === "outside") await t.page.mouse.click(360, 400)
          await dlg.waitFor({ state: "detached" })
          await t.page.waitForFunction(
            () =>
              document.activeElement?.getAttribute("aria-label") === "메뉴 열기"
          )
        }
      },
    "드로어 — 모드 줄은 열린 채 바뀜 · 폼을 보내면 닫힘": async (t) => {
      await t.page.setViewportSize({ width: 375, height: 800 })
      await t.open()
      await t.page.getByRole("button", { name: "메뉴 열기" }).click()
      const dlg = t.page.getByRole("dialog", { name: "크리돔부" })
      await dlg.waitFor()
      const before = await t.page.evaluate(
        () => document.documentElement.dataset.theme
      )
      await dlg.locator('[data-slot="theme-toggle"]').click()
      await t.page.waitForFunction(
        (b) => document.documentElement.dataset.theme !== b,
        before
      )
      t.ok(await dlg.isVisible(), "열린 채")
      await dlg.getByRole("button", { name: "검색" }).click()
      await dlg.waitFor({ state: "detached" })
    },
    "--kui-header-h가 실제 높이 · 아래까지 내린 채 열어도 얇은 꼴": async (
      t
    ) => {
      await t.open()
      // 변수는 크기를 본 뒤에 적힌다 — 바쁜 기계에서 늦으니 맞춰질 때까지 기다린다(5초 안에 안 맞으면 아래에서 실패)
      const varSettled = () =>
        t.page
          .waitForFunction(
            () =>
              Math.abs(
                parseFloat(
                  getComputedStyle(document.documentElement).getPropertyValue(
                    "--kui-header-h"
                  )
                ) -
                  document
                    .querySelector('[data-testid="header"]')
                    .getBoundingClientRect().height
              ) < 0.5,
            null,
            { timeout: WAIT_MS }
          )
          .catch(() => {})
      await varSettled()
      const h = await t.page.evaluate(() =>
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--kui-header-h"
          )
        )
      )
      t.eq(h, (await t.rect("@header")).h, "변수")
      // 변수는 하이드레이션 후 효과가 적는다 — 하이드레이션 전에 읽으면 CSS 기본값(4rem)이다(check:test-waits ⑰)
      await openReady(t.page, `${t.base}/parts/top-nav#end`)
      await t.scrolledTo(null, { scrolled: true })
      await varSettled()
      const h2 = await t.page.evaluate(() =>
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--kui-header-h"
          )
        )
      )
      t.eq(h2, (await t.rect("@header")).h, "얇은 변수")
    },
    "Shift+Tab — 헤더 밑에 가린 포커스 0(두 높이) · 헤더 안 포커스는 화면을 끌지 않음":
      async (t) => {
        await t.open()
        await t.page.evaluate(() =>
          window.scrollTo(0, document.documentElement.scrollHeight)
        )
        await t.$("@b-13").focus()
        for (let i = 0; i < 14; i++) {
          await tab(t, "Shift+")
          // 브라우저의 포커스 스크롤 · 웹킷 보정의 밀기(page-vars — 포커스 다음 그림 템플릿)가 끝난 뒤의 위치
          await t.still(":focus", { frames: 3 })
          const r = await t.page.evaluate(() => {
            const el = document.activeElement
            const head = document.querySelector('[data-testid="header"]')
            if (!el || head.contains(el) || !el.closest("[data-testid=body]"))
              return null
            return (
              el.getBoundingClientRect().top -
              head.getBoundingClientRect().bottom
            )
          })
          if (r !== null) t.ok(r >= -0.5, `가림 ${r}`)
        }
        // 헤더가 얇아지는 200ms 동안 스크롤 고정이 위치를 당긴다 — 끝난 뒤의 위치에서
        const { y: y0 } = await t.scrolledTo(500, { scrolled: true })
        await t.$('[data-testid="cart"] a').focus()
        t.eq(
          await t.page.evaluate(() =>
            document.documentElement.hasAttribute("data-focus-in-header")
          ),
          true,
          "표시"
        )
        // 끌었다면 포커스 다음 그림 템플릿(page-vars)에 — 그 템플릿이 지나고 스크롤이 멈춘 위치
        await t.frames(2)
        t.near((await t.settledScroll()).top, y0, 1, "끌지 않음")
        // Tab으로 헤더에 들어와도 같다
        await t.$("@b-0").focus()
        const { y: y1 } = await t.scrolledTo(600, { scrolled: true })
        await t.$('[data-testid="quote"] a').focus()
        await tab(t)
        t.eq(
          await t.page.evaluate(
            () =>
              document.activeElement?.getAttribute("aria-label") ??
              document.activeElement?.textContent
          ),
          "장바구니",
          "헤더 안 다음 칸"
        )
        await t.frames(2)
        t.near((await t.settledScroll()).top, y1, 1, "Tab도 끌지 않음")
      },
    "동작 줄이기 — 전환 없음": Object.assign(
      async (t) => {
        await t.open()
        const d = await t.css(
          '[data-testid="header"] .kui-site-header-in',
          "transition-duration"
        )
        t.ok(
          d.split(",").every((x) => parseFloat(x) < 0.02),
          `전환 ${d}`
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "인쇄에서 사라짐": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(await t.css("@header", "display"), "none", "인쇄")
    },
    "axe — 네 테마 · 연 드로어": async (t) => {
      if (t.engine !== "chromium") return
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme, mode })
          t.eq(await axe(t.page), "", `${theme} ${mode}`)
        }
      await t.page.setViewportSize({ width: 375, height: 800 })
      await t.open()
      await t.page.getByRole("button", { name: "메뉴 열기" }).click()
      await t.page.getByRole("dialog").waitFor()
      await t.wait(400)
      t.eq(await axe(t.page, '[role="dialog"]'), "", "드로어")
    },
    "D6 서버 컴포넌트가 이름(NavDrawerRow)으로 만든 드로어 줄 — 서버 응답 200 · 점 붙은 NavDrawer.Row 줄과 같은 꼴 · 누르면 이동":
      async (t) => {
        const res = await t.page.request.get(`${t.base}/parts/top-nav`)
        t.eq(res.status(), 200, "서버 응답")
        await t.page.setViewportSize({ width: 375, height: 800 })
        await t.open()
        await t.page.getByRole("button", { name: "메뉴 열기" }).click()
        const dlg = t.page.getByRole("dialog", { name: "크리돔부" })
        await dlg.waitFor()
        const [named, dotted] = await Promise.all(
          ["row-quote", "row-cart"].map((id) =>
            dlg.locator(`[data-testid="${id}"]`).evaluate((e) => {
              const c = getComputedStyle(e)
              return {
                cls: e.className,
                h: e.getBoundingClientRect().height,
                line: c.borderBottomWidth,
              }
            })
          )
        )
        t.eq(named, dotted, "같은 꼴")
        t.eq(named.cls, "kui-nav-row", "줄 클래스")
        await dlg.getByRole("link", { name: "견적함", exact: true }).click()
        await t.page.waitForURL("**/parts/top-nav?quote=1")
      },
  },
}
