// 3A 목록 옆 상세 패널 — 명세 70 3A(시험: 줄 60개 · 긴 제목 · 바뀐 값이 있는 채 줄 바꿈 · 강제 색 모드에서 지금 줄이 보임) · UC-3A-01-14 · 05 60·70-29
import {
  addressCheck,
  atParent,
  begin,
  destinationCheck,
  effects,
  fault,
  hydrated,
  posts,
  stateTests,
  until,
} from "./_lib.mjs"

const PANEL = '[data-testid="panel"]'
const ROW = (id) => `[data-row-link="${id}"]`
const box = (t, sel) => t.page.locator(sel).first().boundingBox()

export default {
  slug: "frame-3a",
  path: "/screens/admin/applications",
  tests: {
    ...stateTests(),
    "UC-3A-01 · 05 60·70-29 줄 이름을 누름 — 패널 400이 그 항목 · 지금 줄 aria-current + sel + 왼쪽 2px · 주소에 남음(replace)":
      async (t) => {
        await begin(t)
        await t.open()
        t.ok(
          (await t.$(PANEL).textContent()).includes(
            "목록에서 신청서를 선택해 주십시오"
          ),
          "첫 모습 67"
        )
        await hydrated(t, ROW("ap-002"))
        const before = await t.page.evaluate(() => history.length)
        await t.$(ROW("ap-002")).click()
        await t.page.waitForURL(/id=ap-002/)
        t.near((await box(t, PANEL)).width, 400, 1, "패널 400")
        const tr = t.page.locator('tr[aria-current="true"]')
        t.eq(await tr.count(), 1, "지금 줄")
        const s = await tr.evaluate(
          (r) => getComputedStyle(r.firstElementChild).boxShadow
        )
        t.ok(/inset/.test(s) && /2px 0px/.test(s), `왼쪽 2px ${s}`)
        t.eq(await t.page.evaluate(() => history.length), before, "replace")
      },
    "지금 줄 aria-current가 서버 첫 그림부터(자바스크립트 끔) · 줄 이름은 39 CellLink":
      async (t, { ctx }) => {
        await begin(t)
        const off = await ctx.browser().newContext({
          javaScriptEnabled: false,
          locale: "ko-KR",
        })
        // 목의 사용자 쿠키를 그대로
        await off.addCookies(await t.page.context().cookies())
        const page = await off.newPage()
        try {
          await page.goto(`${t.base}/screens/admin/applications?id=ap-002`)
          t.eq(
            await page
              .locator('tr[aria-current="true"]')
              .evaluateAll((a) => a.map((x) => x.getAttribute("data-row-id"))),
            ["ap-002"],
            "지금 줄"
          )
          t.eq(
            await page
              .locator('[data-row-link="ap-002"]')
              .first()
              .getAttribute("data-slot"),
            "cell-link",
            "39 CellLink"
          )
        } finally {
          await off.close()
        }
      },
    "UC-3A-02 줄을 바꿈 — 초점은 목록에 남고 패널 제목을 role=status로 한 번":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, ROW("ap-003"))
        // 글쇠로 줄을 바꾼다(웹킷은 링크를 눌러도 초점을 주지 않는다)
        await t.page.locator('tr[data-row-id="ap-001"]').focus()
        await t.page.keyboard.press("ArrowDown")
        await t.page.keyboard.press("ArrowDown")
        await t.page.keyboard.press("Enter")
        await t.page.waitForURL(/id=ap-003/)
        await until(t, () =>
          [...document.querySelectorAll('[role="status"]')].some((e) =>
            e.textContent.includes("선택함")
          )
        )
        t.ok(
          await t.page.evaluate(() =>
            Boolean(document.activeElement?.closest('[data-slot="data-table"]'))
          ),
          "초점은 목록"
        )
      },
    "UC-3A-03 표와 패널을 따로 스크롤 — 패널 아래 [취소][저장]은 움직이지 않음(줄 60)":
      async (t) => {
        await begin(t)
        await t.open({ state: "many", id: "ap-001" })
        const list = '[role="region"][aria-label="신청서 목록"]'
        const save = await box(t, '[data-testid="app-save"]')
        await t.page.locator(list).evaluate((e) => (e.scrollTop = 1000))
        t.ok(
          await t.page.locator(list).evaluate((e) => e.scrollTop > 0),
          "표 스크롤"
        )
        t.eq(await t.page.evaluate(() => scrollY), 0, "문서 그대로")
        t.eq(await box(t, '[data-testid="app-save"]'), save, "단추 그대로")
        t.ok((await t.page.locator("tbody tr").count()) >= 60, "줄 60")
      },
    "UC-3A-04 값을 바꾸고 다른 줄 — 떠날 때 안내 · 머무르면 값과 지금 줄 그대로":
      async (t) => {
        await begin(t)
        await t.open({ id: "ap-001" })
        await hydrated(t, '[data-testid="app-save"]')
        await t.page.locator(`${PANEL} input[name="people"]`).fill("77")
        await t.$(ROW("ap-004")).click()
        const ask = t.page.locator('[data-leave="screen"]').first()
        await ask.waitFor()
        await t.page
          .getByRole("button", { name: /계속|머무/ })
          .first()
          .click()
        await ask.waitFor({ state: "hidden" })
        t.eq(
          await t.page.locator(`${PANEL} input[name="people"]`).inputValue(),
          "77",
          "값 그대로"
        )
        t.ok(t.page.url().includes("id=ap-001"), "지금 줄 그대로")
      },
    "UC-3A-05 부모 799에서 줄을 누름 — 상세가 화면 전체(서랍 아님) · 뒤로 가면 그 줄에 초점":
      async (t) => {
        await begin(t)
        await t.open()
        await atParent(t, "main .\\@container", 799)
        await hydrated(t, ROW("ap-005"))
        await t.$(ROW("ap-005")).click()
        await t.page.waitForURL(/id=ap-005/)
        t.eq(await t.page.getByRole("dialog").count(), 0, "서랍 아님")
        t.ok(
          !(await t.page
            .locator('[role="region"][aria-label="신청서 목록"]')
            .isVisible()),
          "목록 감춤"
        )
        await t.page.goBack()
        await t.page.waitForURL((u) => !u.search.includes("id="))
        await until(
          t,
          () =>
            document.activeElement?.getAttribute("data-row-link") === "ap-005"
        )
      },
    "UC-3A-06 · 05 60·70-29 빈 목록 — 패널 없음": async (t) => {
      await begin(t)
      await t.open({ state: "empty" })
      t.eq(await t.page.locator(PANEL).count(), 0, "패널 없음")
    },
    "UC-3A-07 · 12 저장 — 두 번 눌러도 한 번 · 토스트 · 새 값 · 머무름": async (
      t
    ) => {
      await begin(t)
      await t.open({ id: "ap-001" })
      await hydrated(t, '[data-testid="app-save"]')
      const sent = posts(t.page, "/api/admin/applications/")
      await t.page.locator(`${PANEL} input[name="people"]`).fill("45")
      await t.$('[data-testid="app-save"]').evaluate((b) => {
        b.click()
        b.click()
      })
      await t.page
        .locator('[data-slot="toast"]', { hasText: "신청서를 저장했습니다" })
        .first()
        .waitFor()
      t.eq(sent.length, 1, "한 번")
      t.eq((await effects(t)).application, 1, "효과 하나")
      t.ok(t.page.url().includes("id=ap-001"), "머무름")
      await until(
        t,
        () =>
          document.querySelector('[data-testid="panel"] input[name="people"]')
            ?.value === "45"
      )
    },
    "UC-3A-08 · 12 거절 · 먼저 바뀜 — 패널 안(폼 위) role=alert 한 번 · 값 그대로":
      async (t) => {
        await begin(t)
        await t.open({ state: "reject" })
        const a = t.page.locator(`${PANEL} [role="alert"]`)
        await a.waitFor()
        t.ok((await a.textContent()).includes("마감된 신청서"), "거절")
        await begin(t)
        await t.open({ id: "ap-002" })
        await hydrated(t, '[data-testid="app-save"]')
        await fault(t, "conflict", "/api/admin/applications/ap-002")
        await t.page.locator(`${PANEL} input[name="people"]`).fill("31")
        await t.$('[data-testid="app-save"]').click()
        await t.page
          .locator(`${PANEL} [role="alert"]`, {
            hasText: "다른 사람이 먼저 변경했습니다",
          })
          .waitFor()
        t.eq(
          await t.page.locator(`${PANEL} input[name="people"]`).inputValue(),
          "31",
          "값 그대로"
        )
      },
    "UC-3A-11 고른 줄 → 새로고침 · 공유 주소 — 같은 줄의 패널이 열린 채":
      async (t) => {
        await begin(t)
        await t.open({ id: "ap-006" })
        await t.page.reload()
        t.ok(
          (await t.$(PANEL).textContent()).includes(
            (await t.$(ROW("ap-006")).textContent()).trim()
          ),
          "같은 줄"
        )
      },
    "UC-3A-13 Tab · Enter — 줄 이름 링크 → Enter로 패널 바뀜 · 패널 칸은 표 다음":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, ROW("ap-007"))
        // 39 격자 — Tab은 줄에 서고 ↓로 옮긴 뒤 Enter가 그 줄의 링크(05 39)
        await t.page.locator('tr[data-row-id="ap-001"]').focus()
        for (let i = 0; i < 6; i++) await t.page.keyboard.press("ArrowDown")
        await t.page.keyboard.press("Enter")
        await t.page.waitForURL(/id=ap-007/)
        const pos = await t.page.evaluate(() => {
          const all = [
            ...document.querySelectorAll(
              "main :is(a[href], button, input, textarea, [tabindex='0'])"
            ),
          ].filter((e) => e.getClientRects().length)
          const firstPanel = all.findIndex((e) =>
            e.closest('[data-testid="panel"]')
          )
          const lastRow = all
            .map((e) => Boolean(e.getAttribute("data-row-link")))
            .lastIndexOf(true)
          return [lastRow, firstPanel]
        })
        t.ok(pos[0] < pos[1], `표 다음 ${pos}`)
      },
    "UC-3A-14 강제 색 — 지금 줄이 보임(띠)": async (t, { ctx }) => {
      const fc = await ctx.browser().newContext({ forcedColors: "active" })
      const page = await fc.newPage()
      try {
        await page.goto(`${t.base}/screens/admin/applications?id=ap-002`)
        await page.waitForFunction(
          () =>
            getComputedStyle(
              document.querySelector("tr[data-current] > .kui-table-td")
            ).borderLeftWidth === "2px",
          null,
          { timeout: 8000 }
        )
      } finally {
        await fc.close()
      }
    },
    "주소 대조(실행) — 링크가 모두 열리고 /api가 목의 주소": (t) =>
      addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
