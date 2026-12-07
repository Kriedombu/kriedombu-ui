// 화면2 목록(어드민 표) — 명세 70 화면2 · UC-화면2-01-12 · 화면2r · 05 36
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

const PANEL = '[data-slot="list-panel"]'
const TOOLS = `${PANEL} [role="search"]`
const box = (t, sel) => t.page.locator(sel).first().boundingBox()
/** 도구 줄 · 41의 보이는 조각 — 세로 가운데(한 줄이면 모두 같음) · 검색 칸 폭(W2 판정 2-6) */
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
        // 조각 높이 — 검색 칸이 세로로 늘지 않음(규칙이 안쪽 search-field까지 닿으면 224)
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
  slug: "screen-2",
  path: "/screens/admin/orders",
  tests: {
    ...stateTests(),
    "UC-화면2-01 한 판 — 도구 줄(검색 320 · 필터 단추 왼쪽, 정렬 오른쪽 끝) · 칩 · 표 · 페이지, 바깥 검색 단추 없음":
      async (t) => {
        await begin(t)
        await t.open()
        await atParent(t, PANEL, 1000)
        const search = await box(t, `${TOOLS} [data-slot="search-field"]`)
        t.near(search.width, 320, 1, "검색 최대 320(W2 판정 2-6)")
        const pick = await box(t, `${TOOLS} [data-slot="filter-pick"]`)
        t.ok(pick.x > search.x, "필터 단추는 검색 오른쪽")
        const tools = await box(t, TOOLS)
        const sort = await box(t, `${TOOLS} [data-slot="sort-menu"]`)
        t.near(sort.x + sort.width, tools.x + tools.width, 1, "정렬 오른쪽 끝")
        t.eq(
          await t.page
            .locator(`${TOOLS} button`, { hasText: /^검색$/ })
            .count(),
          0,
          "바깥 검색 단추 없음"
        )
        for (const s of ["filter-chips", "data-table", "pagination"])
          t.eq(
            (await t.page.locator(`${PANEL} [data-slot="${s}"]`).count()) > 0,
            true,
            s
          )
      },
    "UC-화면2-02 부모 399 · 400 · 639 — 399에서 검색이 한 줄을 채움, 400부터 「검색 224 + 필터 + 정렬」이 담기면 한 줄(W2 판정 2-6)":
      async (t) => {
        await begin(t)
        await t.open()
        await atParent(t, PANEL, 399)
        const tools = await box(t, TOOLS)
        const s1 = await box(t, `${TOOLS} [data-slot="search-field"]`)
        t.near(s1.width, tools.width, 0.6, `399 검색 ${s1.width}`)
        for (const w of [410, 639]) {
          await atParent(t, PANEL, w)
          const m = await lineOf(
            t,
            TOOLS,
            `${PANEL} [data-slot="pagination-nav"]`
          )
          t.ok(spread(m.tools) < 1, `${w} 도구 줄 한 줄 ${m.tools}`)
          t.ok(spread(m.hs) < 1, `${w} 조각 높이 같음 ${m.hs}`)
          t.ok(
            m.search >= 224 - 0.5 && m.search <= 320.5,
            `${w} 검색 ${m.search}`
          )
        }
      },
    "W2 판정 2-6 — 창 720 · 800 · 864 · 960 · 1280(사이드바 펼침)에서 도구 줄(검색 · 필터 · 정렬) 한 줄 · 검색 224-320 · 41 한 줄":
      async (t) => {
        await begin(t)
        for (const vw of [720, 800, 864, 960, 1280]) {
          await t.page.setViewportSize({ width: vw, height: 900 })
          await t.open()
          const m = await lineOf(
            t,
            TOOLS,
            `${PANEL} [data-slot="pagination-nav"]`
          )
          t.eq(m.tools.length, 3, `${vw} 조각 셋`)
          t.ok(spread(m.tools) < 1, `${vw} 도구 줄 한 줄 ${m.tools}`)
          t.ok(spread(m.hs) < 1, `${vw} 조각 높이 같음 ${m.hs}`)
          t.ok(
            m.search >= 224 - 0.5 && m.search <= 320.5,
            `${vw} 검색 ${m.search}`
          )
          t.eq(m.pager.length, 2, `${vw} 41 요약 + 번호`)
          t.ok(spread(m.pager) < 1, `${vw} 41 한 줄 ${m.pager}`)
          t.eq(await t.overflow(), 0, `${vw} 넘침`)
        }
      },
    "W2 판정 3-2 — 81 로고 줄 = 상단바 높이 · 아래 선 한 줄(세 밀도 · 촘촘 60) · 접으면 56 · 판 안 좌우 8 · 고리 · 얼굴 가운데":
      async (t) => {
        await begin(t)
        await t.open()
        const side = '[data-slot="side-nav"]'
        const read = () =>
          t.page.evaluate((s) => {
            const r = (e) => e.getBoundingClientRect().toJSON()
            const nav = document.querySelector(s)
            return {
              bar: r(document.querySelector('[data-slot="top-bar"]')),
              brand: r(nav.querySelector(".kui-side-brand")),
              nav: r(nav),
              logo: r(nav.querySelector(".kui-side-logo")),
              av: r(nav.querySelector(".kui-side-foot .kui-avatar")),
              items: [
                ...nav.querySelectorAll(".kui-side-scroll .kui-side-item"),
              ]
                .map(r)
                .filter((b) => b.width > 0),
            }
          }, side)
        for (const [d, h] of [
          ["compact", 60],
          ["regular", 68],
          ["roomy", 80],
        ]) {
          await t.page.evaluate(
            (x) => (document.documentElement.dataset.density = x),
            d
          )
          await t.frames(2)
          const m = await read()
          t.eq(m.bar.height, h, `${d} 상단바`)
          t.eq(m.brand.height, m.bar.height, `${d} 로고 줄 = 상단바`)
          t.near(m.brand.bottom, m.bar.bottom, 0.5, `${d} 아래 선 한 줄`)
        }
        await t.page.evaluate(
          () => (document.documentElement.dataset.density = "compact")
        )
        await t.page
          .locator('[data-slot="side-nav-rail-toggle"] button')
          .click()
        await t.page.waitForFunction(
          (s) => document.querySelector(s).getBoundingClientRect().width === 56,
          side
        )
        await t.still(side)
        const m = await read()
        const mid = m.nav.left + m.nav.width / 2
        t.eq(m.nav.width, 56, "접힘 56")
        t.eq(m.brand.height, m.bar.height, "접혀도 로고 줄 = 상단바")
        t.near(m.logo.left + m.logo.width / 2, mid, 0.5, "고리 가운데")
        t.near(m.av.left + m.av.width / 2, mid, 0.5, "얼굴 가운데")
        t.ok(m.items.length > 3, `칸 ${m.items.length}`)
        for (const [i, b] of m.items.entries()) {
          t.near(b.left - m.nav.left, 8, 0.5, `${i} 왼쪽 8`)
          t.near(m.nav.right - b.right, 8, 0.5, `${i} 오른쪽 8`)
        }
      },
    "W2 판정 3-5 — 창 720 · 800 · 864 · 960 · 1280(사이드바 펼침)에서 39 표 그대로(줄 목록 아님) · 넘치는 열은 표 안 가로 넘김 · 쪽 넘침 0 · 부모 399에서만 줄 목록":
      async (t) => {
        await begin(t)
        const TABLE = '[data-slot="data-table"]'
        const shown = () =>
          t.page.evaluate((s) => {
            const e = document.querySelector(s)
            const vis = (x) => x && getComputedStyle(x).display !== "none"
            const sc = e.querySelector(
              '.kui-table-wide [data-slot="scroll-shadow"]'
            )
            return {
              w: e.getBoundingClientRect().width,
              table: vis(e.querySelector(".kui-table-wide")),
              list: vis(e.querySelector(".kui-table-list")),
              over: sc ? sc.scrollWidth > sc.clientWidth + 1 : null,
            }
          }, TABLE)
        for (const vw of [720, 800, 864, 960, 1280]) {
          await t.page.setViewportSize({ width: vw, height: 900 })
          await t.open()
          const m = await shown()
          t.eq([m.table, m.list], [true, false], `${vw} 표(부모 ${m.w})`)
          t.eq(await t.overflow(), 0, `${vw} 쪽 넘침`)
          if (m.w < 640) t.ok(m.over, `${vw} 부모 ${m.w} — 표 안 가로 넘김`)
        }
        await atParent(t, TABLE, 399)
        const n = await shown()
        t.eq([n.table, n.list], [false, true], "부모 399 줄 목록")
        await atParent(t, TABLE, 400)
        const w = await shown()
        t.eq([w.table, w.list], [true, false], "부모 400 표")
      },
    "UC-화면2-03 빈 — 도구 줄은 남고 판 안에 빈 화면 · 「필터 초기화」": async (
      t
    ) => {
      await begin(t)
      await t.open({ q: "없는주문" })
      t.ok(await t.$(TOOLS).isVisible(), "도구 줄")
      t.eq(
        await t.page
          .locator(`${PANEL} [data-slot="empty-state"] a:visible`, {
            hasText: "필터 초기화",
          })
          .count(),
        1,
        "필터 초기화"
      )
    },
    "UC-화면2-04 조건 바꿈 — 도구 줄과 표의 자리 변화 0 · 앞 줄이 남음": async (
      t
    ) => {
      await begin(t)
      await t.open()
      await hydrated(t, `${TOOLS} [data-slot="filter-pick"]`)
      const y0 = [(await box(t, TOOLS)).y, (await box(t, `${PANEL} table`)).y]
      await t.page.route("**/screens/admin/orders?**", async (r) => {
        await new Promise((x) => setTimeout(x, 700))
        await r.continue()
      })
      await t.$(`${TOOLS} [data-slot="filter-pick"]`).click()
      await t.page.getByRole("option", { name: "승인 대기" }).click()
      t.ok(
        (await t.page.locator(`${PANEL} tbody tr`).count()) > 0,
        "앞 줄이 남음"
      )
      await t.page.waitForURL(/st=waiting/)
      await t.wait(300)
      const y1 = [(await box(t, TOOLS)).y, (await box(t, `${PANEL} table`)).y]
      t.eq(y1, y0, "자리 그대로")
      t.ok(
        (await t.$('[data-slot="filter-chips"]').textContent()).includes(
          "상태: 승인 대기"
        ),
        "칩"
      )
    },
    "UC-화면2-05 성공 — 83(제목 · 설명 · 등록 단추) + 표 줄 36(촘촘)": async (
      t
    ) => {
      await begin(t)
      await t.open()
      const head = t.$('[data-slot="page-head"]')
      t.ok((await head.textContent()).includes("주문 관리"), "제목")
      t.eq(
        await head.locator("a", { hasText: "상품 등록" }).count(),
        1,
        "등록 단추"
      )
      const h = await t.page
        .locator(`${PANEL} tbody tr`)
        .first()
        .evaluate((r) => r.getBoundingClientRect().height)
      t.near(h, 36, 1, "줄 높이")
    },
    "UC-화면2-06 오류 · 권한 없음 — 68 + 다시 시도 · 4A": async (t) => {
      await begin(t)
      await t.open({ state: "error" })
      t.eq(
        await t.page.getByRole("button", { name: "다시 시도" }).count(),
        1,
        "다시 시도"
      )
      await t.open({ state: "forbidden" })
      t.ok(
        (await t.page.locator("h1").textContent()).startsWith("오류 403"),
        "4A 권한 없음"
      )
    },
    "UC-화면2-07 많음 — 페이지를 옮길 때만 표 맨 위로 · 줄 수 10 · 25 · 50":
      async (t) => {
        await begin(t)
        // 높이 500 — 끝까지 내리면 표 맨 위가 화면 위 여백(72)보다 올라가는 높이(1280×900은 문서가 내려가지 않는다. 옛 통과는 옆 막대가 검토 막대 88만큼
        // 문서를 늘린 헛 스크롤 덕에 표가 258에 있었을 뿐 표 맨 위로 옮김을 재지 않았다 — 결함 F7 고침 2026-12-08)
        await t.page.setViewportSize({ width: 1280, height: 500 })
        await t.open({ state: "many" })
        t.eq(await t.page.locator(`${PANEL} tbody tr`).count(), 10, "10줄")
        // 끝까지 내리고 스크롤이 멈춘 뒤에 누른다(screen-1과 같은 도구 — 어드민 셸에는 줄어드는 머리글이 없어 스크롤만 본다)
        await t.scrolledTo(
          await t.page.evaluate(() => document.body.scrollHeight)
        )
        t.ok(
          await t.page.evaluate(
            () =>
              document
                .querySelector('[data-slot="list-panel"] table')
                .getBoundingClientRect().top <
              parseFloat(
                getComputedStyle(document.documentElement).scrollPaddingTop
              )
          ),
          "누르기 전 표 맨 위가 화면 위 여백보다 위(옮김을 잼)"
        )
        await hydrated(t, '[data-slot="pagination"] a')
        await t.page
          .locator('[data-slot="pagination"] a', { hasText: "2" })
          .first()
          .click()
        await t.page.waitForURL(/page=2/)
        await until(t, () => {
          const top =
            document
              .querySelector('[data-slot="list-panel"] table')
              ?.getBoundingClientRect().top ?? -1
          return top >= 0 && top < 300
        })
        await t.open({ state: "many", size: "25" })
        t.eq(await t.page.locator(`${PANEL} tbody tr`).count(), 25, "25줄")
      },
    "UC-화면2-09 조건 · 정렬 → 새로고침 → 상세 → 상단바 「주문 목록」 — 조건이 모두 되살아남":
      async (t) => {
        await begin(t)
        await t.open({ st: "waiting", sort: "-amount" })
        await t.page.reload()
        await hydrated(t, `${PANEL} [data-slot="cell-link"]`)
        await t.page.locator(`${PANEL} [data-slot="cell-link"]`).first().click()
        await t.page.waitForURL(/\/orders\/OR-/)
        await hydrated(t, '[data-slot="breadcrumb"] a')
        // SetCrumb parentHref는 붙은 뒤 효과에서 칸 주소를 바꾼다 — 바뀐 주소를 기다린다
        const crumb = t.page.locator(
          '[data-slot="breadcrumb"] a[href^="/screens/admin/orders?"]',
          { hasText: "주문 목록" }
        )
        await crumb.waitFor()
        await crumb.click()
        await t.page.waitForURL(/st=waiting/)
        t.ok(/sort=-amount/.test(t.page.url()), "정렬도")
      },
    "UC-화면2-10 검색어 Enter — 바로 한 번 · 지우면 바로 전체 · 초점은 검색 칸":
      async (t) => {
        await begin(t)
        await t.open()
        const input = t.page.locator(`${TOOLS} input[name="q"]`)
        await hydrated(t, `${TOOLS} input[name="q"]`)
        await input.fill("OR-3001")
        await input.press("Enter")
        await t.page.waitForURL(/q=OR-3001/)
        t.ok(
          await input.evaluate((i) => i === document.activeElement),
          "초점 남음"
        )
        await input.fill("")
        await input.press("Enter")
        await t.page.waitForURL((u) => !u.search.includes("q="))
      },
    "UC-화면2-11 정렬을 두 번 빠르게 — 마지막 정렬로 끝남": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, `${PANEL} .kui-table-sort`)
      const before = await historyLength(t)
      await t.page
        .locator(`${PANEL} .kui-table-sort`, { hasText: "금액" })
        .click()
      await t.page
        .locator(`${PANEL} .kui-table-sort`, { hasText: "주문일" })
        .click()
      await until(
        t,
        () =>
          location.search.includes("sort=") &&
          !location.search.includes("amount")
      )
      await t.wait(800)
      t.ok(!t.page.url().includes("amount"), "앞 응답이 덮지 않음")
      t.eq(await historyLength(t), before, "replace")
    },
    // D5 찾은 것 25 — 풍선은 Esc를 문서에서 먼저 가로챈다. 메뉴(판도 같은 react-aria Popover)가 열린 채 마우스로 띄운 풍선이
    // 있으면 Esc를 한 번 더 눌러야 하는지 잰다: 열린 판 밖은 누르기 · 올림이 닿지 않아(react-aria 판의 바깥 막기) 풍선이 뜰 수 없고
    // Esc 한 번에 메뉴가 닫힌다. 판 안의 풍선은 창 안의 풍선과 같은 꼴(tests/parts/tooltip.mjs 「마우스로 연 풍선도 Esc로 닫힘」)
    "D5-25 메뉴가 열린 채 — 바깥 풍선 단추에 마우스가 닿지 않음 · Esc 한 번에 메뉴 닫힘 · 닫힌 뒤에는 풍선이 뜸":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const tipped = t.page.getByRole("button", { name: "메뉴 접기" })
        // 메뉴를 열기 전에 잰다 — 머리글의 단추라 메뉴가 열려도 옮기지 않는다
        const r = await tipped.boundingBox()
        await hydrated(t, '[data-slot="theme-menu"]')
        await t.$('[data-slot="theme-menu"]').focus()
        await t.page.keyboard.press("Enter")
        await t.page.locator('[role="menu"]').waitFor()
        const [x, y] = [r.x + r.width / 2, r.y + r.height / 2]
        const reach = (p) =>
          t.page.evaluate(
            ([px, py]) =>
              document.elementFromPoint(px, py)?.closest(".kui-tip-anchor") !==
              null,
            p
          )
        t.eq(await reach([x, y]), false, "열린 메뉴 밖 — 풍선 단추에 닿지 않음")
        await t.page.mouse.move(x, y)
        await t.page.keyboard.press("Escape")
        // Esc 한 번에 닫힘(풍선이 Esc를 가로채면 여기서 멈춘다). 닫힌 직후 「풍선 없음」은 재지 않는다 —
        // 멈춘 마우스 아래 요소가 바뀌면 브라우저가 올림을 다시 보내 기다림(200) 뒤 풍선이 뜨는 것이 맞는 동작(부하 10번 중 1번 잼)
        await t.page.locator('[role="menu"]').waitFor({ state: "detached" })
        // 대조 — 메뉴가 닫히면 같은 단추에 풍선이 뜬다(이 단추가 풍선을 가짐)
        await t.page.mouse.move(x + 1, y)
        await t.page.locator('[role="tooltip"]').first().waitFor()
        await t.page.keyboard.press("Escape")
        await t.page
          .locator('[role="tooltip"]')
          .first()
          .waitFor({ state: "detached" })
      },
    "UC-화면2-12 자바스크립트 없이 검색 GET · 인쇄에 표가 남고 셸이 사라짐":
      async (t, { ctx }) => {
        const off = await ctx.browser().newContext({ javaScriptEnabled: false })
        const page = await off.newPage()
        try {
          // 붙기 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 잰다
          await page.goto(`${t.base}/screens/admin/orders`)
          await page.locator('input[name="q"]').fill("OR-3002")
          await page.keyboard.press("Enter")
          await page.waitForURL(/q=OR-3002/)
          t.eq(await page.locator("tbody tr").count(), 1, "한 줄")
        } finally {
          await off.close()
        }
        await begin(t)
        await t.open()
        await t.page.emulateMedia({ media: "print" })
        t.ok(await t.$(`${PANEL} table`).isVisible(), "표")
        t.eq(
          await t.css('[data-slot="side-nav"]', "display"),
          "none",
          "옆 막대"
        )
      },
    "주소 대조(실행) — 링크가 모두 열림": (t) => addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
