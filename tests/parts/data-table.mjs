// 39 DataTable · 40 RowMenu · 0절 공통 — 명세 30의 테스트 케이스 · UC-0 · UC-39 · UC-40
import { focusIsHeld, hydrated, settle } from "../overlay-lib.mjs"
import { WAIT_MS } from "../lib.mjs"
import { axeViolations } from "../axe.mjs"

const W = (id) => `[data-testid="${id}"] .kui-table-wide`
const row = (id, key) => `${W(id)} [data-row-id="${key}"]`
const cellCss = (t, sel, prop) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((el, p) => getComputedStyle(el)[p], prop)
const lum = (c) => {
  const [r, g, b] = c
    .match(/[\d.]+/g)
    .slice(0, 3)
    .map((v) => {
      const x = Number(v) / 255
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
    })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
const focusedText = (t) =>
  t.page.evaluate(() => {
    const a = document.activeElement
    return a?.getAttribute("aria-label") ?? a?.textContent?.trim() ?? ""
  })
/** 웹킷에서 react-aria 패널 위치 잡기가 내는 ResizeObserver 경고 하나만 거른다(menu.mjs와 같음) */
const quietResize = (t) =>
  t.page.addInitScript(() =>
    window.addEventListener(
      "error",
      (e) => {
        if (/ResizeObserver loop/.test(e.message)) {
          e.preventDefault()
          e.stopImmediatePropagation()
        }
      },
      true
    )
  )
/** 기다림이 실패하면 어느 위치인지 */
const at = (name, p) =>
  p.catch((e) => {
    throw new Error(`${name} — ${e.message.split("\n")[0]}`)
  })
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })

/** 창 그리기(virtualize) 표의 지금 상태 — 페이지 안에서 한 번에 읽는다(창 = 보이는 높이 ÷ 가장 낮은 행 + 1 + 앞뒤 여유 10씩 + 포커스 행 1) */
const vstate = (id) => {
  const root = document.querySelector(`[data-testid="${id}"]`)
  const table = root?.querySelector(".kui-table-wide table")
  const tb = table?.querySelector("tbody")
  const rows = tb ? [...tb.querySelectorAll(":scope > tr[data-row-id]")] : []
  const items = [
    ...(root?.querySelectorAll(".kui-table-items > li[data-row-id]") ?? []),
  ]
  const drawn = rows.length ? rows : items
  const box = root?.closest('[data-testid$="-box"]')
  const own = box && getComputedStyle(box).overflowY !== "visible"
  const c = own ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight }
  const top = Math.max(c.top, 0)
  const bottom = Math.min(c.bottom, innerHeight)
  const h = Math.min(...drawn.map((r) => r.getBoundingClientRect().height))
  const fr = document.activeElement?.closest?.("[data-row-id]")
  const inView = (el) => {
    const r = el.getBoundingClientRect()
    return r.top >= top - 1 && r.bottom <= bottom + 1
  }
  return {
    rows: drawn.length,
    st: Math.round(box?.scrollTop ?? scrollY),
    trs: tb ? tb.querySelectorAll(":scope > tr").length : 0,
    win: Math.ceil((bottom - top) / h) + 1 + 2 * 10 + 1,
    tags: [
      table?.tagName,
      rows[0]?.tagName,
      rows[0]?.firstElementChild?.tagName,
    ].join(" "),
    rowcount: table?.getAttribute("aria-rowcount") ?? null,
    headIndex:
      table
        ?.querySelector(":scope > thead > tr")
        ?.getAttribute("aria-rowindex") ?? null,
    first: drawn[0]?.dataset.rowId ?? null,
    firstIndex: rows[0]?.getAttribute("aria-rowindex") ?? null,
    spacers: [
      ...(tb?.querySelectorAll(":scope > tr:not([data-row-id])") ?? []),
      ...(root?.querySelectorAll(".kui-table-items > li:not([data-row-id])") ??
        []),
    ].map((s) => s.getAttribute("aria-hidden")),
    ids: drawn.map((r) => r.dataset.rowId),
    // 다 보이는 행 수(Page Down 한 번의 기준)
    full: drawn.filter(inView).length,
    focus: fr?.dataset.rowId ?? null,
    focusIndex: fr?.getAttribute("aria-rowindex") ?? null,
    focusIn: fr ? inView(fr) : false,
    wide: root?.querySelectorAll(".kui-table-wide").length ?? 0,
    setsize: items[0]?.getAttribute("aria-setsize") ?? null,
    posinset: items.map((li) => Number(li.getAttribute("aria-posinset"))),
  }
}
/** 주문 번호 OR-1xxxx → 행 번호(0부터) */
const vno = (id) => Number(String(id).slice(3)) - 10000
/** 붙은 뒤 창으로 줄어들 때까지 — 첫 렌더(서버 · 하이드레이션)는 모든 행 */
const vwindowed = (t, id = "virtual") =>
  at(
    `창 ${id}`,
    t.page.waitForFunction(
      (i) => {
        const r = document.querySelector(`[data-testid="${i}"]`)
        const n = r?.querySelectorAll(
          ".kui-table-body > tr[data-row-id], .kui-table-items > li[data-row-id]"
        ).length
        return n > 0 && n < 100
      },
      id,
      { timeout: WAIT_MS }
    )
  )
/** 칸을 화면에 넣고 창이 그 자리를 덮을 때까지 */
const vshow = async (t, id = "virtual") => {
  await t.page.locator(`[data-testid="${id}-box"]`).scrollIntoViewIfNeeded()
  return vuntil(t, `보임 ${id}`, "(s) => s.full > 0", id)
}
/**
 * 문서에 붙은 tbody에 tr을 하나씩 넣고 뺀 수(표마다 · data-testid) — 웹킷은 셀이 많은 문서에서 한 번에 30–40ms가 들어
 * (HeroUI 범위 달력 td:has(+ …) 무효화) 모든 행 ↔ 창이 바뀌는 그림은 tbody를 떼어 놓고 바꾼다(virtual-rows.tsx Detach)
 */
const countRowMutations = (t) =>
  t.page.addInitScript(() => {
    const w = /** @type {any} */ (window)
    w.__trMut = {}
    const count = (parent, node) => {
      if (parent?.nodeName !== "TBODY" || !parent.isConnected) return
      if (node?.nodeName !== "TR") return
      const id = parent.closest("[data-testid]")?.getAttribute("data-testid")
      if (id) w.__trMut[id] = (w.__trMut[id] ?? 0) + 1
    }
    for (const name of ["removeChild", "appendChild", "insertBefore"]) {
      const o = Node.prototype[name]
      Node.prototype[name] = function (node, ...rest) {
        count(this, node)
        return o.call(this, node, ...rest)
      }
    }
  })
const rowMutations = (t) =>
  t.page.evaluate(() => {
    const w = /** @type {any} */ (window)
    const v = w.__trMut
    w.__trMut = {}
    return v
  })
/** 맨 아래 · 맨 위 행 — react-aria는 맥에서 Ctrl 없이 End · Home(행 포커스면 표 끝 행), 그 밖에서 Ctrl+End · Ctrl+Home(APG grid) */
const CTRL = process.platform === "darwin" ? "" : "Control+"
/** 포커스 행이 want(함수 — 상태를 받아 참 · 거짓)가 될 때까지 · 그 상태 */
const vuntil = async (t, what, want, id = "virtual") => {
  // 판정 식은 페이지 안에서 돈다 — 상태 읽기(vstate)와 판정(want)을 글로 합친다
  const src = `(${want})((${vstate})(${JSON.stringify(id)}))`
  await at(what, t.page.waitForFunction(src, null, { timeout: WAIT_MS })).catch(
    async (e) => {
      throw new Error(
        `${e.message} — ${JSON.stringify(await t.page.evaluate(vstate, id))}`
      )
    }
  )
  return t.page.evaluate(vstate, id)
}

export default [
  {
    slug: "data-table",
    tests: {
      "밀도마다 행 높이 · 헤더 · 셀 · 행 메뉴 버튼(UC-0-14)": async (t) => {
        for (const [d, h, sm, fs] of [
          ["compact", 36, 28, "12px"],
          ["regular", 44, 32, "14px"],
          ["roomy", 48, 40, "14px"],
        ]) {
          await t.open({ density: d })
          const th = `${W("one")} .kui-table-th`
          const td = `${row("one", "OR-1124-03")} .kui-table-td`
          t.eq(Math.round((await t.rect(th)).h), h, `${d} 헤더 높이`)
          t.eq(await cellCss(t, th, "fontSize"), fs, `${d} 헤더 글`)
          t.eq(await cellCss(t, th, "fontWeight"), "600", `${d} 헤더 600`)
          t.eq(
            await cellCss(t, th, "backgroundColor"),
            await t.token(th, "surface-secondary"),
            "헤더 바탕"
          )
          t.eq(
            await cellCss(t, th, "color"),
            await t.token(th, "th-foreground"),
            "헤더 글색"
          )
          t.eq(
            await cellCss(t, td, "backgroundColor"),
            await t.token(td, "surface"),
            "셀 바탕"
          )
          const trig = `${W("live")} [data-testid="menu-OR-1124-03"] button`
          const r = await t.rect(trig)
          t.eq([Math.round(r.w), Math.round(r.h)], [sm, sm], `${d} ⋯ 정사각`)
        }
      },
      "행 사이 선 separator · 마지막 행 선 없음 · 한 행이면 선 없음": async (
        t
      ) => {
        await t.open()
        const first = `${row("live", "OR-1123-11")} .kui-table-td`
        t.eq(await cellCss(t, first, "borderBottomWidth"), "1px", "행 사이")
        t.eq(
          await cellCss(t, first, "borderBottomColor"),
          await t.token(first, "separator"),
          "separator"
        )
        t.eq(
          await cellCss(
            t,
            `${W("live")} .kui-table-tr:last-child .kui-table-td`,
            "borderBottomWidth"
          ),
          "0px",
          "마지막 행"
        )
        t.eq(
          await cellCss(
            t,
            `${row("one", "OR-1124-03")} .kui-table-td`,
            "borderBottomWidth"
          ),
          "0px",
          "한 줄"
        )
      },
      "올린 행의 셀 바탕이 실제로 row-hover(오버라이드되면 실패 · UC-0-04)":
        async (t) => {
          await t.open({ theme: "web" })
          const r = row("live", "OR-1124-03")
          await t.page.locator(`${r} .kui-table-td >> nth=1`).hover()
          await t.wait(150)
          const want = await t.token(`${r} .kui-table-td`, "row-hover")
          for (const i of [0, 1, 4, 5])
            t.eq(
              await t.page
                .locator(`${r} .kui-table-td >> nth=${i}`)
                .evaluate((e) => getComputedStyle(e).backgroundColor),
              want,
              `셀 ${i}`
            )
          // 빈 곳을 눌러도 이동하지 않는다
          const url = t.page.url()
          await t.page.locator(`${r} .kui-table-td >> nth=1`).click()
          await t.wait(300)
          t.eq(t.page.url(), url, "빈 곳 누름 이동 없음")
        },
      "링크 정렬 — 헤더를 누르면 주소가 바뀌고(replace) aria-sort · ↕ 위치 그대로(UC-39-02)":
        async (t) => {
          await t.open()
          const amt = `${W("live")} .kui-table-th >> nth=1`
          const idh = `${W("live")} .kui-table-th >> nth=0`
          t.eq(
            await t.page.locator(amt).getAttribute("aria-sort"),
            "descending",
            "처음 aria-sort"
          )
          t.eq(
            await t.page.locator(idh).getAttribute("aria-sort"),
            "none",
            "정렬 안 한 열"
          )
          t.eq(
            await t.page
              .locator(idh)
              .locator(".kui-table-sort-icon")
              .evaluate((e) => [e.offsetWidth, e.offsetHeight]),
            [14, 14],
            "↕ 14"
          )
          const wBefore = (await t.rect(idh)).w
          const hist = await t.page.evaluate(() => history.length)
          await t.page.locator(amt).locator("a").click()
          await t.page.waitForURL(/dir=ascending/)
          await t.page.waitForFunction(
            (s) =>
              document.querySelectorAll(s)[1]?.getAttribute("aria-sort") ===
              "ascending",
            `${W("live")} .kui-table-th`
          )
          t.eq(
            await t.page.evaluate(() => history.length),
            hist,
            "기록이 늘지 않음(replace)"
          )
          t.eq(
            await t.page
              .locator(`${W("live")} .kui-table-tr >> nth=0`)
              .getAttribute("data-row-id"),
            "OR-1123-09",
            "앱이 다시 정렬"
          )
          t.near((await t.rect(idh)).w, wBefore, 0.5, "정렬 뒤 열 너비")
        },
      "키 — 헤더 셀에서 Enter로 정렬 · 행에서 Enter는 첫 링크(UC-39-03)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="live"] .kui-table-grid')
          // 헤더 셀(주문번호)에 포커스를 두고 → 로 금액
          await t.page.locator(`${W("live")} .kui-table-th >> nth=0`).focus()
          await t.page.keyboard.press("ArrowRight")
          const label = await t.page.evaluate(() =>
            document.activeElement?.textContent?.trim()
          )
          t.ok(/^금액/.test(label), `헤더 셀 포커스 ${label}`)
          t.eq(
            await t.page.evaluate(
              () => getComputedStyle(document.activeElement).outlineWidth
            ),
            "2px",
            "고리 2"
          )
          await t.page.keyboard.press("Enter")
          await t.page.waitForURL(/dir=ascending/)
          // 행 → Enter → 그 행 첫 링크
          await t.page.locator(`${W("live")} [role="grid"]`).focus()
          await t.page.keyboard.press("ArrowDown")
          await t.page.keyboard.press("ArrowDown")
          const rid = await t.page.evaluate(() =>
            document.activeElement
              ?.closest("[data-row-id]")
              ?.getAttribute("data-row-id")
          )
          t.ok(rid, "행에 포커스")
          await t.page.keyboard.press("Enter")
          await t.page.waitForURL(new RegExp(`current=${rid}`))
          await t.page.waitForFunction(
            (s) =>
              document.querySelector(s)?.getAttribute("aria-current") ===
              "true",
            row("live", rid)
          )
          t.eq(
            await cellCss(
              t,
              `${row("live", rid)} .kui-table-td`,
              "backgroundColor"
            ),
            await t.token(`${row("live", rid)} .kui-table-td`, "sel"),
            "지금 행 sel"
          )
          t.ok(
            /inset 2px 0px 0px|2px 0px 0px 0px inset/.test(
              await cellCss(t, `${row("live", rid)} .kui-table-td`, "boxShadow")
            ),
            "첫 셀 왼쪽 2px"
          )
        },
      "지금 행 aria-current — 서버 첫 렌더부터(자바스크립트 끔) · 행이 처음 그려질 때부터(효과를 기다리지 않음)":
        async (t, { ctx }) => {
          const off = await ctx.browser().newContext({
            javaScriptEnabled: false,
            locale: "ko-KR",
          })
          const page = await off.newPage()
          try {
            // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
            await page.goto(`${t.base}/parts/data-table?current=OR-1124-03`)
            const cur = (sel) =>
              page
                .locator(sel)
                .evaluateAll((a) =>
                  a.map((x) => x.getAttribute("aria-current"))
                )
            t.eq(
              await cur(row("live", "OR-1124-03")),
              ["true"],
              "표의 지금 행(서버)"
            )
            t.eq(
              await cur(
                '[data-testid="live"] .kui-table-item[data-row-id="OR-1124-03"]'
              ),
              ["true"],
              "리스트의 지금 항목(서버)"
            )
            t.eq(
              await page.locator('[data-testid="live"] [aria-current]').count(),
              2,
              "다른 행에는 없음"
            )
          } finally {
            await off.close()
          }
          // 하이드레이션 후 행을 바꿔 그려도(정렬 링크 · 다른 지금 행) 행이 DOM에 들어오는 그때 이미 있음
          await t.page.addInitScript(() => {
            window.__cur = []
            new MutationObserver((ms) => {
              for (const m of ms)
                for (const n of m.addedNodes) {
                  if (n.nodeType !== 1) continue
                  for (const el of [n, ...n.querySelectorAll("[data-row-id]")])
                    if (el.matches?.('tr[data-row-id="OR-1124-02"]'))
                      window.__cur.push([el, el.getAttribute("aria-current")])
                }
            }).observe(document, { subtree: true, childList: true })
          })
          await t.open({ current: "OR-1124-02" })
          await t.page.waitForFunction(() =>
            window.__cur.some((x) => x[0].closest('[data-testid="live"]'))
          )
          t.eq(
            await t.page.evaluate(() =>
              window.__cur
                .filter((x) => x[0].closest('[data-testid="live"]'))
                .map((x) => x[1])
            ),
            ["true"],
            "들어온 때"
          )
        },
      "CellLink replace — 기록을 더하지 않고 위치 그대로 · 기본은 기록을 더함(05 70-7)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="cell-replace"]')
          await t.$("@cell-replace").scrollIntoViewIfNeeded()
          await t.page.evaluate(() => window.scrollBy(0, 200))
          const y = await t.page.evaluate(() => window.scrollY)
          const len = await t.page.evaluate(() => history.length)
          await t.$("@cell-replace").click()
          await t.page.waitForURL(/current=OR-1124-01/)
          await t.wait(300)
          t.eq(await t.page.evaluate(() => history.length), len, "replace")
          t.near(
            await t.page.evaluate(() => window.scrollY),
            y,
            2,
            "위치 그대로"
          )
          await t.$("@cell-push").click()
          await t.page.waitForURL(/current=OR-1124-02/)
          await t.wait(300)
          t.eq(
            await t.page.evaluate(() => history.length),
            len + 1,
            "기본은 기록을 더함"
          )
        },
      "sel 행 위 링크 글 대비 4.5 이상 — 네 테마(UC-39-05)": async (t) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open({ theme, mode, current: "OR-1124-03" })
            const r = row("live", "OR-1124-03")
            await t.page.waitForFunction(
              (s) => document.querySelector(s)?.hasAttribute("data-current"),
              r
            )
            const bg = await cellCss(t, `${r} .kui-table-td`, "backgroundColor")
            const fg = await cellCss(t, `${r} .kui-cell-link`, "color")
            const c = contrast(fg, bg)
            t.ok(c >= 4.5, `${theme} ${mode} ${c.toFixed(2)}`)
          }
      },
      "배지 열 너비 — 한 행 표와 여러 행 표의 배지 위치가 같음(UC-0-03)":
        async (t) => {
          await t.open()
          const fitOne = (await t.rect(`${W("one")} .kui-table-fit`)).w
          const fitLive = (await t.rect(`${W("live")} .kui-table-fit`)).w
          t.eq(fitOne, fitLive, "겹쳐 둔 배지 너비")
          t.eq((await t.rect(`${W("one")} .kui-table-fit`)).h, 0, "높이 0")
          t.ok(
            (await t.rect(`${W("one")} .kui-table-th >> nth=4`)).w >= fitOne,
            "열이 배지를 품음"
          )
          t.eq(
            await t.page
              .locator(`${W("one")} .kui-table-fit`)
              .getAttribute("aria-hidden"),
            "true",
            "읽히지 않음"
          )
        },
      "입금 확인 연달아 — 포커스가 다음 행의 같은 버튼으로 · 거절은 다이얼로그 안 이유 · 닫으면 버튼이 사라짐(UC-39-08 · 09 · 10)":
        async (t) => {
          // 데모의 입금 확인 0.3초(setTimeout) — 쥔 시계로. 실제 시간이면 부하에서 두 번째 클릭이 다이얼로그가 닫힌 뒤 아래 페이지에 닿아
          // 포커스 돌려주기가 「사람이 포커스를 옮김」으로 보고 비켰다(refocus.ts — 맞는 동작 · DOUBLE_GAP=600 옛 패턴 30초 멈춤).
          // 다이얼로그가 사라진 뒤에 시계를 한 프레임씩 옮긴다 — 먼저 많이 옮기면 포커스 돌려주기의 프레임 상한(60)이 다이얼로그가 있는 동안 다 지난다
          await t.openHeld()
          await hydrated(t, '[data-pay="OR-1123-11"]')
          const label = (x) =>
            x.page.evaluate(() =>
              document.activeElement?.getAttribute("aria-label")
            )
          for (const [id, next] of [
            ["OR-1123-11", "OR-1124-03 입금 확인"],
            ["OR-1124-03", "OR-1122-04 입금 확인"],
          ]) {
            await t.page.locator(`${W("live")} [data-pay="${id}"]`).click()
            const dlg = t.page.locator('[data-slot="confirm-dialog"]')
            await dlg.waitFor()
            await t.dbl(dlg.getByRole("button", { name: "입금 확인" }))
            await t.tick(300)
            await dlg.waitFor({ state: "detached" })
            await focusIsHeld(t, next, `${id} 다음 행의 같은 버튼`, label)
            t.eq(
              await t.page.locator(`${W("live")} [data-pay="${id}"]`).count(),
              0,
              `${id} 버튼 사라짐`
            )
          }
          await t.page.locator(`${W("live")} [data-pay="OR-1120-02"]`).click()
          const dlg = t.page.locator('[data-slot="confirm-dialog"]')
          await dlg.waitFor()
          await dlg.getByRole("button", { name: "입금 확인" }).click()
          await t.tick(300)
          await t.page
            .getByText("이미 다른 담당자가 입금을 확인했습니다")
            .waitFor()
          await t.page.keyboard.press("Escape")
          await t.wait(200)
          t.ok(await dlg.isVisible(), "Esc로 닫히지 않음")
          await dlg.getByRole("button", { name: "닫기" }).click()
          await dlg.waitFor({ state: "detached" })
          await t.page.waitForFunction(
            () =>
              !document.querySelector(
                '[data-testid="live"] [data-pay="OR-1120-02"]'
              )
          )
        },
      "서버가 더블클릭보다 빨리 답함 — 다이얼로그의 확인을 두 번 눌러도 두 번째 클릭은 다이얼로그 아래에 닿지 않음 · 포커스는 다음 행의 같은 버튼으로(UC-39-15 · 결정 186)":
        async (t) => {
          // 고스트 클릭: 첫 클릭 → 0.3초 처리(쥔 시계) → 다이얼로그가 닫힘 → 같은 위치 두 번째 클릭. 쥔 시계라 두 클릭 사이 performance.now는 300 —
          // 사람의 더블클릭 간격(500) 안이다. 옛 패턴: 두 번째 클릭이 다이얼로그 아래 페이지에 닿아 포커스 돌려주기가 「사람이 옮김」으로 보고 비켰다
          // (UC-39-08 테스트가 2026-12-10 부하에서 잡은 30초 멈춤과 같은 패턴 — 지킴이 components/behavior/ghost-click.ts)
          await t.openHeld()
          await hydrated(t, '[data-pay="OR-1123-11"]')
          const label = (x) =>
            x.page.evaluate(() =>
              document.activeElement?.getAttribute("aria-label")
            )
          await t.page.locator(`${W("live")} [data-pay="OR-1123-11"]`).click()
          const dlg = t.page.locator('[data-slot="confirm-dialog"]')
          await dlg.waitFor()
          const ok = dlg.getByRole("button", { name: "입금 확인" })
          // 여는 모션이 다 끝난 위치
          await settle(t)
          const b = await ok.boundingBox()
          const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]
          await t.page.mouse.move(x, y)
          await t.page.mouse.down({ clickCount: 1 })
          await t.page.mouse.up({ clickCount: 1 })
          await t.tick(300)
          await dlg.waitFor({ state: "detached" })
          await t.page.evaluate(() => {
            window.__ghostHits = 0
            document.addEventListener("pointerdown", () => window.__ghostHits++)
          })
          await t.page.mouse.down({ clickCount: 2 })
          await t.page.mouse.up({ clickCount: 2 })
          t.eq(
            await t.page.evaluate(() => window.__ghostHits),
            0,
            "둘째 누름이 문서에 닿지 않음"
          )
          await focusIsHeld(
            t,
            "OR-1124-03 입금 확인",
            "다음 행의 같은 버튼",
            label
          )
          t.eq(await dlg.count(), 0, "다이얼로그가 다시 열리지 않음")
        },
      "행 메뉴 — 이름 · 열고 첫 항목 · Esc는 ⋯로 · 꺼진 항목 · 삭제 다이얼로그 뒤 본문으로(UC-40)":
        async (t) => {
          await t.open({ density: "roomy" })
          const trig = `${W("live")} [data-testid="menu-OR-1124-02"] button`
          await hydrated(t, trig)
          t.ok(
            /button "『OR-1124-02』 행 메뉴"/.test(
              await t.page.locator(trig).ariaSnapshot()
            ),
            "이름"
          )
          // 그리드 밖에서 버튼에 바로 포커스를 주면 react-aria가 행으로 옮긴다 — 한 번 열고 닫아 버튼에 포커스를 둔다
          const menu = t.page.locator('[role="menu"]')
          await t.page.locator(trig).click()
          await at("메뉴 1", menu.waitFor())
          await t.page.keyboard.press("Escape")
          await at("메뉴 2", menu.waitFor({ state: "detached" }))
          await t.page.waitForFunction(
            (s) => document.activeElement === document.querySelector(s),
            trig
          )
          await t.page.keyboard.press("Enter")
          await at("메뉴 3", menu.waitFor())
          t.eq(
            await menu
              .getAttribute("aria-labelledby")
              .then((id) => t.page.locator(`[id="${id}"]`).textContent()),
            "『OR-1124-02』 행 메뉴",
            "메뉴 이름"
          )
          // 들어오는 모션(scale)이 끝난 뒤의 줄 높이 — 지연 주입(모션 4배 느리게)에서 46으로 측정
          await t.still('[role="menu"]')
          t.eq(await focusedText(t), "상세 보기", "첫 항목")
          t.eq(
            await t.page
              .locator(trig)
              .evaluate((e) => getComputedStyle(e).backgroundColor),
            await t.token(trig, "hover"),
            "열린 동안 hover"
          )
          // 포털로 뜬 메뉴도 넉넉(--c-h 48)
          t.eq(
            Math.round((await t.rect('[role="menuitem"] >> nth=0')).h),
            48,
            "스코프 밀도를 물려받음"
          )
          t.eq(
            await t.page
              .locator('[role="menuitem"] >> nth=2')
              .getAttribute("aria-disabled"),
            "true",
            "꺼진 항목"
          )
          await t.page.keyboard.press("Escape")
          await at("메뉴 4", menu.waitFor({ state: "detached" }))
          await t.page.waitForFunction(
            () =>
              document.activeElement?.closest("[data-testid]")?.dataset
                .testid === "menu-OR-1124-02",
            null,
            { timeout: WAIT_MS }
          )
          // 복제 — onAction 한 번
          await t.page.locator(trig).click()
          await at("메뉴 5", menu.waitFor())
          await t.page.getByRole("menuitem", { name: "복제" }).click()
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="log"]')?.textContent ===
              "OR-1124-02 copy"
          )
          // 항목을 빠르게 두 번 — 첫 클릭에 닫혀 한 번만(UC-40-05)
          await t.page.locator(trig).click()
          await at("메뉴 6", menu.waitFor())
          // 시계무관: 첫 클릭에 메뉴가 닫혀 두 번째 클릭은 닫히는 메뉴(모션 — 쥔 시계 밖)나 그 아래에 닿는다 — onAction 수는 사이와 무관(DOUBLE_GAP=1500에서도 통과)
          await t.dbl(t.page.getByRole("menuitem", { name: "복제" }))
          await t.wait(400)
          t.eq(await t.$("@acts").textContent(), "2", "onAction 수")
          // 삭제 — 메뉴가 닫힌 뒤 다이얼로그(겹치지 않음) · 취소하면 ⋯로
          await t.page.locator(trig).click()
          await at("메뉴 7", menu.waitFor())
          await t.page.getByRole("menuitem", { name: "삭제" }).click()
          const dlg = t.page.locator('[data-slot="confirm-dialog"]')
          await at("메뉴 8", dlg.waitFor())
          t.eq(await menu.count(), 0, "메뉴와 다이얼로그가 겹치지 않음")
          await dlg.getByRole("button", { name: "닫기" }).click()
          await at("메뉴 9", dlg.waitFor({ state: "detached" }))
          await t.page.waitForFunction(
            () =>
              document.activeElement?.closest("[data-testid]")?.dataset
                .testid === "menu-OR-1124-02"
          )
          // 확인 — 줄이 사라지면 본문으로
          await t.page.locator(trig).click()
          await at("메뉴 10", menu.waitFor())
          await t.page.getByRole("menuitem", { name: "삭제" }).click()
          await at("메뉴 11", dlg.waitFor())
          await dlg.getByRole("button", { name: "삭제" }).click()
          await at("메뉴 12", dlg.waitFor({ state: "detached" }))
          await t.page.waitForFunction(
            () => document.activeElement?.id === "main",
            null,
            { timeout: WAIT_MS }
          )
          t.eq(
            await t.page.locator(row("live", "OR-1124-02")).count(),
            0,
            "행 사라짐"
          )
        },
      "불러오는 중 — 이름 · aria-busy · 스켈레톤 높이 = 행 높이 · 다 오면 건수를 읽음(UC-39-07 · 05 30-43)":
        async (t) => {
          await t.open()
          const grid = `${W("loading")} [role="grid"]`
          t.eq(
            await t.page.locator(grid).getAttribute("aria-label"),
            "불러오는 주문 — 불러오는 중",
            "이름"
          )
          t.eq(
            await t.page
              .locator(`${W("loading")} .kui-table-frame`)
              .getAttribute("aria-busy"),
            "true",
            "aria-busy"
          )
          t.eq(
            await t.page.locator(`${W("loading")} .kui-table-tr`).count(),
            5,
            "스켈레톤 행 수"
          )
          t.eq(
            await t.page.locator(`${W("loading")} .kui-table-sort`).count(),
            0,
            "정렬이 눌리지 않음"
          )
          const st = '[data-testid="loading"] > [role="status"]'
          t.eq(
            await t.page.locator(st).textContent(),
            "불러오는 주문 — 불러오는 중입니다.",
            "읽는 글"
          )
          const skH = (await t.rect(`${W("loading")} .kui-table-tr >> nth=0`)).h
          t.eq(
            skH,
            (await t.rect(`${W("one")} .kui-table-tr`)).h,
            "스켈레톤 행 높이"
          )
          await t.$("@toggle-loading").click()
          await t.page.waitForFunction(
            (s) =>
              document.querySelector(s)?.textContent === "불러오는 주문 — 3건",
            st
          )
          t.eq(
            await t.page.locator(grid).getAttribute("aria-label"),
            "불러오는 주문",
            "이름 덧붙임 사라짐"
          )
          t.eq(
            await t.page
              .locator(`${W("loading")} .kui-table-frame`)
              .getAttribute("aria-busy"),
            null,
            "busy 사라짐"
          )
        },
      "불러오는 중 앱 글(loadingLabel) — 표 이름 · 리스트 이름 · 읽는 상태 글 셋에 · 다 오면 건수 글은 그대로":
        async (t) => {
          await t.open()
          const APP = "거래처 주문을 가져오는 중입니다"
          const grid = `${W("loading-label")} [role="grid"]`
          const st = '[data-testid="loading-label"] > [role="status"]'
          t.eq(
            [
              await t.page.locator(grid).getAttribute("aria-label"),
              await t.page
                .locator('[data-testid="loading-label"] .kui-table-items')
                .getAttribute("aria-label"),
              await t.page.locator(st).textContent(),
            ],
            [APP, APP, APP],
            "표 이름 · 리스트 이름 · 상태 글"
          )
          await t.$("@toggle-loading-label").click()
          await t.page.waitForFunction(
            (s) =>
              document.querySelector(s)?.textContent === "거래처 주문 — 3건",
            st
          )
          t.eq(
            await t.page.locator(grid).getAttribute("aria-label"),
            "거래처 주문",
            "다 오면 이름은 label"
          )
        },
      "불러오는 중 — 뼈대 줄은 읽지도 누르지도 않음(aria-hidden · inert) · 빈 rowheader 0(axe empty-table-header)":
        async (t) => {
          await t.open()
          const rows = await t.page
            .locator(`${W("loading")} tbody .kui-table-tr`)
            .evaluateAll((a) =>
              a.map((r) => [r.getAttribute("aria-hidden"), r.inert])
            )
          t.ok(rows.length >= 5, `줄 ${rows.length}`)
          t.ok(
            rows.every(([h, i]) => h === "true" && i === true),
            `aria-hidden · inert ${JSON.stringify(rows)}`
          )
          if (t.engine === "chromium")
            t.eq(
              (
                await axeViolations(t.page, {
                  rules: [
                    "empty-table-header",
                    "aria-required-children",
                    "aria-hidden-focus",
                  ],
                  root: '[data-testid="loading"]',
                })
              )
                .map((v) => `${v.id} ${v.target}`)
                .join(),
              "",
              "axe"
            )
        },
      "빈 행 — 헤더는 남고 빈 화면 · 필터 초기화 · 첫 페이지로 · 기본 글(UC-0-10)":
        async (t) => {
          await t.open()
          for (const id of [
            "empty-none",
            "empty-filter",
            "empty-missing",
            "empty-default",
          ]) {
            t.eq(
              await t.page.locator(`${W(id)} .kui-table-th`).count(),
              5,
              `${id} 헤더`
            )
            t.ok(
              await t.page.locator(`${W(id)} .kui-empty`).isVisible(),
              `${id} 빈 화면`
            )
          }
          t.eq(
            await t.page
              .locator(`${W("empty-default")} .kui-empty-title`)
              .textContent(),
            "표시할 항목이 없습니다",
            "기본 글"
          )
          await t.page
            .locator(`${W("empty-filter")}`)
            .getByRole("button", { name: "필터 초기화" })
            .click()
          t.eq(await t.$("@cleared").textContent(), "1", "필터 초기화")
          t.ok(
            await t.page
              .locator(`${W("empty-missing")}`)
              .getByRole("link", { name: "첫 페이지로" })
              .isVisible(),
            "첫 페이지로"
          )
        },
      "여러 행 선택 — 이름 · 전체 선택은 이 페이지 · 행 바탕 sel · 빈 곳 클릭은 선택 아님 · 좁히면 항목 왼쪽 체크(UC-39-06)":
        async (t) => {
          await t.open()
          await hydrated(t, `${W("select")} input[type="checkbox"]`)
          const boxes = t.page.locator(
            `${W("select")} [role="checkbox"], ${W("select")} input[type="checkbox"]`
          )
          t.ok(
            (await t.page.locator(W("select")).ariaSnapshot()).includes(
              "전체 선택"
            ),
            "전체 선택 이름"
          )
          t.ok(
            (await t.page.locator(W("select")).ariaSnapshot()).includes(
              "OR-1124-02 선택"
            ),
            "행 이름"
          )
          await t.page
            .locator(`${row("select", "OR-1124-03")} .kui-table-td >> nth=3`)
            .click()
          await t.wait(200)
          t.eq(
            await t.$("@selected").textContent(),
            "",
            "빈 곳 누름은 선택하지 않음"
          )
          await t.page
            .locator(`${W("select")} .kui-table-th .kui-choice-row`)
            .click()
          await t.page.waitForFunction(
            () =>
              document
                .querySelector('[data-testid="selected"]')
                .textContent.split(",").length === 4
          )
          const td = `${row("select", "OR-1124-02")} .kui-table-td`
          t.eq(
            await cellCss(t, td, "backgroundColor"),
            await t.token(td, "sel"),
            "선택 행 sel"
          )
          await t.page
            .locator(`${row("select", "OR-1124-02")} .kui-choice-row`)
            .click()
          await t.page.waitForFunction(
            () =>
              !document
                .querySelector('[data-testid="selected"]')
                .textContent.includes("OR-1124-02")
          )
          t.ok(await boxes.count(), "체크 있음")
          // 리스트는 부모 400 아래(폰)만 — 600은 표 그대로(W2 판정 3-5)
          await t.$("@select-box").evaluate((e) => (e.style.width = "399px"))
          await t.wait(300)
          t.ok(
            !(await t.page.locator(W("select")).isVisible()),
            "399에서 표 감춤"
          )
          const items = t.page.locator(
            '[data-testid="select"] .kui-table-item[data-row-id]'
          )
          t.eq(await items.count(), 4, "리스트")
          const first = await items
            .first()
            .evaluate((li) => li.firstElementChild?.matches(".kui-choice"))
          t.ok(first, "체크가 항목 왼쪽")
          t.eq(
            await t.page
              .locator(
                '[data-testid="select"] .kui-table-item[data-row-id="OR-1124-02"]'
              )
              .getAttribute("data-selected"),
            null,
            "푼 줄"
          )
          t.eq(
            await t.page
              .locator(
                '[data-testid="select"] .kui-table-item[data-row-id="OR-1124-03"]'
              )
              .getAttribute("data-selected"),
            "",
            "선택 그대로"
          )
          t.ok(
            await t.page
              .locator('[data-testid="select"] .kui-table-all')
              .isVisible(),
            "위에 전체 선택 행"
          )
        },
      "최소 너비 기본 760 — 목록 · 상세 템플릿 목록 칸 밖 표는 minWidth를 주지 않아도 760 · 주면 그 값":
        async (t) => {
          await t.open()
          const min = (id) =>
            t.page
              .locator(`[data-testid="${id}"] .kui-table-grid`)
              .evaluate((e) => getComputedStyle(e).minWidth)
          t.eq(await min("hide-1024"), "760px", "기본 760")
          t.eq(await min("scroll-900"), "640px", "minWidth 640")
          t.eq(await min("flush"), "320px", "패널 안 minWidth 320")
        },
      "열 숨김(hideBelow) — 799 칸에서 800 아래 숨는 열(거래처)은 머리 · 셀 모두 없음 · → 는 숨은 열을 건너뜀 · 1024 칸은 보임":
        async (t) => {
          await t.page.setViewportSize({ width: 1280, height: 900 })
          await t.open()
          /** 보이는 머리 셀 글 · 첫 행의 보이는 셀 수 */
          const seen = (id) =>
            t.page.locator(W(id)).evaluate((w) => {
              const on = (e) => e.getBoundingClientRect().width > 0
              const th = [...w.querySelectorAll('[role="columnheader"]')]
                .filter(on)
                .map((e) => e.textContent.trim())
              const row = w.querySelector("[data-row-id]")
              const cells = [
                ...row.querySelectorAll(
                  '[role="gridcell"], [role="rowheader"]'
                ),
              ].filter(on).length
              return { th, cells }
            })
          const narrow = await seen("hide-799")
          t.ok(
            !narrow.th.some((x) => x.startsWith("거래처")),
            `799 거래처 머리 없음 — ${narrow.th.join(" · ")}`
          )
          t.eq(narrow.cells, 4, "799 첫 행 셀 넷")
          const wide = await seen("hide-1024")
          t.ok(
            wide.th.some((x) => x.startsWith("거래처")),
            `1024 거래처 보임 — ${wide.th.join(" · ")}`
          )
          t.eq(wide.cells, 5, "1024 첫 행 셀 다섯")
          await hydrated(t, '[data-testid="hide-799"] .kui-table-grid')
          await t.page
            .locator(`${W("hide-799")} [role="columnheader"] >> nth=0`)
            .focus()
          await t.page.keyboard.press("ArrowRight")
          await t.page.keyboard.press("ArrowRight")
          const label = await t.page.evaluate(() =>
            document.activeElement?.textContent?.trim()
          )
          t.ok(
            /^상품/.test(label ?? ""),
            `→ 두 번은 상품(거래처 건너뜀) ${label}`
          )
        },
      "열 숨김 480 단계 — 자바스크립트 끔(서버 첫 렌더) 479 칸은 480 아래 숨는 열(거래처) 머리 · 셀 없음 · 480 칸은 보임":
        Object.assign(
          async (t) => {
            // 하이드레이션 전: 너비를 재기 전에는 CSS(컨테이너 쿼리)만 숨긴다. 창은 묶음 기본 1280 —
            // 자바스크립트를 끈 크로뮴에서 setViewportSize가 끝나지 않아 부르지 않는다
            await t.page.goto(`${t.base}/parts/data-table`, {
              waitUntil: "load",
            })
            const seen = (id) =>
              t.page.locator(W(id)).evaluate((w) => {
                const on = (e) => e.getBoundingClientRect().width > 0
                const th = [...w.querySelectorAll('[role="columnheader"]')]
                  .filter(on)
                  .map((e) => e.textContent.trim())
                const row = w.querySelector("[data-row-id]")
                const cells = [
                  ...row.querySelectorAll(
                    '[role="gridcell"], [role="rowheader"]'
                  ),
                ].filter(on).length
                return { th, cells }
              })
            const narrow = await seen("hide480-479")
            t.ok(
              !narrow.th.some((x) => x.startsWith("거래처")),
              `479 거래처 머리 없음 — ${narrow.th.join(" · ")}`
            )
            t.eq(narrow.cells, 4, "479 첫 행 셀 넷")
            const wide = await seen("hide480-480")
            t.ok(
              wide.th.some((x) => x.startsWith("거래처")),
              `480 거래처 보임 — ${wide.th.join(" · ")}`
            )
            t.eq(wide.cells, 5, "480 첫 행 셀 다섯")
          },
          { context: { javaScriptEnabled: false } }
        ),
      "열 숨김 480 단계 — 하이드레이션 뒤 479 칸은 거래처가 표에서 빠지고 → 는 건너뜀 · 480 칸은 보임":
        async (t) => {
          await t.page.setViewportSize({ width: 1280, height: 900 })
          await t.open()
          await hydrated(t, '[data-testid="hide480-479"] .kui-table-grid')
          const heads = (id) =>
            t.page
              .locator(`${W(id)} [role="columnheader"]`)
              .evaluateAll((a) => a.map((e) => e.textContent.trim()))
          const narrow = await heads("hide480-479")
          t.ok(
            !narrow.some((x) => x.startsWith("거래처")),
            `479 거래처 머리 없음 — ${narrow.join(" · ")}`
          )
          const wide = await heads("hide480-480")
          t.ok(
            wide.some((x) => x.startsWith("거래처")),
            `480 거래처 보임 — ${wide.join(" · ")}`
          )
          await t.page
            .locator(`${W("hide480-479")} [role="columnheader"] >> nth=0`)
            .focus()
          await t.page.keyboard.press("ArrowRight")
          await t.page.keyboard.press("ArrowRight")
          const label = await t.page.evaluate(() =>
            document.activeElement?.textContent?.trim()
          )
          t.ok(
            /^상품/.test(label ?? ""),
            `→ 두 번은 상품(거래처 건너뜀) ${label}`
          )
        },
      "열 숨김(hideBelow) — 정렬 중인 열을 숨겨도 정렬 상태 그대로 · 다시 넓어지면 같은 열 · 같은 방향":
        async (t) => {
          await t.page.setViewportSize({ width: 1280, height: 900 })
          await t.open()
          const amt = t.page.locator(
            `${W("hide-sorted")} [role="columnheader"]`,
            { hasText: "금액" }
          )
          t.eq(await amt.getAttribute("aria-sort"), "descending", "넓음 정렬")
          const order = () =>
            t.page
              .locator(`${W("hide-sorted")} [data-row-id]`)
              .evaluateAll((a) => a.map((r) => r.getAttribute("data-row-id")))
          const before = await order()
          await t.page.setViewportSize({ width: 700, height: 900 })
          await amt.waitFor({ state: "detached" })
          t.eq(await order(), before, "숨긴 동안 행 차례 그대로")
          await t.page.setViewportSize({ width: 1280, height: 900 })
          await amt.waitFor()
          t.eq(
            await amt.getAttribute("aria-sort"),
            "descending",
            "다시 넓어지면 같은 방향"
          )
        },
      "목록 전환 너비(listBelow) — 640이면 639는 목록 · 640은 표 · 800이면 799는 목록 · 800은 표 · 숨은 벌은 화면 읽기에도 없음":
        async (t) => {
          await t.open()
          for (const [id, list] of [
            ["below640-639", true],
            ["below640-640", false],
            ["below800-799", true],
            ["below800-800", false],
          ]) {
            const wide = await t.page.locator(W(id)).isVisible()
            const ul = t.page.locator(`[data-testid="${id}"] .kui-table-list`)
            t.eq(wide, !list, `${id} 표`)
            t.eq(await ul.isVisible(), list, `${id} 목록`)
            t.eq(
              await t.page
                .locator(`[data-testid="${id}"]`)
                .getByRole(list ? "table" : "list")
                .count(),
              0,
              `${id} 숨은 벌 안 읽힘`
            )
          }
          t.eq(
            await t.$("@below640-639").getAttribute("data-list-below"),
            "640",
            "속성"
          )
        },
      "좁은 너비 — 399는 리스트(이름 label) · 400 · 639 · 640은 표(639는 열이 넘쳐 가로 스크롤 — W2 판정 3-5) · 숨은 벌은 화면 읽기에도 없음 · 같은 id 0(UC-0-06 · UC-39-11)":
        async (t) => {
          await t.open()
          t.ok(
            !(await t.page.locator(W("list-399")).isVisible()),
            "399 표 감춤"
          )
          t.ok(
            await t.page
              .locator(
                '[data-testid="list-399"] ul[aria-label="좁은 너비 399"]'
              )
              .isVisible(),
            "399 목록"
          )
          for (const w of [400, 639, 640]) {
            t.ok(await t.page.locator(W(`list-${w}`)).isVisible(), `${w} 표`)
            t.ok(
              !(await t.page
                .locator(`[data-testid="list-${w}"] .kui-table-list`)
                .isVisible()),
              `${w} 목록 감춤`
            )
          }
          const sc = await t.page
            .locator('[data-testid="list-639"] [data-slot="scroll-shadow"]')
            .evaluate((e) => [
              e.scrollWidth > e.clientWidth + 1,
              ["auto", "scroll"].includes(getComputedStyle(e).overflowX),
            ])
          t.eq(sc, [true, true], "639 열이 넘쳐 가로 스크롤")
          const snap = await t.page
            .locator('[data-testid="list-399"]')
            .ariaSnapshot()
          t.ok(!/grid/.test(snap), "숨은 표는 읽히지 않음")
          t.ok(!/주문일/.test(snap), "hideInList 열 없음")
          const li =
            '[data-testid="list-399"] .kui-table-item[data-row-id="OR-1124-03"]'
          t.ok(
            await t.page.locator(`${li} [data-slot="row-menu"]`).isVisible(),
            "행 메뉴 그대로"
          )
          t.ok(
            await t.page.locator(`${li} .kui-table-item-bare`).isVisible(),
            "bareInList 아래 한 줄"
          )
          t.ok(
            await t.page.locator(`${li} dl[data-variant="bare"]`).isVisible(),
            "이름 - 값(44 bare)"
          )
          t.eq(
            await t.page
              .locator(
                '[data-testid="list-399"] .kui-table-item[data-row-id="OR-1124-02"]'
              )
              .getAttribute("aria-current"),
            "true",
            "리스트의 지금 항목(05 30-41)"
          )
          t.ok(
            await t.page
              .locator('[data-testid="list-399"] [data-slot="sort-menu"]')
              .isVisible(),
            "정렬 메뉴(05 30-40)"
          )
          const dup = await t.page.evaluate(() => {
            const ids = [
              ...document.querySelectorAll("[data-slot=data-table] [id]"),
            ].map((e) => e.id)
            return ids.length - new Set(ids).size
          })
          t.eq(dup, 0, "같은 id")
          t.eq(
            await t.page
              .locator('[data-slot=data-table] [title]:not([title=""])')
              .count(),
            0,
            "title 속성 없음(05 30-1 — react-aria 체크의 빈 title만)"
          )
        },
      "리스트 360 — 긴 이름 링크(CellLink) · 긴 글(CellText)도 제 셀 안에서 말줄임(최대 너비는 셀 너비를 넘지 않음 · 결함 F17 — 어드민 D13 /admins?state=long)":
        async (t) => {
          await t.open()
          await t.page.setViewportSize({ width: 360, height: 800 })
          const item =
            '[data-testid="list-360"] .kui-table-list .kui-table-item'
          // 데모 거래처 · 주문번호는 짧고 값 셀(약 287)이 CellText 최대 16rem(256)보다 넓다 — 테스트가 브라우저 안에서
          // 목록의 바깥 상자를 300으로 좁히고(값 셀 256 아래 · 어드민 223과 같은 조건) 첫 행의 글을 60자로 바꿔 검사한다(앱 코드는 그대로)
          await t.page.evaluate((sel) => {
            const li = document.querySelector(sel)
            li.closest(".demo-box").style.width = "300px"
            const long = "가나다라마바사아자차카타파하".repeat(5)
            for (const el of li.querySelectorAll(
              ".kui-truncate, .kui-cell-link-text"
            ))
              el.textContent = long
          }, item)
          await t.still(`${item} .kui-truncate`, { frames: 3 })
          const over = await t.page.evaluate((sel) => {
            const li = document.querySelector(sel)
            const edge = li.getBoundingClientRect().right
            const bad = []
            for (const el of li.querySelectorAll(
              ".kui-truncate, .kui-cell-link"
            )) {
              // 툴팁 고리(display: contents)는 상자가 없다 — 값 셀(dd) · 제목 셀이 기준
              const box = el
                .closest("dd, .kui-table-item-title")
                .getBoundingClientRect()
              const r = el.getBoundingClientRect()
              if (r.right > Math.min(box.right, edge) + 0.5)
                bad.push(
                  `${el.className} ${r.right.toFixed(1)} > 셀 ${box.right.toFixed(1)}`
                )
            }
            return {
              n: li.querySelectorAll(".kui-truncate, .kui-cell-link").length,
              dd: Math.max(
                ...[...li.querySelectorAll("dd")].map(
                  (d) => d.getBoundingClientRect().width
                )
              ),
              bad,
            }
          }, item)
          t.ok(over.n >= 2, `잰 글 ${over.n}`)
          t.ok(over.dd < 256, `값 셀 ${over.dd.toFixed(1)} < 16rem — 넘칠 조건`)
          t.eq(over.bad, [], "셀을 넘는 글")
        },
      "표 셀 — 긴 글(CellText 16rem) · 긴 이름 링크(CellLink 18rem)가 열을 늘리지 않음(F17 고침의 반대쪽 — 표 셀의 퍼센트 최대 너비는 열 너비 계산에서 빠짐)":
        async (t) => {
          await t.open()
          await t.page.setViewportSize({ width: 1280, height: 800 })
          const table = '[data-testid="list-640"] .kui-table-wide'
          await t.page.evaluate((sel) => {
            const long = "가나다라마바사아자차카타파하".repeat(5)
            const row = document.querySelector(`${sel} tbody tr`)
            for (const el of row.querySelectorAll(
              ".kui-truncate, .kui-cell-link-text"
            ))
              el.textContent = long
          }, table)
          // 가로 스크롤 그림자(ScrollShadow — animation-timeline: scroll())가 늘 running이라 t.still이 끝나지 않는다 — 글을 바꾼 뒤 프레임 수로
          await t.frames(3)
          const cells = await t.page.evaluate((sel) => {
            const row = document.querySelector(`${sel} tbody tr`)
            return [
              ...row.querySelectorAll(".kui-truncate, .kui-cell-link"),
            ].map((el) => ({
              name: el.className,
              el: el.getBoundingClientRect().width,
              cell: el.closest("td, th").getBoundingClientRect().width,
            }))
          }, table)
          t.ok(cells.length >= 2, `측정한 셀 ${cells.length}`)
          for (const c of cells) {
            t.ok(c.el <= 288.5, `${c.name} 너비 ${c.el.toFixed(1)} ≤ 최대`)
            // 셀 = 글 + 셀 안쪽 여백(양쪽 합 32 이하) — 넘으면 열이 글 전체 너비로 늘어난 것
            t.ok(
              c.cell - c.el <= 32.5,
              `${c.name} 셀 ${c.cell.toFixed(1)} − 글 ${c.el.toFixed(1)} ≤ 32`
            )
          }
        },
      "행 메뉴 — 360에서 60자 항목도 화면 안 · 리스트 안 크기 같음(UC-40-07)":
        Object.assign(
          async (t) => {
            // 웹킷은 react-aria 패널 위치 잡기의 ResizeObserver 경고를 오류로 낸다 — 그것만 거르고 나머지 오류는 여기서 검사한다
            const errors = []
            t.page.on(
              "pageerror",
              (e) =>
                !/ResizeObserver loop/.test(e.message) && errors.push(e.message)
            )
            t.page.on(
              "console",
              (m) =>
                m.type() === "error" &&
                !/ResizeObserver loop|Failed to load resource/.test(m.text()) &&
                errors.push(m.text())
            )
            await t.page.setViewportSize({ width: 360, height: 800 })
            await quietResize(t)
            await t.open()
            const trig =
              '[data-testid="list-360"] .kui-table-item[data-row-id="OR-1124-03"] [data-slot="row-menu"] button'
            await hydrated(t, trig)
            const r = await t.rect(trig)
            t.eq([Math.round(r.w), Math.round(r.h)], [28, 28], "리스트 안 28")
            await t.page.locator(trig).scrollIntoViewIfNeeded()
            await t.page.locator(trig).click()
            await t.page.locator('[role="menu"]').waitFor()
            await t.still('[role="menu"]')
            const m = await t.rect('[role="menu"]')
            t.ok(m.x >= 0 && m.right <= 360, `메뉴가 화면 안 ${m.x} ${m.right}`)
            t.eq(await t.overflow(), 0, "넘침")
            t.eq(errors, [], "브라우저 오류")
          },
          { allowErrors: true }
        ),
      "리스트 정렬 메뉴 — 고르면 링크로 replace(05 30-40)": async (t) => {
        await t.open()
        const b = '[data-testid="list-399"] [data-slot="sort-menu"]'
        await hydrated(t, b)
        await t.page.locator(b).click()
        await t.page
          .getByRole("menuitemradio", { name: "주문번호 오름차순" })
          .click()
        await t.page.waitForURL(/sort=id&dir=ascending/)
      },
      "가로 스크롤 — 넘치면 바램 24 · 안 넘치면 없음 · 고정 열은 639에서만 붙고 밑 셀이 비치지 않음(UC-0-07 · 08 · UC-39-12)":
        async (t) => {
          await t.open()
          const mask = (id) =>
            t.page
              .locator(`[data-testid="${id}"] [data-slot="scroll-shadow"]`)
              .evaluate(
                (e) =>
                  getComputedStyle(e).maskImage ||
                  getComputedStyle(e).webkitMaskImage
              )
          await t.wait(300)
          // 넘치지 않으면 바램 너비가 0(스크롤 타임라인이 쉬어 칠이 다 불투명) — 마스크 글에 24px가 있는지로 검사한다
          t.ok(
            /24px/.test(await mask("scroll-700")),
            `700 바램 ${await mask("scroll-700")}`
          )
          t.ok(!/24px/.test(await mask("scroll-900")), "900 바램 없음")
          t.ok(
            (await t.rect(`${W("scroll-700")} [role="grid"]`)).w >= 760,
            "최소 너비 760"
          )
          const pin = `${W("pin-639")} .kui-table-td[data-pinned] >> nth=0`
          t.eq(
            await t.page
              .locator(pin)
              .evaluate((e) => getComputedStyle(e).position),
            "sticky",
            "639 붙음"
          )
          t.ok(
            /-8px 0px 8px -8px/.test(
              await t.page
                .locator(pin)
                .evaluate((e) => getComputedStyle(e).boxShadow)
            ),
            "그림자"
          )
          const bg = await t.page
            .locator(pin)
            .evaluate((e) => getComputedStyle(e).backgroundColor)
          t.ok(!/rgba\(.*, 0\)|transparent/.test(bg), `바탕이 불투명 ${bg}`)
          const menu = `${W("pin-639")} .kui-table-td.kui-table-menu >> nth=0`
          t.eq(
            await t.page
              .locator(menu)
              .evaluate((e) => getComputedStyle(e).position),
            "sticky",
            "행 메뉴 열도 붙음"
          )
          const pr = await t.rect(pin)
          const mr = await t.rect(menu)
          t.near(pr.right, mr.x, 1, "고정 열이 행 메뉴 바로 왼쪽")
          t.eq(
            await t.page
              .locator(`${W("pin-700")} .kui-table-td[data-pinned] >> nth=0`)
              .evaluate((e) => getComputedStyle(e).position),
            "static",
            "700은 붙지 않음"
          )
          t.eq(
            await t.page
              .locator(`[data-testid="pin-639"] [data-slot="scroll-shadow"]`)
              .getAttribute("data-fade-edge"),
            "start",
            "639 왼쪽만"
          )
          t.eq(
            await t.page
              .locator(`[data-testid="pin-700"] [data-slot="scroll-shadow"]`)
              .getAttribute("data-fade-edge"),
            "both",
            "700 양쪽(05 30-2)"
          )
        },
      "서버에서 그린 50행 — 스트림이 열린 채로도 행이 다 옴(UC-0-13)": async (
        t
      ) => {
        const res = await t.page.request.get(`${t.base}/parts/data-table`)
        const html = await res.text()
        const n = new Set(html.match(/data-row-id="OR-20\d\d"/g)).size
        t.eq(n, 50, "서버 HTML의 행")
        await t.open()
        await t.$("@slow").waitFor()
        t.eq(
          await t.page.locator(`${W("server")} [data-row-id]`).count(),
          50,
          "하이드레이션 후 행"
        )
      },
      "자바스크립트 끔 — 행 · 링크 · 정렬 링크가 있고 정렬이 링크로 됨(05 30-7)":
        noJs(async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(`${t.base}/parts/data-table`, { waitUntil: "load" })
          t.eq(
            await t.page.locator(`${W("server")} [data-row-id]`).count(),
            50,
            "줄"
          )
          const a = t.page
            .locator(`${W("live")} .kui-table-th >> nth=1`)
            .locator("a")
          t.ok(/dir=ascending/.test(await a.getAttribute("href")), "정렬 링크")
          await a.click()
          await t.page.waitForURL(/dir=ascending/)
          t.eq(
            await t.page
              .locator(`${W("live")} .kui-table-tr >> nth=0`)
              .getAttribute("data-row-id"),
            "OR-1123-09",
            "서버가 정렬"
          )
        }),
      "화면에서 정렬 — 헤더를 누르면 onSortChange 한 번씩": async (t) => {
        await t.open()
        await hydrated(t, `${W("client")} [role="grid"]`)
        const h = t.page.locator(`${W("client")} .kui-table-th >> nth=0`)
        await h.click()
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="client-sort"]')
              .textContent === "id:descending"
        )
        await h.click()
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="client-sort"]')
              .textContent === "id:ascending"
        )
      },
      "잘린 이름은 툴팁(title 아님) — 잘리지 않으면 없음(UC-0-02)": async (
        t
      ) => {
        await t.open()
        const cut = `${row("live", "OR-1122-04")} .kui-truncate`
        await t.page.locator(cut).hover()
        await t.page.locator('[role="tooltip"]').waitFor()
        t.ok(
          (await t.page.locator('[role="tooltip"]').textContent()).startsWith(
            "온누리"
          ),
          "툴팁 글"
        )
        await t.page.mouse.move(0, 0)
        await t.wait(300)
        await t.page
          .locator(`${row("live", "OR-1124-03")} .kui-truncate`)
          .hover()
        await t.wait(500)
        t.eq(
          await t.page.locator('[role="tooltip"]').count(),
          0,
          "잘리지 않으면 툴팁 없음"
        )
      },
      "패널 안 flush — 바깥 테두리 없음 · 위아래 선만": async (t) => {
        await t.open()
        const box = '[data-testid="flush"] .kui-table-box'
        t.eq(await cellCss(t, box, "borderLeftWidth"), "0px", "좌")
        t.eq(await cellCss(t, box, "borderTopWidth"), "1px", "위")
      },
      "인쇄 — 행 메뉴 열 · 고정 열 · 셀 끝 링크 숨김, 이름 링크는 글, 넘침 풀림(UC-0-12)":
        async (t) => {
          await t.open()
          await t.page.emulateMedia({ media: "print" })
          t.eq(
            await t.page
              .locator(`${W("live")} .kui-table-th.kui-table-menu`)
              .evaluate((e) => getComputedStyle(e).display),
            "none",
            "행 메뉴 열"
          )
          t.eq(
            await t.page
              .locator(
                `${W("live")} .kui-table-th[data-pinned]:not(.kui-table-menu)`
              )
              .evaluate((e) => getComputedStyle(e).display),
            "none",
            "고정 열"
          )
          const link = `${row("live", "OR-1124-03")} .kui-cell-link`
          t.eq(
            await cellCss(t, link, "textDecorationLine"),
            "none",
            "밑줄 없음"
          )
          t.eq(
            await cellCss(t, link, "color"),
            await cellCss(
              t,
              `${row("live", "OR-1124-03")} .kui-table-td`,
              "color"
            ),
            "글색"
          )
          t.eq(
            await t.page
              .locator('[data-testid="scroll-700"] [data-slot="scroll-shadow"]')
              .evaluate((e) => getComputedStyle(e).overflowX),
            "visible",
            "넘침 풀림"
          )
          t.ok(await t.page.locator(W("list-399")).isVisible(), "인쇄는 표로")
        },
      "창 그리기 — 1,000행 중 보이는 행만 · 요소는 table · tr 그대로 · aria-rowcount · aria-rowindex · 자리 행 aria-hidden · axe 0(쓰는 앱 요청 C-57)":
        async (t) => {
          await t.open()
          await hydrated(t, `${W("virtual")} [role="grid"]`)
          await vwindowed(t)
          await vshow(t)
          const v = await t.page.evaluate(vstate, "virtual")
          t.ok(v.rows <= v.win, `그린 행 ${v.rows} ≤ 창 ${v.win}`)
          t.ok(v.trs <= v.win + 2, `tbody tr ${v.trs} ≤ 창 + 자리 행 2`)
          t.eq(v.tags, "TABLE TR TD", "표 요소 그대로(div 아님)")
          t.eq(v.rowcount, "1001", "aria-rowcount = 행 + 머리")
          t.eq(v.headIndex, "1", "머리 행 aria-rowindex")
          t.eq(
            [v.first, v.firstIndex],
            ["OR-10000", "2"],
            "첫 행 aria-rowindex"
          )
          t.ok(
            v.spacers.length >= 1 && v.spacers.every((h) => h === "true"),
            `자리 행 aria-hidden ${JSON.stringify(v.spacers)}`
          )
          if (t.engine === "chromium")
            t.eq(
              (await axeViolations(t.page, { root: '[data-demo="virtual"]' }))
                .map((x) => `${x.id} ${x.target}`)
                .join(),
              "",
              "axe"
            )
        },
      "창 그리기 — 자바스크립트 끔이면 모든 행(서버 첫 렌더)": noJs(
        async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML만 본다(데모는 ?vssr=1에서만 큰 표를 서버에서 그림)
          await t.page.goto(`${t.base}/parts/data-table?vssr=1`, {
            waitUntil: "load",
          })
          t.eq(
            await t.page
              .locator(`${W("virtual")} tbody > tr[data-row-id]`)
              .count(),
            1000,
            "표 행"
          )
        }
      ),
      "창 그리기 — 서버가 그린 모든 행에서 창으로(하이드레이션 뒤) — 붙은 tbody에서 행을 하나씩 빼지 않음":
        async (t) => {
          await countRowMutations(t)
          await t.page.goto(`${t.base}/parts/data-table?vssr=1`, {
            waitUntil: "load",
          })
          await hydrated(t, `${W("virtual")} [role="grid"]`)
          await vwindowed(t)
          const m = await rowMutations(t)
          t.ok(
            (m.virtual ?? 0) < 100,
            `붙은 tbody의 tr 넣고 빼기 ${JSON.stringify(m)} < 100`
          )
          const s = await vshow(t)
          t.eq(s.rowcount, "1001", "aria-rowcount")
          t.ok(s.rows <= s.win, `창 ${s.rows} ≤ ${s.win}`)
        },
      "창 그리기 — 키보드: Ctrl+End · Ctrl+Home · Page Down · 창 끝 아래 화살표가 창 밖 행으로 넘어가며 스크롤":
        async (t) => {
          await t.open()
          await hydrated(t, `${W("virtual")} [role="grid"]`)
          await vwindowed(t)
          await vshow(t)
          await t.page
            .locator(`${W("virtual")} tr[data-row-id="OR-10000"]`)
            .focus()
          await vuntil(t, "첫 행", '(s) => s.focus === "OR-10000"')
          await t.page.keyboard.press(`${CTRL}End`)
          const end = await vuntil(
            t,
            "Ctrl+End",
            '(s) => s.focus === "OR-10999" && s.focusIn'
          )
          t.eq(end.focusIndex, "1001", "마지막 행 aria-rowindex")
          t.ok(end.rows <= end.win, `끝에서도 창 ${end.rows} ≤ ${end.win}`)
          await t.page.keyboard.press(`${CTRL}Home`)
          const home = await vuntil(
            t,
            "Ctrl+Home",
            '(s) => s.focus === "OR-10000" && s.focusIn && s.first === "OR-10000" && s.full > 3'
          )
          // Page Down 한 번 = 다 보이는 행 수 정도(GridKeyboardDelegate — 보이는 높이만큼 아래 행)
          await t.page.keyboard.press("PageDown")
          const pd = await vuntil(
            t,
            "Page Down",
            '(s) => s.focus !== "OR-10000" && s.focusIn'
          )
          t.ok(
            Math.abs(vno(pd.focus) - home.full) <= 2,
            `Page Down ${vno(pd.focus)}행 ≈ 보이는 ${home.full}행`
          )
          // 처음 창(0-30) 밖까지 — 다섯 번 더
          let at0 = pd.focus
          for (let i = 0; i < 5; i++) {
            await t.page.keyboard.press("PageDown")
            const s = await vuntil(
              t,
              `Page Down ${i + 2}`,
              `(s) => s.focus !== ${JSON.stringify(at0)} && s.focusIn`
            )
            at0 = s.focus
          }
          t.ok(vno(at0) > 40, `창 밖으로 ${at0}`)
          // Page Up은 되돌아옴
          await t.page.keyboard.press("PageUp")
          const pu = await vuntil(
            t,
            "Page Up",
            `(s) => s.focus !== ${JSON.stringify(at0)} && s.focusIn`
          )
          t.ok(vno(pu.focus) < vno(at0), `Page Up ${pu.focus}`)
          // 창 끝 아래 화살표 — 그린 마지막 행 다음은 아직 없는 행
          const now = await t.page.evaluate(vstate, "virtual")
          const last = now.ids.at(-1)
          const next = `OR-${10000 + vno(last) + 1}`
          t.ok(!now.ids.includes(next), `다음 행 ${next}은 창 밖`)
          await t.page
            .locator(`${W("virtual")} tr[data-row-id="${last}"]`)
            .focus()
          await vuntil(
            t,
            "창 끝 행",
            `(s) => s.focus === ${JSON.stringify(last)}`
          )
          await t.page.keyboard.press("ArrowDown")
          const down = await vuntil(
            t,
            "아래 화살표",
            `(s) => s.focus === ${JSON.stringify(next)} && s.focusIn`
          )
          t.eq(down.focusIndex, String(vno(next) + 2), "다음 행 aria-rowindex")
        },
      "창 그리기 — 멀리 스크롤해도 포커스 행은 남음 · 창 밖으로 간 행의 메뉴 Esc는 ⋯로":
        async (t) => {
          await t.open()
          await hydrated(t, `${W("virtual")} [role="grid"]`)
          await vwindowed(t)
          await vshow(t)
          await t.page
            .locator(`${W("virtual")} tr[data-row-id="OR-10002"]`)
            .focus()
          await vuntil(t, "포커스", '(s) => s.focus === "OR-10002"')
          // 휠로 멀리 — 창이 옮겨 가도 포커스 행은 DOM에 남고 포커스 그대로
          await t.page.locator('[data-testid="virtual-box"]').hover()
          // 파이어폭스는 휠 한 번에 한 쪽(약 440)만 — 9000을 넘을 때까지 굴린다
          for (let i = 0; i < 60; i++) {
            await t.page.mouse.wheel(0, 3000)
            const y = await t.page
              .locator('[data-testid="virtual-box"]')
              .evaluate((b) => b.scrollTop)
            if (y > 9000) break
          }
          const far = await vuntil(
            t,
            "휠",
            "(s) => s.ids.some((id) => Number(id.slice(3)) - 10000 > 200)"
          )
          t.eq(far.focus, "OR-10002", "포커스 행 포커스 그대로")
          t.ok(far.ids.includes("OR-10002"), "포커스 행 DOM 유지")
          t.ok(far.rows <= far.win, `창 ${far.rows} ≤ ${far.win}`)
          // 맨 위로 — 행 메뉴를 열고, 열린 동안 칸이 멀리 스크롤돼도(앱의 새 행 알림 등) Esc는 ⋯로
          await t.page.keyboard.press(`${CTRL}Home`)
          await vuntil(t, "맨 위", '(s) => s.focus === "OR-10000" && s.focusIn')
          const trig = `${W("virtual")} [data-testid="vmenu-OR-10001"] button`
          const menu = t.page.locator('[role="menu"]')
          await t.page.locator(trig).click()
          await at("메뉴", menu.waitFor())
          await t.page.evaluate(() => {
            document.querySelector('[data-testid="virtual-box"]').scrollTop =
              30000
          })
          await vuntil(
            t,
            "메뉴 열린 채 스크롤",
            '(s) => s.ids.some((id) => Number(id.slice(3)) - 10000 > 400) && s.ids.includes("OR-10001")'
          )
          await t.page.keyboard.press("Escape")
          await at("메뉴 닫힘", menu.waitFor({ state: "detached" }))
          await at(
            "⋯로",
            t.page.waitForFunction(
              () =>
                document.activeElement?.closest("[data-testid]")?.dataset
                  .testid === "vmenu-OR-10001",
              null,
              { timeout: WAIT_MS }
            )
          )
        },
      "창 그리기 — 정렬 · 전체 선택 · 인쇄는 모든 행 · 좁은 칸 목록도 창(Tab이 다음 항목으로) · 문서 스크롤":
        async (t) => {
          await countRowMutations(t)
          await t.open()
          await hydrated(t, `${W("virtual")} [role="grid"]`)
          await vwindowed(t)
          await vshow(t)
          await vwindowed(t, "virtual-list")
          await vshow(t, "virtual-list")
          // 좁은 칸(360) — 목록만 그린다(숨은 표 없음) · 전체 수 · 순서 · 자리 항목 aria-hidden
          const l = await t.page.evaluate(vstate, "virtual-list")
          t.eq(l.wide, 0, "숨은 표를 그리지 않음")
          t.ok(l.rows <= l.win, `목록 창 ${l.rows} ≤ ${l.win}`)
          t.eq(l.setsize, "1000", "aria-setsize")
          t.eq(l.posinset[0], 1, "aria-posinset")
          t.ok(
            l.spacers.length >= 1 && l.spacers.every((h) => h === "true"),
            "자리 항목 aria-hidden"
          )
          // Tab — 그린 마지막 항목의 마지막 Tab 정지점에서 다음 항목으로(아직 없던 항목).
          // 행 메뉴 버튼 뒤에 말줄임 글(tabindex 0)이 오기도 한다 — 말줄임 여부는 엔진의 글꼴 너비에 따라 다름
          const lastItem = l.ids.at(-1)
          const nextItem = `OR-${10000 + vno(lastItem) + 1}`
          await t.page
            .locator(
              `[data-testid="virtual-list"] li[data-row-id="${lastItem}"] :is(a[href], button, [tabindex="0"])`
            )
            .last()
            .focus()
          await t.page.keyboard.press("Tab")
          await vuntil(
            t,
            "목록 Tab",
            `(s) => s.focus === ${JSON.stringify(nextItem)}`,
            "virtual-list"
          )
          // 정렬 — 주문번호 내림차순(창은 맨 위)
          await t.page
            .locator(`${W("virtual")} .kui-table-th`, { hasText: "주문번호" })
            .click()
          await vuntil(
            t,
            "정렬",
            '(s) => s.first === "OR-10999" && s.firstIndex === "2"'
          )
          // 전체 선택 — 그리지 않은 행도
          await t.page
            .locator(`${W("virtual")} .kui-table-th .kui-choice-row`)
            .click()
          await at(
            "전체 선택",
            t.page.waitForFunction(
              () =>
                document.querySelector('[data-testid="virtual-selected"]')
                  ?.textContent === "1000",
              null,
              { timeout: WAIT_MS }
            )
          )
          // 인쇄 — 모든 행(좁은 칸도 인쇄는 표로 · table.css @media print) · 앞뒤로 포커스는 같은 행에 · 붙은 tbody에서 행을 하나씩 바꾸지 않음
          const focused = await t.page
            .locator(`${W("virtual")} .kui-table-body > tr[data-row-id]`)
            .first()
            .getAttribute("data-row-id")
          await t.page
            .locator(`${W("virtual")} tr[data-row-id="${focused}"]`)
            .focus()
          await vuntil(t, "인쇄 전 포커스", `(s) => s.focus === "${focused}"`)
          await rowMutations(t)
          await t.page.emulateMedia({ media: "print" })
          await t.page.evaluate(() => dispatchEvent(new Event("beforeprint")))
          await at(
            "인쇄",
            t.page.waitForFunction(
              (s) =>
                document.querySelectorAll(
                  `${s} .kui-table-body > tr[data-row-id]`
                ).length === 1000 &&
                document.querySelectorAll(
                  '[data-testid="virtual-list"] .kui-table-body > tr[data-row-id]'
                ).length === 1000,
              W("virtual"),
              { timeout: WAIT_MS }
            )
          )
          await t.page.evaluate(() => dispatchEvent(new Event("afterprint")))
          await t.page.emulateMedia({ media: null })
          await vwindowed(t)
          await vuntil(t, "인쇄 뒤 포커스", `(s) => s.focus === "${focused}"`)
          const printMut = await rowMutations(t)
          t.ok(
            (printMut.virtual ?? 0) < 100,
            `인쇄 앞뒤 붙은 tbody의 tr 넣고 빼기 ${JSON.stringify(printMut)} < 100`
          )
          // 문서 스크롤 — 칸 높이를 푼 표(가장 가까운 스크롤 조상이 문서)
          await t.open({ vpage: "1" })
          await hydrated(t, `${W("virtual")} [role="grid"]`)
          await vwindowed(t)
          const top = await t.page
            .locator(W("virtual"))
            .evaluate((e) => e.getBoundingClientRect().top + scrollY)
          await t.scrolledTo(top + 20000)
          const pg = await vuntil(
            t,
            "문서 스크롤",
            `(s) => s.ids.some((id) => {
              const el = document.querySelector('[data-testid="virtual"] tr[data-row-id="' + id + '"]')
              const r = el.getBoundingClientRect()
              return r.top <= innerHeight / 2 && r.bottom >= innerHeight / 2
            })`
          )
          t.ok(pg.rows <= pg.win, `문서 스크롤 창 ${pg.rows} ≤ ${pg.win}`)
          t.ok(vno(pg.first) > 300, `창이 옮겨 감 ${pg.first}`)
        },
      "강제 색상 — 지금 행은 왼쪽 2px 테두리(05 20-6)": Object.assign(
        async (t) => {
          // 강제 색상 흉내는 크롬만(다른 엔진은 흉내가 없음)
          if (t.engine !== "chromium") return
          await t.open({ current: "OR-1124-03" })
          const first = `${row("live", "OR-1124-03")} .kui-table-td >> nth=0`
          t.eq(
            await t.page
              .locator(first)
              .evaluate((e) => getComputedStyle(e).borderInlineStartWidth),
            "2px",
            "왼쪽 2px"
          )
        },
        { context: { forcedColors: "active" } }
      ),
    },
  },
]
