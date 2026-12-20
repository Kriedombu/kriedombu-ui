// 81 SideNav 뼈대 — 명세 60의 테스트 · UC-81 · 05 60-4 · 60·70-2 · 3 · 9
import { axe } from "../axe.mjs"
import { WAIT_MS, headerH } from "../lib.mjs"

const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)
const side = '[data-testid="side"]'
const toggle = (t) => t.page.locator('[data-testid="rail"]')
// 접힘 하위 패널(W2 판정 11) — 그룹 버튼과 그 패널
const flyBtn = (t, name) =>
  t.page
    .locator(side)
    .getByRole("button", { name, exact: true })
    .and(t.page.locator('[data-slot="side-nav-fly-trigger"]'))
const flyOf = (t, name) =>
  flyBtn(t, name).locator("xpath=following-sibling::*[1]")
const expanded = (t, name) => flyBtn(t, name).getAttribute("aria-expanded")
/** 열림 · 닫힘이 두 프레임 동안 그대로일 때의 값(패널은 모션이 없다 — React가 그린 뒤를 읽는다) */
const openState = async (t, name) => {
  await t.frames(2)
  return [
    await expanded(t, name),
    await flyOf(t, name).evaluate((e) => e.matches(":popover-open")),
  ]
}
/** 요소 가운데 */
const mid = async (loc) => {
  const b = await loc.boundingBox()
  return [b.x + b.width / 2, b.y + b.height / 2]
}
const focusedText = (t) =>
  t.page.evaluate(() => document.activeElement?.textContent?.trim() ?? "")

export default {
  slug: "side-nav",
  tests: {
    "W2 D2 81 데모 상단 바 = 로고 행 — 높이(헤더 식 headerH) · 아래 선 y · 선 두께 같음(세 밀도 × 두 테마 × 펼침 · 접힘)":
      async (t) => {
        for (const rail of ["0", "1"])
          for (const density of ["compact", "regular", "roomy"])
            for (const mode of ["light", "dark"]) {
              await t.page.emulateMedia({ colorScheme: mode })
              await t.open({ density, mode, rail })
              // 사이드바 너비 모션이 끝난 뒤
              await t.box(`${side} .kui-side-brand`)
              const [bar, brand] = await t.page.evaluate((s) => {
                const r = (el) => {
                  const b = el.getBoundingClientRect()
                  return {
                    h: b.height,
                    bottom: b.bottom,
                    line: getComputedStyle(el).borderBottomWidth,
                  }
                }
                return [
                  r(document.querySelector('[data-testid="topbar"]')),
                  r(document.querySelector(`${s} .kui-side-brand`)),
                ]
              }, side)
              const what = `${rail === "1" ? "접힘" : "펼침"} ${density} ${mode}`
              t.eq(brand.h, headerH(density), `${what} 로고 행`)
              t.eq(bar.h, brand.h, `${what} 높이`)
              t.near(bar.bottom, brand.bottom, 0.01, `${what} 아래 선 y`)
              t.eq([bar.line, brand.line], ["1px", "1px"], `${what} 선 두께`)
            }
      },
    "펼침 — 너비 256 · 항목 40 · radius 8 · 14/20 500 · 지금 = --nav-active + 왼쪽 2px --accent 밴드 · 품은 그룹은 글과 아이콘만":
      async (t) => {
        await t.open({ theme: "admin" })
        t.eq((await t.rect(side)).w, 256, "너비")
        const cur = `${side} [aria-current="page"]`
        t.eq(await t.page.locator(cur).count(), 1, "지금 하나")
        t.eq(
          await t.page.locator(cur).textContent(),
          "주문 등록",
          "가장 구체적인 하나"
        )
        const r = await t.rect(cur)
        t.eq(r.h, 40, "높이")
        t.eq(await t.css(cur, "border-top-left-radius"), "8px", "radius")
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
        t.eq(band, ["2px", await t.token(side, "accent")], "밴드")
        const bandX = await t.page.locator(cur).evaluate((el) => {
          const panel = el.closest(".kui-side-panel").getBoundingClientRect()
          const b = el.getBoundingClientRect()
          return (
            b.left +
            parseFloat(getComputedStyle(el, "::before").left) -
            panel.left
          )
        })
        t.near(bandX, 0, 0.5, "패널 왼쪽 끝")
        const group = `${side} [aria-current="true"]`
        t.eq(await t.page.locator(group).count(), 1, "품은 그룹")
        t.eq(
          await t.css(group, "background-color"),
          "rgba(0, 0, 0, 0)",
          "그룹은 바탕 없음"
        )
        t.eq(
          await t.css(group, "color"),
          await t.css(cur, "color"),
          "그룹 글색"
        )
      },
    "접기 버튼 — 256 → 56(W2 판정 3-2) · 200ms · 패널은 고정 너비(글이 세로로 서지 않음) · aria-expanded · 이름 바뀜":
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
              .getBoundingClientRect().width === 56
        )
        t.ok(
          (await t.page.evaluate(() => window.__tall)) <= 20.5,
          "글 높이 한 줄 그대로"
        )
        t.eq(await b.getAttribute("aria-label"), "메뉴 펼치기", "이름")
        t.eq(await b.getAttribute("aria-expanded"), "false", "접힘")
        t.eq((await t.rect(`${side} .kui-side-panel`)).w, 56, "패널 56")
      },
    "접힌 채 새로 고침 — 첫 렌더부터 56(쿠키 값 · W2 판정 3-2) · 깜박임 0":
      async (t) => {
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
        t.ok(
          ws.length > 0 && ws.every((w) => w === 56),
          `너비 ${[...new Set(ws)]}`
        )
      },
    "접힌 항목 — 훑으면 툴팁이 바로(0.1초 안) · 앞 툴팁은 바로 사라짐 · 이름은 숨은 글 한 번(그룹이 아닌 링크 — 그룹은 하위 패널)":
      async (t) => {
        // 「바로」를 실제 시간(클릭 포함 0.6초)으로 측정하면 부하에서 올림 동작이 늘어 넘는다 — 쥔 시계로 앱 시간 0.1초 안(지연 200을 거치지 않음)
        await t.openHeld({ rail: "1" })
        const items = t.page.locator(`${side} .kui-side-item`)
        await items.nth(0).hover()
        await t.tick(99)
        await t.page.waitForSelector('[role="tooltip"]', { timeout: WAIT_MS })
        t.eq(await t.page.locator('[role="tooltip"]').count(), 1, "바로")
        t.eq(
          await t.page.locator('[role="tooltip"]').textContent(),
          "대시보드",
          "글"
        )
        await items.nth(3).hover()
        await t.tick(99)
        await t.page.waitForFunction(
          () =>
            [...document.querySelectorAll('[role="tooltip"]')]
              .map((x) => x.textContent)
              .join() === "거래처",
          null,
          { timeout: WAIT_MS }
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
    "접힌 항목 — 지연 0 툴팁을 쓰는지(코드 값)": async (t) => {
      await t.open({ rail: "1" })
      await t.page.evaluate(() => {
        window.__open = 0
        new MutationObserver(() => {
          if (document.querySelector('[role="tooltip"]') && !window.__open)
            window.__open = performance.now()
        }).observe(document.body, { childList: true, subtree: true })
      })
      const item = t.page.locator(`${side} .kui-side-item`).nth(4)
      const box = await item.boundingBox()
      const at = await t.page.evaluate(() => performance.now())
      await t.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await t.page.waitForSelector('[role="tooltip"]')
      const dt = (await t.page.evaluate(() => window.__open)) - at
      t.ok(dt < 100, `0.1초 안 ${dt.toFixed(0)}ms`)
    },
    "키보드 — 접힌 채 Tab에 툴팁 · Esc에 닫힘(포커스 그대로) · 떠나면 닫힘 · 고리 안쪽 2px":
      async (t) => {
        await t.open({ rail: "1" })
        const items = t.page.locator(`${side} .kui-side-item`)
        // 거래처 → 통계(그룹이 아닌 링크 — 그룹 버튼은 하위 패널을 연다)
        await items.nth(3).focus()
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
          "포커스 그대로"
        )
        await tab(t)
        await t.page.waitForSelector('[role="tooltip"]')
        await t.page.evaluate(() => document.activeElement.blur())
        await t.page.waitForSelector('[role="tooltip"]', { state: "detached" })
      },
    "터치 — 접힌 항목을 누르면 툴팁 없이 이동": Object.assign(
      async (t) => {
        if (t.engine === "firefox") return
        await t.open({ rail: "1" })
        await t.page.locator(`${side} .kui-side-item`).nth(0).tap()
        await t.page.waitForURL("**/parts/side-nav?at=home")
        t.eq(await t.page.locator('[role="tooltip"]').count(), 0, "툴팁 없음")
      },
      { context: { hasTouch: true, isMobile: true } }
    ),
    "Branch — 펼친 것은 하위가 열리고 닫힘(하위 왼쪽 32) · 지금 위치를 품은 것은 늘 열림(aria-current — 결정 174 B4) · 접힌 것은 옆 하위 패널을 여는 버튼(W2 판정 11)":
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
        t.eq(await order.getAttribute("aria-current"), "true", "지금 위치")
        t.eq(
          await order.getAttribute("aria-disabled"),
          null,
          "「사용불가」 아님"
        )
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
              .getBoundingClientRect().width === 56
        )
        t.eq(
          await t.page
            .locator(side)
            .getByRole("link", { name: "주문", exact: true })
            .count(),
          0,
          "접힌 그룹은 링크가 아님"
        )
        const railOrder = flyBtn(t, "주문")
        t.eq(
          await railOrder.getAttribute("aria-expanded"),
          "false",
          "닫힌 패널"
        )
        t.eq(
          await railOrder.getAttribute("aria-controls"),
          await flyOf(t, "주문").getAttribute("id"),
          "aria-controls = 하위 패널"
        )
        t.eq(await railOrder.getAttribute("aria-current"), "true", "품은 그룹")
      },
    "좁은 너비 — 셸 767은 메뉴 버튼 + 왼쪽 드로어 288 · 링크에 닫힘 · 768은 사이드바":
      async (t) => {
        for (const [w, wide] of [
          [767, false],
          [768, true],
        ]) {
          await t.page.setViewportSize({ width: w + 32, height: 800 })
          await t.open()
          t.eq((await t.rect("@shell")).w, w, "셸 너비")
          t.eq(await t.page.locator(side).isVisible(), wide, `${w} 사이드바`)
          t.eq(
            await t.page.locator('[data-testid="trigger"] button').isVisible(),
            !wide,
            `${w} 버튼`
          )
          t.eq(await toggle(t).isVisible(), wide, `${w} 접기 버튼`)
        }
        await t.page.setViewportSize({ width: 767 + 32, height: 800 })
        await t.open()
        await t.page.locator('[data-testid="trigger"] button').click()
        const dlg = t.page.getByRole("dialog", { name: "메뉴" })
        await dlg.waitFor()
        // 왼쪽에서 들어오는 동안에도 「x ≤ 1」은 맞다 — 다 들어온 뒤의 위치(x = 0 ±1)를 측정한다
        const box = await t.box(dlg)
        t.near(box.width, 288, 1, "288")
        t.near(box.x, 0, 1, "왼쪽")
        await dlg.getByRole("link", { name: "거래처", exact: true }).click()
        await t.page.waitForURL("**/parts/side-nav?at=accounts")
        await dlg.waitFor({ state: "detached" })
      },
    "제어됨 — 눌러도 접히지 않고 onRailChange(true) 한 번": async (t) => {
      await t.open()
      await t.page.locator('[data-testid="rail-c"]').click()
      // 알림이 그려진 뒤(접는 렌더가 있었다면 같은 때) 접기 모션(0.2초)이 있었다면 끝난 뒤의 너비 — 첫머리는 아직 256이라 바로 측정하면 맞아 버린다
      await t.page
        .waitForFunction(
          () =>
            document.querySelector('[data-testid="asked"]')?.textContent ===
            "true",
          null,
          { timeout: WAIT_MS }
        )
        .catch(() => {})
      t.eq(await t.$("@asked").textContent(), "true", "알림")
      await t.frames(2)
      t.eq((await t.box('[data-testid="side-c"]')).w, 256, "그대로")
    },
    "메뉴 60개 · 긴 이름 — 패널 안에서 스크롤 · 아래 슬롯이 남음 · 넘침 0":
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
        t.ok(foot.bottom <= box.bottom + 0.5 && foot.h > 0, "아래 슬롯")
        await t.page.setViewportSize({ width: 320, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, "넘침")
      },
    "밀도와 무관한 고정 값 · 로고 행은 상단 바와 같은 식 c-h + gut + k(촘촘 60 · 넉넉 80 — W2 판정 3-2)":
      async (t) => {
        for (const [d, logo] of [
          ["compact", 60],
          ["roomy", 80],
        ]) {
          await t.open({ density: d })
          t.eq(
            (await t.rect(`${side} [aria-current="page"]`)).h,
            40,
            `${d} 항목`
          )
          t.eq((await t.rect(side)).w, 256, `${d} 너비`)
          t.eq(
            (await t.rect(`${side} .kui-side-brand`)).h,
            logo,
            `${d} 로고 행`
          )
        }
      },
    "W2 판정 7 · 3-2 — 펼친 로고 행 60(촘촘 c-h + gut + k) · 고리 24 · 이름 14/20 600 · 고리↔글 12":
      async (t) => {
        await t.open()
        const [row, logo, name] = await t.$(side).evaluate((s) => {
          const r = (e) => e.getBoundingClientRect().toJSON()
          const b = s.querySelector(".kui-side-brand")
          const n = b.querySelector(".kui-side-brand-name")
          const cs = getComputedStyle(n.firstElementChild ?? n)
          return [
            r(b),
            r(b.querySelector(".kui-side-logo")),
            [r(n), cs.fontSize, cs.lineHeight, cs.fontWeight],
          ]
        })
        t.eq(row.height, 60, "로고 행 60")
        t.eq([logo.width, logo.height], [24, 24], "고리 24")
        t.eq(name.slice(1), ["14px", "20px", "600"], "이름 14/20 600")
        t.near(name[0].left - logo.right, 12, 0.5, "고리↔글 12")
      },
    "W2 판정 11 — 접힘: 로고는 고리만 · 이름은 숨은 글 · 아래 슬롯은 얼굴 32만(이름 · 역할 숨은 글) · 지금 위치 그룹 바탕 nav-active":
      async (t) => {
        await t.open({ rail: "1" })
        const m = await t.$(side).evaluate((s) => {
          const r = (e) => e.getBoundingClientRect().toJSON()
          const panel = r(s.querySelector(".kui-side-panel"))
          const brand = s.querySelector(".kui-side-brand")
          const logo = r(brand.querySelector(".kui-side-logo"))
          const name = brand.querySelector(".kui-sr-only")
          const text = s.querySelector(".kui-side-foot .kui-person-text")
          const av = r(s.querySelector(".kui-side-foot .kui-avatar"))
          return {
            panelMid: panel.left + panel.width / 2,
            logo,
            name: [name?.textContent, name ? r(name).width : -1],
            text: [text.textContent, r(text).width],
            av,
          }
        })
        t.eq([m.logo.width, m.logo.height], [24, 24], "고리 24")
        t.near(m.logo.left + m.logo.width / 2, m.panelMid, 0.5, "고리 가운데")
        t.eq(m.name, ["크리돔부 관리", 1], "이름은 숨은 글")
        t.eq(m.text, ["김민지관리자", 1], "이름 · 역할은 숨은 글")
        t.eq([m.av.width, m.av.height], [32, 32], "얼굴 32")
        t.near(m.av.left + m.av.width / 2, m.panelMid, 0.5, "얼굴 가운데")
        t.eq(
          await flyBtn(t, "주문").evaluate(
            (e) => getComputedStyle(e).backgroundColor
          ),
          await t.token(side, "nav-active"),
          "지금 위치 그룹 바탕"
        )
        t.eq(
          await flyBtn(t, "상품").evaluate(
            (e) => getComputedStyle(e).backgroundColor
          ),
          "rgba(0, 0, 0, 0)",
          "다른 그룹 바탕 없음"
        )
      },
    "W2 판정 2-4 · 3-2 — 접힘 패널 56 = 좌우 여백 8 + 메뉴 항목 40×40 정사각형 · 항목 가운데 · 아이콘 20 가운데 · 밴드는 패널 왼쪽 끝":
      async (t) => {
        await t.open({ rail: "1" })
        const m = await t.$(side).evaluate((s) => {
          const r = (e) => e.getBoundingClientRect().toJSON()
          const panel = s.querySelector(".kui-side-panel")
          const scroll = s.querySelector(".kui-side-scroll")
          const items = [
            ...s.querySelectorAll(".kui-side-scroll .kui-side-item"),
          ]
          const page = s.querySelector('.kui-side-item[aria-current="page"]')
          return {
            aside: r(s).width,
            panel: r(panel),
            pad: [
              getComputedStyle(scroll).paddingLeft,
              getComputedStyle(scroll).paddingRight,
            ],
            items: items.map((e) => [
              r(e),
              r(e.querySelector(".kui-side-icon")),
            ]),
            band: page
              ? r(page).left +
                parseFloat(getComputedStyle(page, "::before").left)
              : null,
          }
        })
        t.eq(m.aside, 56, "사이드바 56")
        t.eq(m.panel.width, 56, "패널 56")
        t.eq(m.pad, ["8px", "8px"], "패널 안 좌우 8")
        t.ok(m.items.length > 3, `항목 ${m.items.length}`)
        for (const [i, [b, ic]] of m.items.entries()) {
          t.eq([b.width, b.height], [40, 40], `${i} 항목 40×40 정사각형`)
          t.near(b.left - m.panel.left, 8, 0.5, `${i} 왼쪽 8`)
          t.near(m.panel.right - b.right, 8, 0.5, `${i} 오른쪽 8`)
          t.near(
            ic.left + ic.width / 2,
            b.left + 20,
            0.5,
            `${i} 아이콘 가로 가운데`
          )
          t.near(
            ic.top + ic.height / 2,
            b.top + 20,
            0.5,
            `${i} 아이콘 세로 가운데`
          )
        }
        if (m.band !== null)
          t.near(m.band, m.panel.left, 0.5, "밴드는 패널 왼쪽 끝")
      },
    "W2 판정 11 — 그룹 아이콘에 올리면 옆 하위 패널: 사이드바 오른쪽 8 · 버튼 위 4 · 너비 200 · 헤더 = 그룹 이름 · 하위 링크 · 지금 위치 항목 · 떠나면 닫힘":
      async (t) => {
        await t.open({ rail: "1" })
        t.eq(await openState(t, "주문"), ["false", false], "처음 닫힘")
        await flyBtn(t, "주문").hover()
        await t.page.waitForFunction(
          () =>
            document.querySelector(
              '[data-slot="side-nav-fly"]:popover-open'
            ) !== null
        )
        t.eq(await openState(t, "주문"), ["true", true], "올리면 열림")
        const fly = flyOf(t, "주문")
        const f = await t.box(fly)
        const btn = await t.box(flyBtn(t, "주문"))
        const aside = await t.box(side)
        t.near(f.x, aside.x + aside.width + 8, 0.5, "사이드바 오른쪽 8")
        t.near(f.y, btn.y - 4, 0.5, "버튼 위 4")
        t.near(f.width, 200, 0.5, "너비 200")
        t.eq(
          await fly.locator(".kui-side-fly-head").textContent(),
          "주문",
          "헤더 = 그룹 이름"
        )
        t.eq(
          await fly
            .getByRole("link")
            .evaluateAll((a) => a.map((x) => x.textContent)),
          ["주문 목록", "주문 등록"],
          "하위 링크"
        )
        t.ok(
          /group "주문"/.test(await fly.ariaSnapshot()),
          "패널 이름 = 그룹 이름"
        )
        const cur = fly.locator('[aria-current="page"]')
        t.eq(await cur.textContent(), "주문 등록", "지금 위치 항목")
        t.eq(
          await cur.evaluate((e) => getComputedStyle(e).backgroundColor),
          await t.token(side, "nav-active"),
          "지금 위치 항목 바탕"
        )
        t.eq(
          await t.page.locator('[role="tooltip"]').count(),
          0,
          "그룹은 이름 툴팁 없음(패널 헤더가 대신)"
        )
        // 떠나면 닫힘(페이지 본문으로)
        await t.page.mouse.move(
          ...(await mid(t.page.getByText("본문입니다.", { exact: true })))
        )
        await t.page.waitForFunction(
          () =>
            document.querySelector(
              '[data-slot="side-nav-fly"]:popover-open'
            ) === null
        )
        t.eq(await openState(t, "주문"), ["false", false], "떠나면 닫힘")
      },
    "W2 판정 11 — 아이콘 → 패널 길에 다른 아이콘을 지나도 그대로(지연) · 머물면 바뀜 · 떠나면 닫힘(가짜 시계)":
      async (t) => {
        await t.page.clock.install({ time: new Date("2026-11-30T00:00:00Z") })
        await t.open({ rail: "1" })
        await t.page.clock.pauseAt(new Date("2026-11-30T01:00:00Z"))
        await t.page.mouse.move(...(await mid(flyBtn(t, "주문"))))
        t.eq(await openState(t, "주문"), ["true", true], "주문 열림")
        // 주문 아이콘 → 상품 아이콘을 지나 → 주문 패널의 끝 링크(GitLab 함정 — 아래 아이콘을 비스듬히 지나는 길)
        const via = await mid(flyBtn(t, "상품"))
        const to = await mid(flyOf(t, "주문").getByRole("link").last())
        await t.page.mouse.move(...via, { steps: 4 })
        await t.page.mouse.move(...to, { steps: 4 })
        await t.tick(1000)
        t.eq(await openState(t, "주문"), ["true", true], "주문 그대로")
        t.eq(await openState(t, "상품"), ["false", false], "상품 열리지 않음")
        // 상품 아이콘에 머물면(200) 바뀜
        await t.page.mouse.move(...via, { steps: 2 })
        await t.tick(150)
        t.eq(await openState(t, "상품"), ["false", false], "150에는 아직")
        await t.tick(100)
        t.eq(await openState(t, "상품"), ["true", true], "250에 상품")
        t.eq(await openState(t, "주문"), ["false", false], "주문 닫힘")
        // 아이콘 · 패널을 떠나면 300 뒤 닫힘 — 그 앞에는 열린 채(사이 8을 건너는 동안)
        await t.page.mouse.move(
          ...(await mid(t.page.getByText("본문입니다.", { exact: true })))
        )
        await t.tick(250)
        t.eq(await openState(t, "상품"), ["true", true], "250에는 열린 채")
        await t.tick(100)
        t.eq(await openState(t, "상품"), ["false", false], "350에 닫힘")
      },
    "W2 판정 11 — 키보드: Tab 포커스에 열림 → 패널 안 링크 · ↑ ↓ Home End · Esc · ←로 닫고 버튼으로 · Enter · Space · ↑로 열고 첫 · 끝 링크 · 그룹 밖으로 나가면 닫힘":
      async (t) => {
        await t.open({ rail: "1" })
        await t.page.locator(`${side} .kui-side-item`).nth(0).focus()
        await tab(t)
        t.eq(await openState(t, "주문"), ["true", true], "Tab 포커스에 열림")
        await tab(t)
        t.eq(await focusedText(t), "주문 목록", "Tab → 패널 안 첫 링크")
        for (const [k, want] of [
          ["ArrowDown", "주문 등록"],
          ["ArrowDown", "주문 목록"],
          ["ArrowUp", "주문 등록"],
          ["Home", "주문 목록"],
          ["End", "주문 등록"],
        ]) {
          await t.page.keyboard.press(k)
          t.eq(await focusedText(t), want, k)
        }
        await t.page.keyboard.press("Escape")
        t.eq(await openState(t, "주문"), ["false", false], "Esc 닫힘")
        t.ok(
          await flyBtn(t, "주문").evaluate((e) => e === document.activeElement),
          "Esc 뒤 포커스는 버튼"
        )
        await t.page.keyboard.press("Enter")
        t.eq(await openState(t, "주문"), ["true", true], "Enter 열림")
        t.eq(await focusedText(t), "주문 목록", "Enter → 첫 링크")
        await t.page.keyboard.press("ArrowLeft")
        t.eq(await openState(t, "주문"), ["false", false], "← 닫힘")
        t.ok(
          await flyBtn(t, "주문").evaluate((e) => e === document.activeElement),
          "← 뒤 포커스는 버튼"
        )
        await t.page.keyboard.press(" ")
        t.eq(await openState(t, "주문"), ["true", true], "Space 열림")
        t.eq(await focusedText(t), "주문 목록", "Space → 첫 링크")
        await t.page.keyboard.press("Escape")
        await t.page.keyboard.press("ArrowUp")
        t.eq(await focusedText(t), "주문 등록", "↑ → 끝 링크")
        // 끝 링크에서 Tab — 다음 그룹 버튼으로, 앞 패널은 닫힘
        await tab(t)
        t.eq(
          await openState(t, "주문"),
          ["false", false],
          "그룹 밖으로 나가면 닫힘"
        )
        t.eq(
          await openState(t, "상품"),
          ["true", true],
          "다음 그룹은 포커스에 열림"
        )
        await tab(t)
        await tab(t)
        await tab(t)
        t.eq(await focusedText(t), "거래처", "패널을 지나 다음 항목")
        t.eq(await openState(t, "상품"), ["false", false], "지나면 닫힘")
      },
    "W2 판정 11 — 누르면 고정(떠나도 열린 채) · 다시 누르거나 패널 밖을 누르면 닫힘(가짜 시계)":
      async (t) => {
        await t.page.clock.install({ time: new Date("2026-11-30T00:00:00Z") })
        await t.open({ rail: "1" })
        await t.page.clock.pauseAt(new Date("2026-11-30T01:00:00Z"))
        await flyBtn(t, "상품").click()
        const away = await mid(t.page.getByText("본문입니다.", { exact: true }))
        await t.page.mouse.move(...away)
        await t.tick(1000)
        t.eq(await openState(t, "상품"), ["true", true], "떠나도 열린 채")
        await flyBtn(t, "상품").click()
        t.eq(await openState(t, "상품"), ["false", false], "다시 누르면 닫힘")
        await flyBtn(t, "상품").click()
        t.eq(await openState(t, "상품"), ["true", true], "다시 열림")
        await t.page.mouse.click(...away)
        t.eq(
          await openState(t, "상품"),
          ["false", false],
          "패널 밖 클릭에 닫힘"
        )
      },
    "W2 판정 11 — 접힌 채 하위 페이지로 이동 · 패널 닫힘 · 포커스는 버튼으로":
      async (t) => {
        await t.open({ rail: "1" })
        await flyBtn(t, "상품").hover()
        const link = flyOf(t, "상품").getByRole("link", { name: "재고" })
        await link.waitFor()
        await link.click()
        await t.page.waitForURL("**/parts/side-nav?at=stock")
        t.eq(await openState(t, "상품"), ["false", false], "패널 닫힘")
        t.ok(
          await t.$(side).evaluate((e) => e.hasAttribute("data-rail")),
          "접힌 채"
        )
        t.eq((await t.box(side)).width, 56, "56 그대로")
        t.ok(
          await flyBtn(t, "상품").evaluate((e) => e === document.activeElement),
          "포커스는 버튼"
        )
      },
    "W2 판정 11 — 터치: 그룹을 누르면 패널 · 하위 링크로 이동": Object.assign(
      async (t) => {
        if (t.engine === "firefox") return
        await t.open({ rail: "1" })
        await flyBtn(t, "상품").tap()
        t.eq(await openState(t, "상품"), ["true", true], "누르면 열림")
        await flyOf(t, "상품").getByRole("link", { name: "재고" }).tap()
        await t.page.waitForURL("**/parts/side-nav?at=stock")
        t.eq(await openState(t, "상품"), ["false", false], "이동 뒤 닫힘")
      },
      { context: { hasTouch: true, isMobile: true } }
    ),
    "W2 판정 11 — 강제 색상: 하위 패널 테두리 · 지금 위치 항목 밴드":
      Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open({ rail: "1" })
          await flyBtn(t, "주문").hover()
          t.eq(await openState(t, "주문"), ["true", true], "열림")
          t.eq(
            await flyOf(t, "주문").evaluate(
              (e) => getComputedStyle(e).borderTopWidth
            ),
            "1px",
            "패널 테두리"
          )
          t.eq(
            await flyOf(t, "주문")
              .locator('[aria-current="page"]')
              .evaluate((e) => getComputedStyle(e).borderLeftWidth),
            "2px",
            "지금 위치 밴드"
          )
        },
        { context: { forcedColors: "active" } }
      ),
    "W2 판정 11 — 동작 줄이기: 하위 패널에 모션 없음": Object.assign(
      async (t) => {
        await t.open({ rail: "1" })
        await flyBtn(t, "주문").hover()
        t.eq(await openState(t, "주문"), ["true", true], "열림")
        t.eq(
          await flyOf(t, "주문").evaluate((e) => [
            parseFloat(getComputedStyle(e).transitionDuration) < 0.02,
            getComputedStyle(e).animationName,
            e.getAnimations({ subtree: true }).length,
          ]),
          [true, "none", 0],
          "모션"
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "읽기 — div + nav 「주 메뉴」 + 목록(그룹 제목이 이름) · 주 메뉴를 보조 영역(aside)에 넣지 않음(결정 174 D2)":
      async (t) => {
        await t.open()
        t.eq(await t.$(side).evaluate((e) => e.tagName), "DIV", "루트 div")
        t.eq(
          await t.$(`${side} nav`).getAttribute("aria-label"),
          "주 메뉴",
          "nav"
        )
        t.ok(
          (await t.$(side).ariaSnapshot()).includes('list "주문과 거래"'),
          "그룹 이름"
        )
      },
    "동작 줄이기 — 전환 없음": Object.assign(
      async (t) => {
        await t.open()
        t.ok(
          parseFloat(await t.css(side, "transition-duration")) < 0.02,
          "전환"
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "강제 색상 — 왼쪽 밴드가 보임": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        const cur = `${side} [aria-current="page"]`
        t.eq(await t.css(cur, "border-left-width"), "2px", "밴드(테두리)")
      },
      { context: { forcedColors: "active" } }
    ),
    "보조 글 · 비활성(description · isDisabled) — 이름은 메뉴 이름 · 보조 글은 설명 · 한 줄 --x muted · 비활성은 aria-disabled 링크 · 포커스 받음 · 눌러도 Enter도 이동 0 · 흐림 0.5":
      async (t) => {
        await t.open()
        const S = '[data-testid="side-state"]'
        const dash = t.page
          .locator(S)
          .getByRole("link", { name: "대시보드", exact: true })
        t.eq(await dash.count(), 1, "이름 = 메뉴 이름")
        const descOf = (loc) =>
          loc.evaluate((e) =>
            (e.getAttribute("aria-describedby") ?? "")
              .split(" ")
              .map((id) => document.getElementById(id)?.textContent ?? "")
              .join(" ")
          )
        t.eq(await descOf(dash), "오늘 매출 · 주문", "설명")
        const d = `${S} .kui-side-desc >> nth=0`
        t.eq(await t.css(d, "color"), await t.token(S, "muted"), "보조 글 색")
        t.eq(await t.css(d, "white-space"), "nowrap", "한 줄")
        t.ok(
          (await t.rect(d)).y >
            (await t.rect(`${S} .kui-side-label >> nth=0`)).y,
          "이름 아래"
        )
        const off = t.page
          .locator(S)
          .getByRole("link", { name: "정산 설정", exact: true })
        t.eq(await off.getAttribute("aria-disabled"), "true", "aria-disabled")
        t.eq(await off.getAttribute("href"), null, "주소 없음")
        t.eq(await descOf(off), "관리자만", "이유가 설명")
        t.eq(
          await t.css(`${S} [data-disabled] .kui-side-label`, "opacity"),
          "0.5",
          "흐림"
        )
        const url = t.page.url()
        await off.click({ force: true }) // aria-disabled — Playwright는 눌 수 있을 때까지 기다리므로 force
        await off.focus()
        t.ok(await off.evaluate((e) => e === document.activeElement), "포커스")
        await t.page.keyboard.press("Enter")
        t.eq(t.page.url(), url, "이동 0")
        // Tab 순서 — 대시보드 다음이 비활성 항목(APG: 메뉴의 비활성 항목도 포커스를 받는다)
        await dash.focus()
        await t.page.keyboard.press("Tab")
        t.ok(
          await off.evaluate((e) => e === document.activeElement),
          "Tab에 섬"
        )
      },
    "보조 글 · 비활성 — 접힘: 보조 글은 숨은 설명 · 비활성은 흐린 아이콘 · 이름은 메뉴 이름":
      async (t) => {
        await t.open()
        const S = '[data-testid="side-state-rail"]'
        t.eq(
          await t.page.locator(`${S} .kui-side-desc`).count(),
          0,
          "보이는 보조 글 0"
        )
        const off = t.page
          .locator(S)
          .getByRole("link", { name: "정산 설정", exact: true })
        t.eq(await off.getAttribute("aria-disabled"), "true", "비활성")
        const desc = await off.evaluate(
          (e) =>
            document.getElementById(e.getAttribute("aria-describedby"))
              ?.textContent
        )
        t.eq(desc, "관리자만", "숨은 설명")
        t.eq(
          await t.css(`${S} [data-disabled] .kui-side-icon`, "opacity"),
          "0.5",
          "흐린 아이콘"
        )
      },
    "인쇄에서 사라짐": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(await t.css(side, "display"), "none", "인쇄")
    },
    "axe — 네 테마 · 접힘 · 접힘 하위 패널(네 테마) · 연 드로어": async (t) => {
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
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ rail: "1", theme, mode })
          await flyBtn(t, "주문").hover()
          t.eq(await openState(t, "주문"), ["true", true], "열림")
          t.eq(await axe(t.page), "", `접힘 하위 패널 ${theme} ${mode}`)
        }
      await t.page.emulateMedia({ colorScheme: "light" })
      await t.page.setViewportSize({ width: 600, height: 800 })
      await t.open()
      await t.page.locator('[data-testid="trigger"] button').click()
      await t.page.getByRole("dialog").waitFor()
      await t.wait(400)
      t.eq(await axe(t.page, '[role="dialog"]'), "", "드로어")
    },
    "D6 서버 컴포넌트에서 이름으로 — SideNavRoot · SideNavTrigger · SideNavRailToggle: 서버 HTML에 그려짐 · 접기 버튼이 같은 루트의 사이드바를 접음 · 좁으면 메뉴 버튼이 드로어를 엶":
      async (t) => {
        const s = '[data-testid="side-s"]'
        const res = await t.page.request.get(`${t.base}/parts/side-nav`)
        t.eq(res.status(), 200, "서버 응답")
        const html = await res.text()
        for (const id of ["side-s", "trigger-s", "rail-s"])
          t.ok(html.includes(`data-testid="${id}"`), `서버 HTML ${id}`)
        await t.open()
        t.eq(await t.$(s).evaluate((e) => e.tagName), "DIV", "루트 div")
        t.eq(
          await t.$(`${s} nav`).getAttribute("aria-label"),
          "서버 메뉴",
          "nav"
        )
        const rail = t.page.locator('[data-testid="rail-s"]')
        t.eq(await rail.getAttribute("aria-expanded"), "true", "펼침")
        await rail.click()
        await t.page.locator(`${s}[data-rail]`).waitFor()
        t.eq(await rail.getAttribute("aria-expanded"), "false", "접힘")
        await t.page.setViewportSize({ width: 600, height: 800 })
        await t.open()
        await t.page.locator('[data-testid="trigger-s"] button').click()
        const dlg = t.page.getByRole("dialog", { name: "메뉴" })
        await dlg.waitFor()
        t.ok(
          await dlg
            .getByRole("link", { name: "대시보드", exact: true })
            .isVisible(),
          "드로어 링크"
        )
      },
  },
}
