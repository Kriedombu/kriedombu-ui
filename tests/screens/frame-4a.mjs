// 4A 안내 한 페이지 — 명세 70 4A의 테스트(제목 60자 넘침 0 · 폰 세로 스크롤 0) · UC-4A-01-10 · 템플릿 공통
import { pressWhilePending } from "../behavior-lib.mjs"
import {
  addressCheck,
  begin,
  destinationCheck,
  hydrated,
  stateTests,
  until,
  withoutReviewBar,
} from "./_lib.mjs"

const box = (t, sel) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((el) => {
      const r = el.getBoundingClientRect()
      return { x: r.x, y: r.y, w: r.width, h: r.height, bottom: r.bottom }
    })

export default {
  slug: "frame-4a",
  path: "/screens/notice?kind=404",
  tests: {
    ...stateTests(),
    "UC-4A-01 404 셸 밖 — 큰 숫자 → 제목 → 설명 → 버튼(위 16 — 68 page · 70:347의 8과 다름은 05 줄) · 글 최대 400 · 위아래 48 · 좌우 16 · 전체 높이":
      async (t) => {
        await begin(t)
        await t.open()
        const err = '[data-slot="error-state"]'
        const code = await box(t, `${err} .kui-error-code`)
        const title = await box(t, `${err} h1`)
        const text = await box(t, `${err} .kui-error-text`)
        const acts = await box(t, `${err} .kui-error-actions`)
        t.ok(code.y < title.y && title.y < text.y && text.y < acts.y, "차례")
        const gap = acts.y - text.bottom
        // 68 page는 사이 8 + 위 16 = 24(50:495). 70:347 「위 8」과 다름은 05 줄 — 완료 형태(앱)가 같은 값인지 검사한다
        t.near(gap, 24, 1, "버튼 그룹 위(68 page)")
        await t.open({ kind: "done" })
        // 완료 형태도 68 page(overline) — 같은 컴포넌트이라 같은 간격
        const dt = await box(t, `${err} .kui-error-text`)
        const da = await box(t, `${err} .kui-error-actions`)
        t.near(da.y - dt.bottom, gap, 1, "완료 variant도 같은 간격")
        await t.open()
        const inner = await box(t, `${err} .kui-error-in`)
        t.ok(inner.w <= 400.5, `글 너비 ${inner.w}`)
        const pad = await t.$(err).evaluate((el) => {
          const s = getComputedStyle(el)
          return [s.paddingTop, s.paddingLeft]
        })
        t.eq(pad, ["48px", "16px"], "위아래 48 · 좌우 16(촘촘)")
        const h = await box(t, err)
        const top = await t.page.evaluate(() =>
          parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--kui-top-h"
            ) || "0"
          )
        )
        t.near(h.h, 900 - top, 1, "전체 높이(화면 − 위 밴드)")
      },
    "UC-4A-02 제목 h1이 「오류 404 — 」로 읽히고 큰 숫자는 aria-hidden": async (
      t
    ) => {
      await begin(t)
      await t.open()
      t.eq(await t.page.locator("h1").count(), 1, "h1 하나")
      const name = await t.page.locator("h1").evaluate((h) => h.textContent)
      t.ok(name.startsWith("오류 404 — "), `제목 ${name}`)
      t.eq(
        await t.$(".kui-error-code").getAttribute("aria-hidden"),
        "true",
        "큰 숫자"
      )
      t.eq(
        await t.page.locator("main#main[tabindex='-1']").count(),
        1,
        "main 하나"
      )
    },
    "UC-4A-03 완료 — 위 작은 글 「접수번호」(--x · muted · tabular-nums) · 큰 숫자 없음 · 68 page 한 컴포넌트":
      async (t) => {
        await begin(t)
        await t.open({ kind: "done" })
        const sel =
          '[data-slot="error-state"][data-variant="page"] .kui-error-overline'
        const p = t.page.locator(sel)
        t.eq(await p.count(), 1, "68 page의 위 작은 글")
        t.eq(await p.textContent(), "접수번호 A-012", "위 글")
        const s = await p.evaluate((el) => {
          const c = getComputedStyle(el)
          return [c.fontSize, c.fontVariantNumeric]
        })
        t.eq(s, ["12px", "tabular-nums"], "작은 글 · 숫자 너비")
        t.eq(
          await p.evaluate((el) => getComputedStyle(el).color),
          await t.token(sel, "muted"),
          "muted"
        )
        t.eq(await t.page.locator(".kui-error-code").count(), 0, "큰 숫자 없음")
        const [o, h] = [await box(t, sel), await box(t, "h1")]
        t.ok(o.y < h.y, "위 글이 제목 위")
        t.near(h.y - o.bottom, 8, 1, "위 글과 제목 사이 8")
      },
    "UC-4A-04 오류 → 다시 시도 두 번 — 받기 한 번 · 아이콘 한 바퀴 · primary 버튼은 채움(오른쪽)":
      async (t) => {
        await begin(t)
        await t.open({ kind: "500" })
        const btn = t.page.getByRole("button", { name: "다시 시도" })
        await hydrated(t, '[data-slot="error-state"] button')
        t.ok(
          await btn.evaluate(
            (b) =>
              b.closest("[data-variant]")?.dataset.variant === "primary" ||
              b.dataset.variant === "primary"
          ),
          "primary 버튼 채움"
        )
        const home = await box(t, '[data-slot="error-state"] a')
        const retry = await btn.boundingBox()
        t.ok(home.x < retry.x, "보조 왼쪽 · 주 오른쪽")
        // 두 번째 클릭은 첫 받기를 붙잡아 둔 동안 — 실제 시간에 맡기면 부하에서 첫 받기가 끝난 뒤에 온다(pressWhilePending)
        t.eq(await pressWhilePending(t, btn), 1, "다시 받기 한 번")
      },
    "UC-4A-05 권한 없음 — 같은 템플릿 · 버튼 둘(보조 왼쪽 · 주 오른쪽)": async (
      t
    ) => {
      await begin(t)
      await t.open({ kind: "403" })
      const b = t.page.locator(
        '[data-slot="error-state"] .kui-error-actions > *'
      )
      t.eq(await b.count(), 2, "버튼 둘")
      const [a, c] = [
        await b.nth(0).boundingBox(),
        await b.nth(1).boundingBox(),
      ]
      t.ok(a.x < c.x, "보조 왼쪽")
      t.eq(await b.nth(1).textContent(), "홈으로", "주 오른쪽 홈으로")
    },
    "UC-4A-07 긴 제목 60자 · 375 · 320 — 넘침 0 · 세로 스크롤 0 · 버튼 같은 너비로 꽉 참":
      async (t) => {
        await begin(t)
        for (const w of [375, 320]) {
          await t.page.setViewportSize({ width: w, height: 667 })
          await t.open({ state: "long" })
          await withoutReviewBar(t)
          const m = await t.page.evaluate(() => ({
            x:
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
            y: document.documentElement.scrollHeight - window.innerHeight,
          }))
          t.eq(m.x, 0, `${w} 가로 넘침`)
          t.ok(m.y <= 0, `${w} 세로 스크롤 ${m.y}`)
          const b = t.page.locator(
            '[data-slot="error-state"] .kui-error-actions .kui-button'
          )
          const [a, c] = [
            await b.nth(0).boundingBox(),
            await b.nth(1).boundingBox(),
          ]
          t.near(a.width, c.width, 1, `${w} 같은 너비`)
        }
      },
    "UC-4A-08 완료에서 새로고침 — 같은 완료 · 보내는 요청 0": async (t) => {
      await begin(t)
      await t.open({ kind: "done" })
      const sent = []
      t.page.on("request", (r) => r.method() === "POST" && sent.push(r.url()))
      await t.page.reload({ waitUntil: "load" })
      t.eq(
        await t.page.locator("h1").textContent(),
        "접수를 마쳤습니다",
        "같은 완료"
      )
      t.eq(sent.length, 0, "다시 보내지 않음")
    },
    "UC-4A-09 들어오면 제목에 포커스 → Tab 보조 → 주": async (t) => {
      await begin(t)
      await t.open()
      await until(t, () => document.activeElement?.tagName === "H1")
      // 웹킷은 기본 설정에서 Tab이 링크에 서지 않는다 — Option+Tab
      await t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
      t.eq(
        (
          await t.page.evaluate(() => document.activeElement?.textContent)
        )?.trim(),
        "뒤로",
        "보조"
      )
      await t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
      t.eq(
        (
          await t.page.evaluate(() => document.activeElement?.textContent)
        )?.trim(),
        "홈으로",
        "주"
      )
    },
    "UC-4A-10 자바스크립트 끔 — 글과 「홈으로」 링크가 그대로 동작": async (
      t,
      { ctx }
    ) => {
      const browser = ctx.browser()
      const off = await browser.newContext({
        javaScriptEnabled: false,
        locale: "ko-KR",
      })
      const page = await off.newPage()
      try {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await page.goto(`${t.base}/screens/notice?kind=404`)
        t.ok(
          (await page.locator("h1").textContent()).includes(
            "페이지를 찾을 수 없습니다"
          ),
          "글"
        )
        await page.getByRole("link", { name: "홈으로" }).click()
        await page.waitForURL(/\/screens\/products/)
        t.ok((await page.locator("h1").count()) === 1, "옮긴 화면")
      } finally {
        await off.close()
      }
    },
    "주소 대조(실행) — 링크가 모두 열림": (t) => addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
