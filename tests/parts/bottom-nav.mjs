// 123 BottomNav — 명세 60의 테스트 · 아래 내비게이션 바(셸)
// 화면 아래에 고정한 셸 바라 컴포넌트 페이지(main 안)이 아니라 셸 템플릿 데모(/frame-demo/site-frame?shell=bottom)을 페이지로 열어 검사한다
// (iframe 없이 — 너비를 바꿔 컨테이너 쿼리를 본다 · 템플릿 테스트 siteSlots와 같은 길). 컴포넌트 페이지(/parts/bottom-nav)은 iframe 두 섹션
import { axeViolations } from "../axe.mjs"
import { contrast, setLook } from "../lib.mjs"
import { hydrated } from "../overlay-lib.mjs"

const NAV = 'nav[aria-label="주요 메뉴"]'
const LINK = `${NAV} a`
const NOW = `${NAV} a[aria-current="page"]`
const PILL = (sel) => `${sel} .kui-bottom-nav-icon`
const FOOT = '[data-slot="site-footer"]'
const tab = (t) =>
  t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
/** 휴대폰 너비로 막대 데모를 연다 */
const openPhone = async (t, width = 360) => {
  await t.page.setViewportSize({ width, height: 740 })
  await t.open({ shell: "bottom" })
  await hydrated(t, NAV)
}
/** 링크마다 [보이는 이름, 상자] */
const links = (t) =>
  t.page.locator(LINK).evaluateAll((as) =>
    as.map((a) => {
      const r = a.getBoundingClientRect()
      return {
        text: a.querySelector(".kui-nav-label")?.getAttribute("data-t"),
        x: r.x,
        w: r.width,
        h: r.height,
      }
    })
  )

const frame = {
  slug: "bottom-nav",
  path: "/frame-demo/site-frame",
  tests: {
    "bottom-nav 360 — nav 「주요 메뉴」 안 링크 다섯 · 지금 링크 하나만 aria-current=page · role=tab 0 · 수는 이름 뒤 「3개」":
      async (t) => {
        await openPhone(t)
        t.eq(await t.page.locator(NAV).count(), 1, "nav 하나")
        t.eq(await t.page.locator(LINK).count(), 5, "링크 다섯")
        t.eq(
          (await links(t)).map((l) => l.text),
          ["홈", "상품", "장바구니", "주문", "내 정보"],
          "차례"
        )
        t.eq(await t.page.locator(NOW).count(), 1, "지금 하나")
        t.eq(
          await t.page.locator(`${NOW} .kui-nav-label`).getAttribute("data-t"),
          "홈",
          "지금은 홈"
        )
        t.eq(
          await t.page
            .locator(`${NAV} [role="tab"], ${NAV} [role="tablist"]`)
            .count(),
          0,
          "탭 역할 없음"
        )
        const cart = await t.page.locator(LINK).nth(2).ariaSnapshot()
        t.ok(/장바구니\s*3개/.test(cart), `수가 이름 뒤 ${cart}`)
        t.eq(
          await t.page
            .locator(`${LINK} .kui-bottom-nav-icon`)
            .first()
            .getAttribute("aria-hidden"),
          "true",
          "아이콘은 읽지 않음"
        )
      },
    "bottom-nav 360 — 막대 아래 끝 = 화면 아래 끝 · 높이 56 이상 · 항목 너비 균등 · 누르는 칸 높이 48 이상":
      async (t) => {
        await openPhone(t)
        const bar = await t.box(NAV)
        const vh = await t.page.evaluate(() => window.innerHeight)
        t.near(bar.y + bar.h, vh, 0.5, "아래 끝 = 화면 아래")
        t.near(bar.x, 0, 0.5, "왼쪽 끝")
        t.ok(bar.h >= 56, `높이 ${bar.h}`)
        const ls = await links(t)
        for (const l of ls) {
          t.near(l.w, bar.w / 5, 1, `${l.text} 너비 균등`)
          t.ok(l.h >= 48, `${l.text} 높이 ${l.h}`)
        }
        for (let i = 1; i < ls.length; i++)
          t.ok(ls[i - 1].x < ls[i].x, `${ls[i - 1].text} → ${ls[i].text}`)
        t.eq(await t.overflow(), 0, "가로 넘침")
      },
    "bottom-nav 360 — 끝까지 내리면 마지막 내용(푸터)이 막대 위에서 끝남 · 문서 아래 여백 = 막대 높이":
      async (t) => {
        await openPhone(t)
        const bar = await t.box(NAV)
        t.eq(
          await t.page.evaluate(
            () => getComputedStyle(document.documentElement).paddingBottom
          ),
          `${bar.h}px`,
          "문서 아래 여백"
        )
        await t.scrolledTo(100000)
        const foot = await t.box(FOOT)
        const now = await t.box(NAV)
        t.ok(
          foot.y + foot.h <= now.y + 0.5,
          `푸터 끝 ${foot.y + foot.h} ≤ 막대 위 ${now.y}`
        )
      },
    "bottom-nav 1280 · 900 — 막대 숨김(navWideFrom 768부터 위 가로 메뉴가 대신) · 문서 아래 여백 0 · 600은 보임":
      async (t) => {
        for (const width of [1280, 900]) {
          await t.page.setViewportSize({ width, height: 800 })
          await t.open({ shell: "bottom" })
          t.eq(await t.page.locator(NAV).isVisible(), false, `${width} 숨김`)
          t.eq(
            await t.page.locator('[data-slot="nav-links"]').isVisible(),
            true,
            `${width} 가로 메뉴`
          )
          t.eq(
            await t.page.evaluate(
              () => getComputedStyle(document.documentElement).paddingBottom
            ),
            "0px",
            `${width} 문서 아래 여백`
          )
        }
        await t.page.setViewportSize({ width: 600, height: 800 })
        await t.open({ shell: "bottom" })
        t.eq(await t.page.locator(NAV).isVisible(), true, "600 보임")
      },
    "bottom-nav 모양 — 바탕 overlay · 위 1px separator · 지금 필 64×32 nav-active · 지금 글 foreground 600 · 나머지 muted · 아이콘 24 · 이름 --kui-x":
      async (t) => {
        await openPhone(t)
        t.eq(
          await t.css(NAV, "background-color"),
          await t.token(NAV, "overlay"),
          "바탕"
        )
        t.eq(await t.css(NAV, "border-top-width"), "1px", "위 선")
        t.eq(
          await t.css(NAV, "border-top-color"),
          await t.token(NAV, "separator"),
          "위 선 색"
        )
        const pill = await t.box(PILL(NOW))
        t.eq([pill.w, pill.h], [64, 32], "필 64×32")
        t.eq(
          await t.css(PILL(NOW), "background-color"),
          await t.token(NAV, "nav-active"),
          "필 바탕"
        )
        t.eq(
          await t.css(NOW, "color"),
          await t.token(NAV, "foreground"),
          "지금 글"
        )
        t.eq(await t.css(NOW, "font-weight"), "600", "지금 굵기")
        const other = `${LINK}:not([aria-current])`
        t.eq(
          await t.css(other, "color"),
          await t.token(NAV, "muted"),
          "나머지 글"
        )
        t.eq(
          await t.css(PILL(other), "background-color"),
          "rgba(0, 0, 0, 0)",
          "나머지 필 없음"
        )
        const svg = await t.box(`${PILL(NOW)} svg`)
        t.eq([svg.w, svg.h], [24, 24], "아이콘 24")
        t.eq(
          await t.css(NOW, "font-size"),
          await t.page.evaluate(() =>
            getComputedStyle(document.documentElement)
              .getPropertyValue("--kui-x")
              .trim()
          ),
          "이름 --kui-x"
        )
      },
    "bottom-nav 대비 — 네 테마 이름 muted/overlay · 지금 글 foreground/nav-active 4.5 이상 · 아이콘 3 이상":
      async (t) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await openPhone(t)
            await setLook(t.page, { kuiTheme: theme }, { on: "all" })
            const other = `${LINK}:not([aria-current])`
            const bg = await t.css(NAV, "background-color")
            const muted = await t.css(other, "color")
            const pillBg = await t.css(PILL(NOW), "background-color")
            const fg = await t.css(NOW, "color")
            t.ok(
              contrast(muted, bg) >= 4.5,
              `${theme} ${mode} 이름 ${contrast(muted, bg).toFixed(2)}`
            )
            t.ok(
              contrast(fg, pillBg) >= 4.5,
              `${theme} ${mode} 지금 ${contrast(fg, pillBg).toFixed(2)}`
            )
            t.ok(
              contrast(muted, bg) >= 3,
              `${theme} ${mode} 아이콘(글과 같은 색)`
            )
          }
      },
    "bottom-nav 키보드 — 푸터 다음 Tab 순서가 막대 항목 왼쪽에서 오른쪽(홈 → 내 정보)":
      async (t) => {
        await openPhone(t)
        await t.page.locator(`${FOOT} a`).last().focus()
        const got = []
        for (let i = 0; i < 5; i++) {
          await tab(t)
          got.push(
            await t.page.evaluate(() =>
              document.activeElement
                ?.closest('nav[aria-label="주요 메뉴"]')
                ?.contains(document.activeElement)
                ? document.activeElement
                    .querySelector(".kui-nav-label")
                    ?.getAttribute("data-t")
                : document.activeElement?.tagName
            )
          )
        }
        t.eq(got, ["홈", "상품", "장바구니", "주문", "내 정보"], "Tab 차례")
      },
    "bottom-nav 강제 색상 — 지금 필은 테두리로 구분 · 나머지 테두리 0":
      Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await openPhone(t)
          t.eq(
            await t.css(PILL(NOW), "border-top-style"),
            "solid",
            "지금 테두리"
          )
          t.eq(await t.css(PILL(NOW), "border-top-width"), "2px", "2px")
          t.eq(
            await t.css(
              PILL(`${LINK}:not([aria-current])`),
              "border-top-width"
            ),
            "0px",
            "나머지 테두리 0"
          )
        },
        { context: { forcedColors: "active" } }
      ),
    "bottom-nav axe — 네 테마 0": async (t) => {
      if (t.engine !== "chromium") return
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await openPhone(t)
          await setLook(t.page, { kuiTheme: theme }, { on: "all" })
          const v = (await axeViolations(t.page)).map(
            (y) => `${y.id} ×${y.n} ${y.target}`
          )
          t.eq(v, [], `${theme} ${mode}`)
        }
    },
  },
}

/** 컴포넌트 페이지 — 셸 데모 iframe 두 섹션(좁은 360 · 넓은) */
const page = {
  slug: "bottom-nav",
  tests: {
    "컴포넌트 페이지 — 360 iframe 안 막대가 보이고 넓은 iframe 안은 숨음":
      async (t) => {
        await t.open()
        const narrow = t.page.frameLocator('[data-testid="frame-narrow"]')
        const wide = t.page.frameLocator('[data-testid="frame-wide"]')
        await narrow.locator(NAV).waitFor({ state: "visible" })
        t.eq(await narrow.locator(LINK).count(), 5, "좁은 쪽 링크 다섯")
        await wide.locator('[data-slot="nav-links"]').waitFor()
        t.eq(await wide.locator(NAV).isVisible(), false, "넓은 쪽 숨김")
      },
  },
}

export default [page, frame]
