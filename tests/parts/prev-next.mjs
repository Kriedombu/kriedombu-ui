// 120 PrevNext — 명세 60의 테스트 줄 · UC-120 · 05 60·70-11
import { axe } from "../axe.mjs"

const btn = (t, id, name) =>
  t.page
    .locator(`[data-testid="${id}"]`)
    .getByRole("button", { name, exact: true })
const of = (t, id) =>
  t.$(`[data-testid="${id}"] .kui-prev-next-of`).textContent()

export default {
  slug: "prev-next",
  tests: {
    "다음 — 「4 / 12」 · onChange 한 번 · 가운데 글 너비가 바뀌어도 버튼이 움직이지 않음":
      async (t) => {
        await t.open()
        const next = btn(t, "pn", "다음")
        const x0 = (await next.boundingBox()).x
        await next.click()
        t.eq(await of(t, "pn"), "4 / 12", "글")
        t.eq(await t.$("@log").textContent(), "4", "onChange")
        for (let i = 0; i < 6; i++) await next.click()
        t.eq(await of(t, "pn"), "10 / 12", "두 자리")
        t.near((await next.boundingBox()).x, x0, 0.5, "자리 그대로")
        const c = '[data-testid="pn"] .kui-prev-next-of'
        t.ok((await t.rect(c)).w >= 64, "최소 64")
        t.eq(
          await t.css(c, "font-variant-numeric"),
          "tabular-nums",
          "숫자 너비"
        )
        t.eq(
          await t.css(c, "color"),
          await t.token("@pn", "muted"),
          "보조 텍스트"
        )
      },
    "끝에 닿으면 그 버튼 비활성(0.5) · 포커스는 가운데 글로(body로 빠지지 않음) · 1에서도":
      async (t) => {
        await t.open()
        await btn(t, "end", "다음").focus()
        await t.page.keyboard.press("Enter")
        await t.page.waitForFunction(() =>
          document.activeElement?.classList.contains("kui-prev-next-of")
        )
        t.eq(await of(t, "end"), "12 / 12", "끝")
        t.eq(await btn(t, "end", "다음").isDisabled(), true, "꺼짐")
        t.eq(
          await btn(t, "end", "다음").evaluate(
            (e) => getComputedStyle(e).opacity
          ),
          "0.5",
          "흐림"
        )
        await btn(t, "first", "이전").focus()
        await t.page.keyboard.press("Space")
        await t.page.waitForFunction(
          () =>
            document.activeElement?.closest('[data-testid="first"]') &&
            document.activeElement.classList.contains("kui-prev-next-of")
        )
        t.eq(await of(t, "first"), "1 / 12", "처음")
      },
    "빠르게 두 번 — 끝에서 멈춤(13으로 부르지 않음)": async (t) => {
      await t.open()
      // 시계무관: 누를 때마다 한 칸(처리 중 · 타이머 없음) · 끝에서 멈춤 — 사이와 무관
      await t.dbl(btn(t, "end", "다음"))
      t.eq(await of(t, "end"), "12 / 12", "끝")
    },
    "읽기 — nav 「항목 이동」 · 버튼 「이전」 「다음」 · 가운데 글은 status가 아님":
      async (t) => {
        await t.open()
        t.eq(await t.$("@pn").getAttribute("aria-label"), "항목 이동", "이름")
        t.eq(await btn(t, "pn", "이전").count(), 1, "이전")
        t.eq(await btn(t, "pn", "다음").count(), 1, "다음")
        t.eq(
          await t.page.locator('[data-testid="pn"] [role="status"]').count(),
          0,
          "status 아님"
        )
      },
    "링크 꼴 — 없는 쪽은 자리만 남기고 감춤(Tab · 읽기에서 빠짐) · 다음은 링크":
      async (t) => {
        await t.open()
        const nav = t.page.locator('[data-testid="link-first"]')
        t.eq(await nav.getByRole("link").count(), 1, "링크 하나")
        t.eq(
          await nav.getByRole("link").getAttribute("href"),
          "/parts/prev-next?i=2",
          "주소"
        )
        const off = nav.locator(".kui-prev-next-off")
        t.eq(
          await off.evaluate((e) => getComputedStyle(e).visibility),
          "hidden",
          "감춤"
        )
        t.eq(await off.getAttribute("aria-hidden"), "true", "읽기에서 빠짐")
        const mid = await t.rect('[data-testid="link-mid"] .kui-prev-next-of')
        const first = await t.rect(
          '[data-testid="link-first"] .kui-prev-next-of'
        )
        t.near(first.x, mid.x, 0.5, "가운데 글 자리 그대로")
        t.eq(
          await t.page
            .locator('[data-testid="link-mid"]')
            .getByRole("link")
            .count(),
          2,
          "가운데는 둘 다 링크"
        )
      },
    "화살표 여백 — 그림 쪽 보이는 여백과 글 쪽 여백이 1px 안": async (t) => {
      await t.open()
      for (const name of ["이전", "다음"]) {
        const m = await btn(t, "pn", name).evaluate((b) => {
          const r = b.getBoundingClientRect()
          // 획을 뺀 그림 상자(엔진마다 getBoundingClientRect가 획을 넣고 빼는 것이 달라 getBBox로)
          const path = b.querySelector("svg path")
          const bb = path.getBBox()
          const m = path.getScreenCTM()
          const p = {
            left: m.e + bb.x * m.a,
            right: m.e + (bb.x + bb.width) * m.a,
          }
          const label =
            b.querySelector(".kui-label") ??
            b.querySelector("span:not(.kui-button-icon)")
          const range = document.createRange()
          range.selectNodeContents(label)
          const l = range.getBoundingClientRect()
          // 획 두께 2(16/24 배율)의 반을 더한 잉크 끝
          const ink = (2 * 16) / 24 / 2
          return b.textContent.startsWith("이전")
            ? [p.left - ink - r.left, r.right - l.right]
            : [r.right - (p.right + ink), l.left - r.left]
        })
        t.near(m[0], m[1], 1, `${name} ${m}`)
      }
    },
    "전체 0은 그리지 않음 · 범위 밖은 자름 · 하나뿐은 둘 다 꺼짐": async (
      t
    ) => {
      await t.open()
      t.eq(await t.$("@zero-box").innerHTML(), "", "0")
      t.eq(await of(t, "over"), "12 / 12", "13 → 12")
      t.eq(await of(t, "one"), "1 / 1", "하나")
      t.eq(await btn(t, "one", "이전").isDisabled(), true, "이전 꺼짐")
      t.eq(await btn(t, "one", "다음").isDisabled(), true, "다음 꺼짐")
    },
    "320 · 밀도 셋 — 한 줄 · 넘침 0 · 버튼 32 · 40 · 48 · 사이 8": async (
      t
    ) => {
      await t.page.setViewportSize({ width: 320, height: 800 })
      for (const [d, h] of [
        ["compact", 32],
        ["regular", 40],
        ["roomy", 48],
      ]) {
        await t.open({ density: d })
        t.eq(await t.overflow(), 0, `${d} 넘침`)
        const b = await btn(t, "narrow", "이전").boundingBox()
        t.eq(b.height, h, `${d} 높이`)
        t.eq(await t.css("@narrow", "column-gap"), "8px", "사이")
        t.ok((await t.rect("@narrow")).h <= h + 0.5, `${d} 한 줄`)
      }
    },
    "인쇄에서 사라짐": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(await t.css("@pn", "display"), "none", "인쇄")
    },
    "axe — 네 테마": async (t) => {
      if (t.engine !== "chromium") return
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme, mode })
          t.eq(await axe(t.page), "", `${theme} ${mode}`)
        }
    },
  },
}
