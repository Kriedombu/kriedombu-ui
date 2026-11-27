// 78 AnchorNav — 명세 60의 시험 줄 · UC-78
import { axe } from "../axe.mjs"

const link = (t, id, name) =>
  t.page.locator(`[data-testid="${id}"] a`, { hasText: name })
/** 스크롤이 멈출 때까지 */
const settle = (t) =>
  t.page.waitForFunction(
    () =>
      new Promise((r) => {
        let y = scrollY
        let n = 0
        const tick = () => {
          if (scrollY === y) n++
          else n = 0
          y = scrollY
          if (n > 6) r(true)
          else requestAnimationFrame(tick)
        }
        tick()
      }),
    null,
    { timeout: 5000 }
  )
const gap = (t, id) =>
  t.page.evaluate((h) => {
    const head = document
      .querySelector('[data-slot="site-header"]')
      .getBoundingClientRect()
    return document.getElementById(h).getBoundingClientRect().top - head.bottom
  }, id)

export default {
  slug: "anchor-nav",
  tests: {
    "누르면 그 구역으로 — 제목이 머리글 아래 12 이상(머리글 두 높이) · 초점이 제목으로":
      async (t) => {
        await t.open()
        // 머리글이 두꺼운 때(처음) — 맨 위에서 누름
        await link(t, "nav", "담당자").click()
        await settle(t)
        let g = await gap(t, "person")
        t.ok(g >= 11, `처음 높이 ${g}`)
        t.eq(await t.focused(), "h-person", "초점")
        t.eq(
          await t.$("@h-person").getAttribute("tabindex"),
          "-1",
          "tabIndex -1을 줌"
        )
        // 얇아진 때 — 다른 구역에서 위로 올라가 누름
        await t.page.evaluate(() => window.scrollTo(0, 400))
        await t.wait(300)
        t.eq(
          await t.$("@header").getAttribute("data-scrolled"),
          "",
          "얇아진 머리글"
        )
        // 링크로 스크롤해 가면 머리글이 다시 두꺼워진다 — 그 자리에서 누름 사건만
        await link(t, "nav", "배송").evaluate((el) => el.click())
        await settle(t)
        t.eq(
          await t.$("@header").getAttribute("data-scrolled"),
          "",
          "얇은 채 도착"
        )
        g = await gap(t, "delivery")
        t.ok(g >= 11, `얇은 높이 ${g}`)
        t.ok(t.page.url().endsWith("#delivery"), "주소 해시")
      },
    "키보드 — Enter 뒤 초점이 구역 제목, 다음 Tab은 구역 안 첫 누르는 것":
      async (t) => {
        await t.open()
        await link(t, "nav", "비밀번호").focus()
        await t.page.keyboard.press("Enter")
        await settle(t)
        t.eq(await t.focused(), "h-password", "제목")
        await t.page.keyboard.press("Tab")
        t.eq(await t.focused(), "btn-password", "구역 안 첫 단추")
      },
    "읽기 — nav 이름 = label + 목록 · 지금 구역 표시가 생기지 않음": async (
      t
    ) => {
      await t.open()
      t.eq(
        await t.$("@nav").getAttribute("aria-label"),
        "설정 바로가기",
        "이름"
      )
      t.eq(
        await t.page.locator('[data-testid="nav"] ul > li').count(),
        4,
        "목록"
      )
      await t.page.evaluate(() => window.scrollTo(0, 1600))
      await t.wait(300)
      t.eq(
        await t.page.locator('[data-testid="nav"] [aria-current]').count(),
        0,
        "지금 표시 없음"
      )
    },
    "링크는 75 글 링크 · 높이 24 이상 · 사이 8 · 320에서 여덟이 줄바꿈": async (
      t
    ) => {
      await t.page.setViewportSize({ width: 320, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      const a = link(t, "eight", "회사")
      t.eq(await a.getAttribute("data-slot"), "text-link", "75")
      t.ok((await a.boundingBox()).height >= 24, "24")
      t.eq(await t.css('[data-testid="eight"] ul', "column-gap"), "8px", "사이")
      t.ok((await t.rect("@eight")).h > 30, "줄바꿈")
    },
    "움직임 줄이기 — 바로 감(부드러운 스크롤 없음)": Object.assign(
      async (t) => {
        await t.open()
        await link(t, "nav", "배송").click()
        // 다음 그림 틀에 이미 도착
        await t.page.evaluate(
          () => new Promise((r) => requestAnimationFrame(r))
        )
        const g = await gap(t, "delivery")
        t.ok(g >= 11 && g < 40, `바로 ${g}`)
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "새로고침 — 해시 구역이 머리글에 가리지 않음 · 뒤로는 누르기 전 자리(서버 부름 없음)":
      async (t) => {
        await t.page.goto(`${t.base}/parts/anchor-nav#password`, {
          waitUntil: "load",
        })
        await t.page.evaluate(() => document.fonts.ready)
        await settle(t)
        t.ok((await gap(t, "password")) >= 0, "가리지 않음")
        await t.open()
        let requests = 0
        t.page.on("request", (r) => {
          if (r.resourceType() === "document" || r.url().includes("_rsc"))
            requests++
        })
        const y0 = await t.page.evaluate(() => scrollY)
        await link(t, "nav", "배송").click()
        await settle(t)
        await t.page.goBack()
        await settle(t)
        t.near(await t.page.evaluate(() => scrollY), y0, 2, "뒤로 자리")
        t.eq(requests, 0, "서버 부름")
      },
    "붙기 전에도 앵커 링크(href=#id) · 인쇄에서 사라짐": async (t) => {
      const res = await t.page.request.get(`${t.base}/parts/anchor-nav`)
      t.ok((await res.text()).includes('href="#person"'), "서버 HTML")
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(await t.css("@nav", "display"), "none", "인쇄")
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
