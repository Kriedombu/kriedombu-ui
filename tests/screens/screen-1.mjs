// 화면1 목록(상품 · 웹) — 명세 70 화면1 · UC-화면1-01-13 · 05 70-4(왼쪽 필터 208) · 05 36
import {
  addressCheck,
  atParent,
  begin,
  destinationCheck,
  historyLength,
  hydrated,
  stateTests,
  until,
} from "./_lib.mjs"
import { WAIT_MS } from "../lib.mjs"

const WRAP = '[data-testid="filter-wrap"]'
const CARDS = '[data-slot="product-card"]'
const box = (t, sel) => t.page.locator(sel).first().boundingBox()
/** 툴바 · 41의 보이는 조각 — 세로 가운데(한 줄이면 모두 같음) · 검색 필드 너비(W2 판정 2-6) */
const lineOf = (t, tools, pager) =>
  t.page.evaluate(
    ([ts, ps]) => {
      const vis = (e) => e.getBoundingClientRect().width > 0
      const mid = (e) => {
        const b = e.getBoundingClientRect()
        return b.top + b.height / 2
      }
      const tool = document.querySelector(ts)
      const nav = document.querySelector(ps)
      return {
        tools: [...tool.children].filter(vis).map(mid),
        // 조각 높이 — 검색 필드가 세로로 늘지 않음(규칙이 안쪽 search-field까지 닿으면 224)
        hs: [...tool.children]
          .filter(vis)
          .map((e) => e.getBoundingClientRect().height),
        search: tool
          .querySelector(':scope > [data-slot="search-field"]')
          .getBoundingClientRect().width,
        pager: nav ? [...nav.children].filter(vis).map(mid) : [],
      }
    },
    [tools, pager]
  )
const spread = (xs) => Math.max(...xs) - Math.min(...xs)

export default {
  slug: "screen-1",
  path: "/screens/products",
  tests: {
    ...stateTests(),
    "W2 판정 7 — 웹 헤더 로고: 고리 24 + 14/20 600 · 고리↔글 12(어드민 사이드바 로고와 같은 값)":
      async (t) => {
        await begin(t)
        await t.open()
        const m = await t
          .$('[data-slot="site-header"] [data-slot="demo-brand"]')
          .evaluate((a) => {
            const r = (e) => e.getBoundingClientRect().toJSON()
            const ring = a.querySelector('[data-slot="demo-logo"]')
            const cs = getComputedStyle(a)
            const range = document.createRange()
            range.selectNodeContents(a.lastChild)
            return [
              [
                r(ring).width,
                r(ring).height,
                getComputedStyle(ring).borderTopWidth,
              ],
              [cs.fontSize, cs.lineHeight, cs.fontWeight],
              range.getBoundingClientRect().left - r(ring).right,
              ring.getAttribute("aria-hidden"),
            ]
          })
        t.eq(m[0], [24, 24, "5px"], "고리 24 · 테두리 5")
        t.eq(m[1], ["14px", "20px", "600"], "이름 14/20 600")
        t.near(m[2], 12, 0.5, "고리↔글 12")
        t.eq(m[3], "true", "고리는 읽지 않음")
      },
    "W2 판정 3-3 — 헤더 아래 선은 내리기 전에도 1px separator · 왼쪽 필터 영역 오른쪽 1px separator 세로선이 위로 헤더 선 · 아래로 푸터 선과 만남 · 위쪽 필터는 세로선 없음":
      async (t) => {
        await begin(t)
        // 창 1280(테스트 기본) — 부모 1168
        await t.open({ cat: "box" })
        const header = '[data-slot="site-header"]'
        const sep = await t.token(header, "separator")
        const read = () =>
          t.page.evaluate((h) => {
            const head = document.querySelector(h)
            const cell = document.querySelector(
              '[data-testid="filter-wrap"] .kui-split-cell'
            )
            const a = cell && getComputedStyle(cell, "::after")
            return {
              scrolled: head.hasAttribute("data-scrolled"),
              head: [
                getComputedStyle(head).borderBottomWidth,
                getComputedStyle(head).borderBottomColor,
                head.getBoundingClientRect().bottom,
              ],
              cell: cell && cell.getBoundingClientRect().toJSON(),
              line: a && [a.content, a.borderRightWidth, a.borderRightColor],
              foot: document
                .querySelector('[data-slot="site-footer"]')
                .getBoundingClientRect().top,
              aside: document
                .querySelector('[data-testid="filter-left"]')
                ?.getBoundingClientRect()
                .toJSON(),
            }
          }, header)
        const m = await read()
        t.eq(m.scrolled, false, "내리기 전")
        t.eq(m.head.slice(0, 2), ["1px", sep], "헤더 아래 선 1px separator")
        t.eq(m.line, ['""', "1px", sep], "세로선 1px · 헤더 선과 같은 색")
        t.near(m.cell.top, m.head[2], 0.5, "위로 헤더 선과 만남")
        t.near(m.cell.bottom, m.foot, 0.5, "아래로 푸터 선과 만남")
        t.ok(
          m.cell.right >= m.aside.right - 0.5,
          "선은 필터 영역 오른쪽(영역 안 글을 가르지 않음)"
        )
        await t.open({ cat: "box", filter: "top" })
        t.eq(
          await t.page.locator('[data-testid="filter-wrap"]').count(),
          0,
          "위쪽 필터는 세로선 없음"
        )
        t.eq(
          await t.css(header, "border-bottom-color"),
          sep,
          "위쪽 필터도 헤더 선"
        )
      },
    "UC-화면1-01 왼쪽 필터 — 부모 760부터 영역 208 + 사이 32, 759는 필터 버튼이 오른쪽 드로어(초기화 · n개 보기)":
      async (t) => {
        await begin(t)
        await t.open()
        await atParent(t, WRAP, 760)
        const left = await box(t, '[data-testid="filter-left"]')
        t.near(left.width, 208, 1, "왼쪽 패널 208")
        const list = await box(t, CARDS)
        t.near(list.x - (left.x + left.width), 32, 1, "사이 32")
        t.ok(
          !(await t.$('[data-testid="filter-drawer-box"]').isVisible()),
          "760에서 드로어 버튼 없음"
        )
        await atParent(t, WRAP, 759)
        t.ok(
          !(await t.$('[data-testid="filter-left"]').isVisible()),
          "759에서 왼쪽 패널 없음"
        )
        await hydrated(t, '[data-testid="filter-drawer-box"] button')
        await t.$('[data-testid="filter-drawer-box"] button').click()
        const dlg = t.page.getByRole("dialog")
        await dlg.waitFor()
        // 오른쪽에서 들어오는 동안에도 「오른쪽 끝 ≥ 화면 − 1」은 맞다 — 다 들어온 뒤의 위치(오른쪽 끝 = 화면 ±1)를 측정한다
        const d = await t.box(dlg)
        t.near(
          d.x + d.width,
          (await t.page.viewportSize()).width,
          1,
          "오른쪽 드로어"
        )
        t.ok((await dlg.textContent()).includes("24개 보기"), "결과 버튼 글")
        t.ok((await dlg.textContent()).includes("초기화"), "초기화")
      },
    "W2 판정 2-6 — 창 720 · 800 · 864 · 960 · 1280에서 검색 바(왼쪽 필터) · 필터 바(위쪽 필터) 한 줄 · 검색 224-320 · 41 한 줄":
      async (t) => {
        await begin(t)
        for (const [q, bar, n] of [
          [{}, '[data-testid="search-bar"]', [3, 2]],
          [{ filter: "top" }, '[data-testid="filter-bar"]', [4, 4]],
        ])
          for (const vw of [720, 800, 864, 960, 1280]) {
            await t.page.setViewportSize({ width: vw, height: 900 })
            await t.open(q)
            const m = await lineOf(t, bar, '[data-slot="pagination-nav"]')
            const tag = `${q.filter ?? "left"} ${vw}`
            // 왼쪽 필터는 부모 760 아래만 드로어 버튼이 보인다(720) — 검색 · 드로어 버튼 · 정렬, 그 위는 검색 · 정렬
            t.eq(m.tools.length, vw === 720 ? n[0] : n[1], `${tag} 조각 수`)
            t.ok(spread(m.tools) < 1, `${tag} 한 줄 ${m.tools}`)
            t.ok(spread(m.hs) < 1, `${tag} 조각 높이 같음 ${m.hs}`)
            t.ok(
              m.search >= 224 - 0.5 && m.search <= 320.5,
              `${tag} 검색 ${m.search}`
            )
            t.eq(m.pager.length, 2, `${tag} 41 요약 + 번호`)
            t.ok(spread(m.pager) < 1, `${tag} 41 한 줄 ${m.pager}`)
            t.eq(await t.overflow(), 0, `${tag} 넘침`)
          }
      },
    "UC-화면1-02 위쪽 필터 — 제목 아래 가로 줄(검색 · 필터 버튼 · 정렬)":
      async (t) => {
        await begin(t)
        await t.open({ filter: "top" })
        const bar = await box(t, '[data-testid="filter-bar"]')
        const h1 = await box(t, "h1")
        t.ok(bar.y > h1.y, "제목 아래")
        t.ok(
          (await t.page
            .locator('[data-testid="filter-bar"] [data-slot="filter-pick"]')
            .count()) === 2,
          "필터 버튼 둘"
        )
        t.eq(
          await t.page.locator('[data-testid="filter-left"]').count(),
          0,
          "왼쪽 패널 없음"
        )
      },
    "UC-화면1-03 빈 — 점선 빈 화면 · 조건을 줄이라는 글 + 「필터 초기화」":
      async (t) => {
        await begin(t)
        await t.open({ q: "없는상품" })
        const empty = t.page.locator('[data-slot="empty-state"]')
        t.ok((await empty.textContent()).includes("조건을 줄이거나"), "글")
        const reset = empty.getByRole("link", { name: "필터 초기화" })
        await hydrated(t, '[data-slot="empty-state"] a')
        await reset.click()
        await t.page.waitForURL((u) => !u.search.includes("q="))
        await t.page.locator(CARDS).first().waitFor()
      },
    "UC-화면1-04 조건 바꿈 — 앞 카드가 남고 「목록을 불러오는 중」(role=status)":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, '[data-testid="filter-left"] a')
        await t.page.route("**/screens/products?**", async (r) => {
          await new Promise((x) => setTimeout(x, 800))
          await r.continue()
        })
        await t.page
          .locator('[data-testid="filter-left"] a', { hasText: "박스" })
          .click()
        await until(t, () =>
          [...document.querySelectorAll('[role="status"]')].some((e) =>
            e.textContent.includes("불러오는 중")
          )
        )
        t.ok((await t.page.locator(CARDS).count()) > 0, "앞 카드가 남음")
        await t.page.waitForURL(/cat=box/)
      },
    "UC-화면1-05 성공 — 카드 그리드 · 상품 카드는 옅은 테두리(variant는 기본 flush — 화면이 고르지 않음 · W2 판정 4-3) · 페이지 번호":
      async (t) => {
        await begin(t)
        await t.open()
        t.eq(await t.page.locator(CARDS).count(), 12, "한 페이지 12장")
        t.eq(await t.css(CARDS, "border-top-width"), "1px", "옅은 테두리")
        t.eq(
          await t.page.locator(CARDS).first().getAttribute("data-variant"),
          "flush",
          "기본 variant"
        )
        t.eq(await t.page.locator('[data-slot="pagination"]').count(), 1, "41")
      },
    "W2 판정 4-2 — 카드 행 사이 16(촘촘 12에서) · 열 사이 16 그대로 · 창 1280 · 720 · 390":
      async (t) => {
        await begin(t)
        for (const w of [1280, 720, 390]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          await t.open({ cat: "box", theme: "web", density: "compact" })
          const m = await t.page.evaluate((cs) => {
            const cards = [...document.querySelectorAll(cs)].map((c) =>
              c.getBoundingClientRect()
            )
            const row1 = cards.findIndex((r) => r.top > cards[0].bottom)
            return {
              rows: cards[row1].top - cards[0].bottom,
              cols: cards[1].left - cards[0].right,
            }
          }, CARDS)
          t.near(m.rows, 16, 0.5, `${w} 행 사이`)
          t.near(m.cols, 16, 0.5, `${w} 열 사이`)
        }
      },
    "UC-화면1-06 오류 — 68 + 「다시 시도」 · 조건은 남음": async (t) => {
      await begin(t)
      await t.open({ q: "박스", state: "error" })
      await t.page.locator('[data-slot="error-state"]').waitFor()
      t.eq(
        await t.page.getByRole("button", { name: "다시 시도" }).count(),
        1,
        "다시 시도"
      )
      t.ok(t.page.url().includes("q="), "조건 남음")
    },
    "UC-화면1-08 많음 — 건수 1,240 · 페이지를 옮기면 목록 맨 위로": async (
      t
    ) => {
      await begin(t)
      await t.open({ state: "many" })
      t.ok(
        (await t.$('[data-slot="page-head"]').textContent()).includes(
          "1,240개"
        ),
        "건수"
      )
      await hydrated(t, '[data-slot="pagination"] a')
      // 글꼴이 늦게 와 헤더 높이(scroll-padding-top)가 바뀌지 않게
      await t.page.evaluate(() => document.fonts.ready)
      // 끝까지 내리고 헤더가 다 줄어든 뒤에 누른다 — 줄어드는 0.2초 동안 누르면 번호의 위치가 16 옮겨 간다
      await t.scrolledTo(
        await t.page.evaluate(() => document.body.scrollHeight),
        { scrolled: true }
      )
      await t.page
        .locator('[data-slot="pagination"] a', { hasText: "2" })
        .first()
        .click()
      await t.page.waitForURL(/page=2/)
      // 세 엔진 모두 목록 맨 위가 화면 위(scroll-padding-top) 줄에 — 웹킷에서 Next가 페이지 맨 위로 옮기던 것을 41이 되돌림
      await until(t, () => {
        const top =
          document.getElementById("product-grid")?.getBoundingClientRect()
            .top ?? -1
        const pad =
          parseFloat(
            getComputedStyle(document.documentElement).scrollPaddingTop
          ) || 0
        // 헤더 밑으로 들어가지 않고(−2) 위 줄에 붙음(새 페이지의 위쪽 글이 몇 px 바뀌는 것은 둠 — +24)
        return top >= pad - 2 && top <= pad + 24
      })
      await t.wait(400)
      const off = await t.page.evaluate(
        () =>
          document.getElementById("product-grid").getBoundingClientRect().top -
          (parseFloat(
            getComputedStyle(document.documentElement).scrollPaddingTop
          ) || 0)
      )
      t.ok(off >= -2 && off <= 24, `그 자리에 머묾 ${off}`)
    },
    "UC-화면1-09 긴 문자열 320 — 이름 두 줄 뒤 말줄임 · 310,000,000원이 카드 안 · 넘침 0":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize({ width: 320, height: 800 })
        await t.open({ state: "long" })
        t.eq(await t.overflow(), 0, "넘침")
        const name = t.page.locator(`${CARDS} h3`).first()
        const lines = await name.evaluate((h) =>
          Math.round(
            h.getBoundingClientRect().height /
              parseFloat(getComputedStyle(h).lineHeight)
          )
        )
        t.ok(lines <= 2, `이름 ${lines}줄`)
        const card = await box(t, CARDS)
        const price = await box(t, `${CARDS} [data-slot="price"]`)
        t.ok(price.x + price.width <= card.x + card.width + 0.5, "값이 카드 안")
      },
    "UC-화면1-10 조건 둘 → 새로고침 → 상세 → 뒤로 — 같은 조건 · 같은 위치 · 조건 바꿈은 기록에 쌓이지 않음":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, '[data-testid="filter-left"] a')
        const before = await historyLength(t)
        await t.page
          .locator('[data-testid="filter-left"] a', { hasText: "완충재" })
          .click()
        await t.page.waitForURL(/cat=wrap/)
        await t.page
          .locator('[data-testid="filter-left"] a', { hasText: "재고 있음만" })
          .click()
        await t.page.waitForURL(/stock=1/)
        t.eq(await historyLength(t), before, "replace")
        await t.page.reload()
        t.ok(
          /cat=wrap/.test(t.page.url()) && /stock=1/.test(t.page.url()),
          "새로고침 뒤 같은 조건"
        )
        t.ok(
          (await t.$('[data-slot="filter-chips"]').textContent()).includes(
            "분류: 완충재"
          ),
          "칩"
        )
        await hydrated(t, `${CARDS} a`)
        await t.scrolledTo(300, { scrolled: true })
        const at = await t.page.evaluate(() => scrollY)
        await t.page.locator(`${CARDS} a`).first().click()
        await t.page.waitForURL(/\/screens\/products\/p\d+/)
        await t.page.goBack()
        await t.page.waitForURL(/cat=wrap/)
        await until(t, (y) => Math.abs(window.scrollY - y) < 40, at)
      },
    "UC-화면1-11 페이지 2를 두 번 빠르게 — 2페이지에 한 번 · 기록 하나": async (
      t
    ) => {
      await begin(t)
      await t.open()
      await hydrated(t, '[data-slot="pagination"] a')
      const before = await historyLength(t)
      const two = t.page
        .locator('[data-slot="pagination"] a', { hasText: "2" })
        .first()
      await two.evaluate((a) => {
        a.click()
        a.click()
      })
      await t.page.waitForURL(/page=2/)
      await t.wait(500)
      t.eq(await historyLength(t), before + 1, "기록 하나")
    },
    "UC-화면1-12 키보드 — 드로어는 Esc로 닫히고 포커스는 필터 버튼": async (
      t
    ) => {
      await begin(t)
      await t.open()
      await atParent(t, WRAP, 600)
      const btn = t.$('[data-testid="filter-drawer-box"] button')
      await hydrated(t, '[data-testid="filter-drawer-box"] button')
      await btn.focus()
      await t.page.keyboard.press("Enter")
      await t.page.getByRole("dialog").waitFor()
      await t.page.keyboard.press("Escape")
      await t.page.getByRole("dialog").waitFor({ state: "detached" })
      // 포커스 되돌림은 창이 떨어진 뒤의 정리(효과)에서 온다 — 될 때까지 다시 읽고(5초) 끝까지 아니면 아래에서 실패(측정 2026-11-29: chromium 6번째 실행에서 떨어진 직후 읽어 실패)
      await t.page
        .waitForFunction(
          () =>
            document.activeElement ===
            document.querySelector('[data-testid="filter-drawer-box"] button'),
          null,
          { timeout: WAIT_MS }
        )
        .catch(() => {})
      t.ok(
        await btn.evaluate((b) => b === document.activeElement),
        "포커스가 필터 버튼"
      )
    },
    "UC-화면1-13 자바스크립트 없이 검색 — GET 폼으로 같은 결과": async (
      t,
      { ctx }
    ) => {
      const off = await ctx.browser().newContext({ javaScriptEnabled: false })
      const page = await off.newPage()
      try {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await page.goto(`${t.base}/screens/products`)
        await page.locator('input[name="q"]').fill("테이프")
        await page.keyboard.press("Enter")
        await page.waitForURL(/q=/)
        t.ok((await page.locator(CARDS).count()) > 0, "결과")
      } finally {
        await off.close()
      }
    },
    "손님 — 값 대신 「로그인하면 거래처 단가」": async (t) => {
      await begin(t, { user: "guest" })
      await t.open()
      t.ok(
        (await t.$(`${CARDS} [data-slot="price"]`).textContent()).includes(
          "로그인하면"
        ),
        "안내 글"
      )
    },
    "주소 대조(실행) — 링크가 모두 열림": (t) => addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
