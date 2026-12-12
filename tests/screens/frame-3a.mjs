// 3A 목록 옆 상세 패널 — 명세 70 3A(테스트: 행 60개 · 긴 제목 · 바뀐 값이 있는 채 행 바꿈 · 강제 색상 모드에서 지금 행이 보임) · UC-3A-01-14 · 05 60·70-29
import {
  addressCheck,
  atParent,
  begin,
  destinationCheck,
  hydrated,
  stateTests,
  until,
} from "./_lib.mjs"
import { WAIT_MS } from "../lib.mjs"

const PANEL = '[data-testid="panel"]'
const ROW = (id) => `[data-row-link="${id}"]`
const box = (t, sel) => t.page.locator(sel).first().boundingBox()

export default {
  slug: "frame-3a",
  path: "/screens/admin/applications",
  tests: {
    ...stateTests(),
    "UC-3A-01 · 05 60·70-29 행 이름을 클릭 — 패널 400이 그 항목 · 지금 행 aria-current + sel + 왼쪽 2px · 주소에 남음(replace)":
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
        t.eq(await tr.count(), 1, "지금 행")
        const s = await tr.evaluate(
          (r) => getComputedStyle(r.firstElementChild).boxShadow
        )
        t.ok(/inset/.test(s) && /2px 0px/.test(s), `왼쪽 2px ${s}`)
        t.eq(await t.page.evaluate(() => history.length), before, "replace")
      },
    "지금 행 aria-current가 서버 첫 렌더부터(자바스크립트 끔) · 행 이름은 39 CellLink":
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
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await page.goto(`${t.base}/screens/admin/applications?id=ap-002`)
          t.eq(
            await page
              .locator('tr[aria-current="true"]')
              .evaluateAll((a) => a.map((x) => x.getAttribute("data-row-id"))),
            ["ap-002"],
            "지금 행"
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
    "UC-3A-02 행을 바꿈 — 포커스는 목록에 남고 패널 제목을 role=status로 한 번":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, ROW("ap-003"))
        // 키로 행을 바꾼다(웹킷은 링크를 눌러도 포커스를 주지 않는다)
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
          "포커스는 목록"
        )
      },
    "UC-3A-03 표와 패널을 따로 스크롤 — 패널 아래 [취소][저장]은 움직이지 않음(행 60)":
      async (t) => {
        await begin(t)
        await t.open({ state: "many", id: "ap-001" })
        const list = '[role="region"][aria-label="신청서 목록"]'
        const save = await box(t, '[data-testid="app-save"]')
        await t.page.locator(list).evaluate((e) => (e.scrollTop = 1000))
        t.ok((await t.settledScroll(t.page.locator(list))).top > 0, "표 스크롤")
        t.eq(await t.page.evaluate(() => scrollY), 0, "문서 그대로")
        t.eq(await box(t, '[data-testid="app-save"]'), save, "버튼 그대로")
        t.ok((await t.page.locator("tbody tr").count()) >= 60, "행 60")
      },
    "UC-3A-04 값을 바꾸고 다른 행 — 이탈 확인 · 머무르면 값과 지금 행 그대로":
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
        t.ok(t.page.url().includes("id=ap-001"), "지금 행 그대로")
      },
    "UC-3A-05 부모 799에서 행을 클릭 — 상세가 화면 전체(드로어 아님) · 뒤로 가면 그 행에 포커스":
      async (t) => {
        await begin(t)
        await t.open()
        await atParent(t, '[data-slot="list-detail-page"]', 799)
        await hydrated(t, ROW("ap-005"))
        await t.$(ROW("ap-005")).click()
        await t.page.waitForURL(/id=ap-005/)
        t.eq(await t.page.getByRole("dialog").count(), 0, "드로어 아님")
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
    "UC-3A-07 저장 — 두 번 눌러도 토스트 하나 · 머무름": async (t) => {
      await begin(t)
      await t.open({ id: "ap-001" })
      await hydrated(t, '[data-testid="app-save"]')
      await t.page.locator(`${PANEL} input[name="people"]`).fill("45")
      // 토스트 수명(막대 3초 — Web Animation)을 쥔다. 「두 번 눌러도 하나」를 0.8초 뒤에 세는 동안 부하에서 토스트가 먼저 닫혀 0이 됐다
      await t.holdToasts()
      await t.$('[data-testid="app-save"]').evaluate((b) => {
        b.click()
        b.click()
      })
      await t.page
        .locator('[data-slot="toast"]', { hasText: "신청서를 저장했습니다" })
        .first()
        .waitFor()
      await t.wait(800)
      t.eq(
        await t.page
          .locator('[data-slot="toast"]', { hasText: "신청서를 저장했습니다" })
          .count(),
        1,
        "토스트 하나"
      )
      t.ok(t.page.url().includes("id=ap-001"), "머무름")
    },
    "UC-3A-08 거절 — 패널 안(폼 위) role=alert 한 번": async (t) => {
      await begin(t)
      await t.open({ state: "reject" })
      const a = t.page.locator(`${PANEL} [role="alert"]`)
      await a.waitFor()
      t.ok((await a.textContent()).includes("마감된 신청서"), "거절")
      t.eq(await a.count(), 1, "한 번")
      t.ok(
        (await a.boundingBox()).y <
          (await box(t, `${PANEL} input[name="people"]`)).y,
        "폼 위"
      )
    },
    "UC-3A-11 고른 행 → 새로고침 · 공유 주소 — 같은 행의 패널이 열린 채":
      async (t) => {
        await begin(t)
        await t.open({ id: "ap-006" })
        await t.page.reload()
        t.ok(
          (await t.$(PANEL).textContent()).includes(
            (await t.$(ROW("ap-006")).textContent()).trim()
          ),
          "같은 행"
        )
      },
    "UC-3A-13 Tab · Enter — 행 이름 링크 → Enter로 패널 바뀜 · 패널 영역은 표 다음":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, ROW("ap-007"))
        // 39 그리드 — Tab은 행에 서고 ↓로 옮긴 뒤 Enter가 그 행의 링크(05 39)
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
    "UC-3A-14 강제 색상 — 지금 행이 보임(밴드)": async (t, { ctx }) => {
      const fc = await ctx.browser().newContext({ forcedColors: "active" })
      const page = await fc.newPage()
      try {
        // 하이드레이션 전 읽기: 서버가 그린 data-current의 CSS를 조건으로 기다린다(고를 때마다 다시 찾음)
        await page.goto(`${t.base}/screens/admin/applications?id=ap-002`)
        await page.waitForFunction(
          () =>
            getComputedStyle(
              document.querySelector("tr[data-current] > .kui-table-td")
            ).borderLeftWidth === "2px",
          null,
          { timeout: WAIT_MS }
        )
      } finally {
        await fc.close()
      }
    },
    "주소 대조(실행) — 링크가 모두 열림": (t) => addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
