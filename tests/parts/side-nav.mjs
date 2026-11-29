// 81 SideNav 뼈대 — 명세 60의 시험 줄 · UC-81 · 05 60-4 · 60·70-2 · 3 · 9
import { axe } from "../axe.mjs"

const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)
const side = '[data-testid="side"]'
const toggle = (t) => t.page.locator('[data-testid="rail"]')

export default {
  slug: "side-nav",
  tests: {
    "펼침 — 폭 256 · 항목 40 · 모서리 8 · 14/20 500 · 지금 = --nav-active + 왼쪽 2px --accent 띠 · 품은 묶음은 글과 아이콘만":
      async (t) => {
        await t.open({ theme: "admin" })
        t.eq((await t.rect(side)).w, 256, "폭")
        const cur = `${side} [aria-current="page"]`
        t.eq(await t.page.locator(cur).count(), 1, "지금 하나")
        t.eq(
          await t.page.locator(cur).textContent(),
          "주문 등록",
          "가장 구체적인 하나"
        )
        const r = await t.rect(cur)
        t.eq(r.h, 40, "높이")
        t.eq(await t.css(cur, "border-top-left-radius"), "8px", "모서리")
        t.eq(await t.css(cur, "font-size"), "14px", "글")
        t.eq(await t.css(cur, "font-weight"), "500", "굵기")
        t.eq(
          await t.css(cur, "background-color"),
          await t.token(side, "nav-active"),
          "바탕"
        )
        const band = await t.page.locator(cur).evaluate((el) => {
          const s = getComputedStyle(el, "::before")
          return [s.width, s.backgroundColor]
        })
        t.eq(band, ["2px", await t.token(side, "accent")], "띠")
        const bandX = await t.page.locator(cur).evaluate((el) => {
          const panel = el.closest(".kui-side-panel").getBoundingClientRect()
          const b = el.getBoundingClientRect()
          return (
            b.left +
            parseFloat(getComputedStyle(el, "::before").left) -
            panel.left
          )
        })
        t.near(bandX, 0, 0.5, "판 왼쪽 끝")
        const group = `${side} [aria-current="true"]`
        t.eq(await t.page.locator(group).count(), 1, "품은 묶음")
        t.eq(
          await t.css(group, "background-color"),
          "rgba(0, 0, 0, 0)",
          "묶음은 바탕 없음"
        )
        t.eq(
          await t.css(group, "color"),
          await t.css(cur, "color"),
          "묶음 글색"
        )
      },
    "접기 단추 — 256 → 72 · 200ms · 판은 고정 폭(글이 세로로 서지 않음) · aria-expanded · 이름 바뀜":
      async (t) => {
        await t.open()
        const b = toggle(t)
        t.eq(await b.getAttribute("aria-label"), "메뉴 접기", "이름")
        t.eq(await b.getAttribute("aria-expanded"), "true", "펼침")
        t.eq(
          await b.getAttribute("aria-controls"),
          await t.$(side).getAttribute("id"),
          "aria-controls"
        )
        t.ok(/0\.2s/.test(await t.css(side, "transition-duration")), "200ms")
        await t.page.evaluate(() => {
          window.__tall = 0
          const el = document.querySelector(
            '[data-testid="side"] .kui-side-label'
          )
          const o = () => {
            window.__tall = Math.max(
              window.__tall,
              el.getBoundingClientRect().height
            )
            if (performance.now() < window.__until) requestAnimationFrame(o)
          }
          window.__until = performance.now() + 600
          o()
        })
        await b.click()
        await t.page.waitForFunction(
          () =>
            document
              .querySelector('[data-testid="side"]')
              .getBoundingClientRect().width === 72
        )
        t.ok(
          (await t.page.evaluate(() => window.__tall)) <= 20.5,
          "글 높이 한 줄 그대로"
        )
        t.eq(await b.getAttribute("aria-label"), "메뉴 펼치기", "이름")
        t.eq(await b.getAttribute("aria-expanded"), "false", "접힘")
        t.eq((await t.rect(`${side} .kui-side-panel`)).w, 72, "판 72")
      },
    "접힌 채 새로 고침 — 첫 그림부터 72(쿠키 값) · 깜박임 0": async (t) => {
      await t.page.addInitScript(() => {
        window.__widths = []
        new MutationObserver(() => {
          const el = document.querySelector('[data-testid="side"]')
          if (el) window.__widths.push(el.getBoundingClientRect().width)
        }).observe(document, {
          subtree: true,
          childList: true,
          attributes: true,
        })
      })
      const res = await t.page.request.get(`${t.base}/parts/side-nav?rail=1`)
      t.ok(
        /data-slot="side-nav"[^>]*data-rail=""|data-rail=""[^>]*data-slot="side-nav"/.test(
          await res.text()
        ),
        "서버 HTML"
      )
      await t.open({ rail: "1" })
      const ws = await t.page.evaluate(() => window.__widths)
      t.ok(ws.length > 0 && ws.every((w) => w === 72), `폭 ${[...new Set(ws)]}`)
    },
    "접힌 항목 — 훑으면 풍선이 바로(0.1초 안) · 앞 풍선은 바로 사라짐 · 이름은 숨은 글 한 번":
      async (t) => {
        await t.open({ rail: "1" })
        const items = t.page.locator(`${side} .kui-side-item`)
        const t0 = Date.now()
        await items.nth(0).hover()
        await t.page.waitForSelector('[role="tooltip"]')
        t.ok(Date.now() - t0 < 600, "바로")
        t.eq(
          await t.page.locator('[role="tooltip"]').textContent(),
          "대시보드",
          "글"
        )
        await items.nth(1).hover()
        await t.page.waitForFunction(
          () =>
            [...document.querySelectorAll('[role="tooltip"]')]
              .map((x) => x.textContent)
              .join() === "주문"
        )
        t.eq(await t.page.locator('[role="tooltip"]').count(), 1, "겹침 0")
        t.eq(
          await items.nth(0).getAttribute("aria-describedby"),
          null,
          "describedby 없음"
        )
        t.eq(
          await t.page
            .locator(side)
            .getByRole("link", { name: "대시보드", exact: true })
            .count(),
          1,
          "이름"
        )
      },
    "접힌 항목 — 지연 0 풍선을 쓰는지(코드 값)": async (t) => {
      await t.open({ rail: "1" })
      await t.page.evaluate(() => {
        window.__open = 0
        new MutationObserver(() => {
          if (document.querySelector('[role="tooltip"]') && !window.__open)
            window.__open = performance.now()
        }).observe(document.body, { childList: true, subtree: true })
      })
      const item = t.page.locator(`${side} .kui-side-item`).nth(2)
      const box = await item.boundingBox()
      const at = await t.page.evaluate(() => performance.now())
      await t.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await t.page.waitForSelector('[role="tooltip"]')
      const dt = (await t.page.evaluate(() => window.__open)) - at
      t.ok(dt < 100, `0.1초 안 ${dt.toFixed(0)}ms`)
    },
    "키보드 — 접힌 채 Tab에 풍선 · Esc에 닫힘(초점 그대로) · 떠나면 닫힘 · 고리 안쪽 2px":
      async (t) => {
        await t.open({ rail: "1" })
        const items = t.page.locator(`${side} .kui-side-item`)
        await items.nth(0).focus()
        await tab(t)
        await t.page.waitForSelector('[role="tooltip"]')
        const ring = await t.page.evaluate(() => {
          const s = getComputedStyle(document.activeElement)
          return [s.outlineWidth, s.outlineOffset]
        })
        t.eq(ring, ["2px", "-2px"], "고리")
        await t.page.keyboard.press("Escape")
        await t.page.waitForSelector('[role="tooltip"]', { state: "detached" })
        t.ok(
          await t.page.evaluate(() =>
            document.activeElement?.classList.contains("kui-side-item")
          ),
          "초점 그대로"
        )
        await tab(t)
        await t.page.waitForSelector('[role="tooltip"]')
        await t.page.evaluate(() => document.activeElement.blur())
        await t.page.waitForSelector('[role="tooltip"]', { state: "detached" })
      },
    "터치 — 접힌 항목을 누르면 풍선 없이 이동": Object.assign(
      async (t) => {
        if (t.engine === "firefox") return
        await t.open({ rail: "1" })
        await t.page.locator(`${side} .kui-side-item`).nth(0).tap()
        await t.page.waitForURL("**/parts/side-nav?at=home")
        t.eq(await t.page.locator('[role="tooltip"]').count(), 0, "풍선 없음")
      },
      { context: { hasTouch: true, isMobile: true } }
    ),
    "Branch — 펼친 것은 하위가 열리고 닫힘(하위 왼쪽 32) · 지금 위치를 품은 것은 늘 열림(aria-disabled) · 접힌 것은 첫 하위로 가는 아이콘":
      async (t) => {
        await t.open()
        const prod = t.page.locator(`${side} button`, { hasText: "상품" })
        t.eq(await prod.getAttribute("aria-expanded"), "false", "닫힘")
        await prod.click()
        t.eq(await prod.getAttribute("aria-expanded"), "true", "열림")
        const sub = t.page.locator(`${side} a`, { hasText: "재고" })
        await sub.waitFor()
        const subX = (await sub.boundingBox()).x
        const parentX = (await prod.boundingBox()).x
        t.near(subX - parentX, 32, 0.5, "하위 왼쪽 32")
        await prod.click()
        await t.page.waitForFunction(
          () =>
            [...document.querySelectorAll('[data-testid="side"] button')]
              .find((b) => b.textContent.includes("상품"))
              ?.getAttribute("aria-expanded") === "false"
        )
        const order = t.page.locator(`${side} button`, { hasText: "주문" })
        t.eq(
          await order.getAttribute("aria-expanded"),
          "true",
          "품은 것은 열림"
        )
        t.eq(await order.getAttribute("aria-disabled"), "true", "막힌 단추")
        t.eq(
          await order.evaluate((e) => getComputedStyle(e).opacity),
          "1",
          "흐리지 않음"
        )
        await order.click({ force: true })
        t.eq(
          await order.getAttribute("aria-expanded"),
          "true",
          "눌러도 열린 채"
        )
        await toggle(t).click()
        await t.page.waitForFunction(
          () =>
            document
              .querySelector('[data-testid="side"]')
              .getBoundingClientRect().width === 72
        )
        const railOrder = t.page
          .locator(side)
          .getByRole("link", { name: "주문", exact: true })
        t.eq(
          await railOrder.getAttribute("href"),
          "/parts/side-nav?at=orders",
          "첫 하위"
        )
      },
    "좁은 폭 — 셸 767은 메뉴 단추 + 왼쪽 서랍 288 · 링크에 닫힘 · 768은 막대":
      async (t) => {
        for (const [w, wide] of [
          [767, false],
          [768, true],
        ]) {
          await t.page.setViewportSize({ width: w + 32, height: 800 })
          await t.open()
          t.eq((await t.rect("@shell")).w, w, "셸 폭")
          t.eq(await t.page.locator(side).isVisible(), wide, `${w} 막대`)
          t.eq(
            await t.page.locator('[data-testid="trigger"] button').isVisible(),
            !wide,
            `${w} 단추`
          )
          t.eq(await toggle(t).isVisible(), wide, `${w} 접기 단추`)
        }
        await t.page.setViewportSize({ width: 767 + 32, height: 800 })
        await t.open()
        await t.page.locator('[data-testid="trigger"] button').click()
        const dlg = t.page.getByRole("dialog", { name: "메뉴" })
        await dlg.waitFor()
        // 왼쪽에서 들어오는 동안에도 「x ≤ 1」은 맞다 — 다 들어온 뒤의 자리(x = 0 ±1)를 잰다
        const box = await t.box(dlg)
        t.near(box.width, 288, 1, "288")
        t.near(box.x, 0, 1, "왼쪽")
        await dlg.getByRole("link", { name: "거래처", exact: true }).click()
        await t.page.waitForURL("**/parts/side-nav?at=accounts")
        await dlg.waitFor({ state: "detached" })
      },
    "조절됨 — 눌러도 접히지 않고 onRailChange(true) 한 번": async (t) => {
      await t.open()
      await t.page.locator('[data-testid="rail-c"]').click()
      // 알림이 그려진 뒤(접는 렌더가 있었다면 같은 때) 접기 움직임(0.2초)이 있었다면 끝난 뒤의 폭 — 첫머리는 아직 256이라 바로 재면 맞아 버린다
      await t.page
        .waitForFunction(
          () =>
            document.querySelector('[data-testid="asked"]')?.textContent ===
            "true",
          null,
          { timeout: 5000 }
        )
        .catch(() => {})
      t.eq(await t.$("@asked").textContent(), "true", "알림")
      await t.frames(2)
      t.eq((await t.box('[data-testid="side-c"]')).w, 256, "그대로")
    },
    "메뉴 60개 · 긴 이름 — 판 안에서 스크롤 · 아래 자리가 남음 · 넘침 0":
      async (t) => {
        await t.open()
        const sc = await t
          .$('[data-testid="side-many"] .kui-side-scroll')
          .evaluate((el) => [
            el.scrollHeight > el.clientHeight,
            getComputedStyle(el).overflowY,
          ])
        t.eq(sc, [true, "auto"], "스크롤")
        const foot = await t.rect('[data-testid="side-many"] .kui-side-foot')
        const box = await t.rect('[data-testid="side-many"]')
        t.ok(foot.bottom <= box.bottom + 0.5 && foot.h > 0, "아래 자리")
        await t.page.setViewportSize({ width: 320, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, "넘침")
      },
    "밀도와 무관한 고정 값 · 로고 줄만 --c-h + --gut × 1.5": async (t) => {
      for (const [d, logo] of [
        ["compact", 56],
        ["roomy", 72],
      ]) {
        await t.open({ density: d })
        t.eq((await t.rect(`${side} [aria-current="page"]`)).h, 40, `${d} 항목`)
        t.eq((await t.rect(side)).w, 256, `${d} 폭`)
        t.eq((await t.rect(`${side} .kui-side-brand`)).h, logo, `${d} 로고 줄`)
      }
    },
    "읽기 — aside + nav 「주 메뉴」 + 목록(묶음 제목이 이름)": async (t) => {
      await t.open()
      t.eq(await t.$(side).evaluate((e) => e.tagName), "ASIDE", "aside")
      t.eq(
        await t.$(`${side} nav`).getAttribute("aria-label"),
        "주 메뉴",
        "nav"
      )
      t.ok(
        (await t.$(side).ariaSnapshot()).includes('list "주문과 거래"'),
        "묶음 이름"
      )
    },
    "움직임 줄이기 — 전환 없음": Object.assign(
      async (t) => {
        await t.open()
        t.ok(
          parseFloat(await t.css(side, "transition-duration")) < 0.02,
          "전환"
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "강제 색 — 왼쪽 띠가 보임": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        const cur = `${side} [aria-current="page"]`
        t.eq(await t.css(cur, "border-left-width"), "2px", "띠(테두리)")
      },
      { context: { forcedColors: "active" } }
    ),
    "인쇄에서 사라짐": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(await t.css(side, "display"), "none", "인쇄")
    },
    "axe — 네 테마 · 접힘 · 연 서랍": async (t) => {
      if (t.engine !== "chromium") return
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme, mode })
          t.eq(await axe(t.page), "", `${theme} ${mode}`)
        }
      await t.page.emulateMedia({ colorScheme: "light" })
      await t.open({ rail: "1" })
      t.eq(await axe(t.page), "", "접힘")
      await t.page.setViewportSize({ width: 600, height: 800 })
      await t.open()
      await t.page.locator('[data-testid="trigger"] button').click()
      await t.page.getByRole("dialog").waitFor()
      await t.wait(400)
      t.eq(await axe(t.page, '[role="dialog"]'), "", "서랍")
    },
  },
}
