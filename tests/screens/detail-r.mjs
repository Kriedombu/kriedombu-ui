// 상세r 어드민 상세 — 명세 70 상세r · UC-상세r-01-14 · C-030(바꿈 → 새로 받기)
import {
  addressCheck,
  atParent,
  begin,
  destinationCheck,
  dropAfterServer,
  effects,
  fault,
  hydrated,
  posts,
  stateTests,
  until,
} from "./_lib.mjs"

const SPLIT = 'main [data-slot="split"]'
const APPROVE = '[data-testid="approve"]'
const box = (t, sel) => t.page.locator(sel).first().boundingBox()
const cells = (t) =>
  t.page
    .locator(`${SPLIT} > .kui-split > .kui-split-cell`)
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect()))

export default {
  slug: "detail-r",
  path: "/screens/admin/orders/OR-3006",
  tests: {
    ...stateTests(),
    "UC-상세r-01 부모 799 · 800 — 800부터 본문 1fr + 320(요약 + 활동) · 사이 --sec · 799는 옆칸이 본문 아래":
      async (t) => {
        await begin(t)
        await t.open()
        await atParent(t, SPLIT, 800)
        const [a, b] = await cells(t)
        t.near(b.width, 320, 1, "옆칸 320")
        t.near(b.x - a.right, 24, 1, "사이 24(촘촘 --sec)")
        t.near(a.top, b.top, 1, "위 맞춤")
        await atParent(t, SPLIT, 799)
        const [c, d] = await cells(t)
        t.ok(d.top >= c.bottom, "본문 아래")
      },
    "UC-상세r-02 한 열 + 탭 배치": async (t) => {
      await begin(t)
      await t.open({ layout: "tabs" })
      t.eq(await t.page.getByRole("tab").count(), 2, "탭 둘")
      await hydrated(t, '[role="tab"]')
      await t.page.getByRole("tab", { name: "활동" }).click()
      await t.page.locator('[data-slot="activity-panel"]').waitFor()
    },
    "UC-상세r-03 부모 479 — 머리 단추가 같은 폭으로 꽉 참": async (t) => {
      await begin(t)
      await t.open()
      await atParent(t, '[data-slot="page-head"]', 479)
      const [a, b] = await t.page
        .locator(
          '[data-slot="page-head"] [data-slot="button-group"] .kui-button'
        )
        .evaluateAll((e) => e.map((x) => x.getBoundingClientRect()))
      t.near(a.width, b.width, 1, "같은 폭")
    },
    "UC-상세r-04 빈 — 파일 없음 · 값은 「—」 · 활동 0의 글": async (t) => {
      await begin(t)
      await t.open({ state: "empty" })
      t.ok(
        (await t.$('[data-testid="file"]').textContent()).includes("파일 없음"),
        "파일 없음"
      )
      t.ok(
        (await t.$('[data-slot="activity-panel"]').textContent()).includes(
          "활동이 없습니다"
        ),
        "활동 0"
      )
      t.ok(
        (await t.page.locator('[data-slot="empty-value"]').count()) >= 1,
        "—"
      )
    },
    "UC-상세r-05 로딩 — 뼈대(머리 · 구역 둘 · 옆칸 하나)": async (t) => {
      await begin(t)
      await t.open({ state: "loading" })
      t.eq(
        await t.page
          .locator('[data-testid="loading"] [data-slot="skeleton"]')
          .count(),
        4,
        "넷"
      )
    },
    "UC-상세r-06 · 12 · C-030 승인 — 두 번 눌러도 한 번 · 토스트 · 새로 받은 상태":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, APPROVE)
        const sent = posts(t.page, "/api/admin/orders/")
        await t.$(APPROVE).evaluate((b) => {
          b.click()
          b.click()
        })
        await t.page
          .locator('[data-slot="toast"]', { hasText: "주문을 승인했습니다" })
          .first()
          .waitFor()
        t.eq(sent.length, 1, "한 번")
        await until(t, () =>
          document
            .querySelector('[data-slot="page-head"]')
            .textContent.includes("출고 준비")
        )
        t.eq((await effects(t)).approve, 1, "효과 하나")
      },
    "끊긴 뒤 다시 — 같은 키 · 승인 하나": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, APPROVE)
      const sent = posts(t.page, "/api/admin/orders/")
      await dropAfterServer(t, "**/approve")
      await t.$(APPROVE).click()
      await t.page
        .locator('[role="alert"]', { hasText: "연결이 끊겼습니다" })
        .waitFor()
      await t.$(APPROVE).click()
      await t.page
        .locator('[data-slot="toast"]', { hasText: "주문을 승인했습니다" })
        .first()
        .waitFor()
      t.eq(sent[0].key, sent[1].key, "같은 키")
      t.eq((await effects(t)).approve, 1, "하나")
    },
    "UC-상세r-07 거절 · 먼저 바뀜(409) — 알림 role=alert 한 번 · 화면이 남음":
      async (t) => {
        await begin(t)
        await t.open({ state: "reject" })
        t.eq(
          await t.page
            .locator('[role="alert"]', { hasText: "이미 처리된 주문" })
            .count(),
          1,
          "거절"
        )
        await begin(t)
        await t.open()
        await hydrated(t, APPROVE)
        await fault(t, "conflict", "/api/admin/orders/OR-3006/approve")
        await t.$(APPROVE).click()
        await t.page
          .locator('[role="alert"]', {
            hasText: "다른 사람이 먼저 변경했습니다",
          })
          .waitFor()
        t.ok(await t.$('[data-testid="info"]').isVisible(), "화면 남음")
      },
    "UC-상세r-08 오류 — 65 알림 + 뒤로": async (t) => {
      await begin(t)
      await t.open({ state: "error" })
      t.eq(
        await t.page
          .locator('[role="alert"]', { hasText: "주문을 불러오지 못했습니다" })
          .count(),
        1,
        "65 알림"
      )
      t.eq(await t.page.locator('[data-slot="back-button"]').count(), 1, "뒤로")
    },
    "UC-상세r-09 권한 없음 — 파일은 글만(단추 없음) · 화면 전체면 4A": async (
      t
    ) => {
      await begin(t, { user: "viewer" })
      await t.open()
      t.eq(
        await t.page
          .locator('[data-testid="file"] a, [data-testid="file"] button')
          .count(),
        0,
        "단추 없음"
      )
      t.ok(
        (await t.$('[data-testid="file"]').textContent()).includes(
          "볼 권한이 없습니다"
        ),
        "글"
      )
      t.eq(await t.page.locator(APPROVE).count(), 0, "승인 없음")
      await begin(t, { user: "admin" })
      await t.open({ state: "forbidden" })
      t.ok(
        (await t.page.locator("h1").textContent()).startsWith("오류 403"),
        "4A"
      )
    },
    "UC-상세r-10 많음 · 긴 문자열 — 넘침 0 · h1 줄바꿈 · 활동의 「누가」에만 아바타":
      async (t) => {
        await begin(t)
        await t.open({ state: "many" })
        const n = await t.page
          .locator('[data-slot="activity-panel"] li')
          .count()
        t.ok(n >= 200, `활동 ${n}`)
        t.eq(
          await t.page.locator('main [data-slot="avatar"]').count(),
          await t.page
            .locator('[data-slot="activity-panel"] [data-slot="avatar"]')
            .count(),
          "아바타는 활동에만"
        )
        await t.page.setViewportSize({ width: 320, height: 800 })
        await t.open({ state: "long" })
        t.eq(await t.overflow(), 0, "넘침")
      },
    "UC-상세r-11 목록(조건 셋) → 상세 → 새로고침 → 뒤로 단추 — 조건 셋이 되살아남":
      async (t) => {
        await begin(t)
        await t.page.goto(
          `${t.base}/screens/admin/orders?q=OR&st=waiting&sort=-amount`
        )
        await hydrated(t, '[data-slot="cell-link"]')
        await t.page.locator('[data-slot="cell-link"]').first().click()
        await t.page.waitForURL(/\/orders\/OR-\d+\?from=/)
        await t.page.reload()
        await hydrated(t, '[data-slot="page-head"] a')
        await t.page
          .locator('[data-slot="page-head"] a', { hasText: "주문 목록" })
          .click()
        await t.page.waitForURL(/\/orders\?/)
        const u = new URL(t.page.url())
        t.eq(
          [
            u.searchParams.get("q"),
            u.searchParams.get("st"),
            u.searchParams.get("sort"),
          ],
          ["OR", "waiting", "-amount"],
          "조건 셋"
        )
      },
    "UC-상세r-12 고치는 중 앞뒤 이동 — 떠날 때 안내": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, '[data-testid="sec-memo"] [data-slot="section-edit"]')
      await t.page
        .locator('[data-testid="sec-memo"] [data-slot="section-edit"]')
        .click()
      await t.page.locator('[data-testid="sec-memo"] textarea').fill("새 메모")
      await t.page
        .locator('[data-slot="side-nav"] a', { hasText: "대시보드" })
        .click()
      await t.page.locator('[data-leave="screen"]').first().waitFor()
    },
    "UC-상세r-13 Tab — 뒤로 → 머리 단추 → 본문 판 → 옆칸": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, APPROVE)
      const order = await t.page.evaluate(() => {
        const z = (e) =>
          e.closest('[data-slot="back-button"]')
            ? 0
            : e.closest('[data-slot="page-head"]')
              ? 1
              : e.closest('[data-slot="aside-panel"], aside')
                ? 3
                : e.closest("main")
                  ? 2
                  : -1
        return [
          ...document.querySelectorAll(
            "main :is(a[href], button:not([disabled]), input, textarea)"
          ),
        ]
          .filter((e) => e.getClientRects().length && e.tabIndex >= 0)
          .map(z)
          .filter((x) => x >= 0)
      })
      t.eq(
        [...order].sort((a, b) => a - b),
        order,
        `차례 ${order.join("")}`
      )
    },
    "UC-상세r-14 인쇄 — 뒤로와 단추가 사라지고 정보 · 활동이 남음": async (
      t
    ) => {
      await begin(t)
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.ok(!(await t.$(APPROVE).isVisible()), "단추")
      t.ok(!(await t.$('[data-slot="back-button"]').isVisible()), "뒤로")
      t.ok(await t.$('[data-testid="info"]').isVisible(), "정보")
      t.ok(await t.$('[data-slot="activity-panel"]').isVisible(), "활동")
    },
    "주소 대조(실행) — 링크가 모두 열리고 /api가 목의 주소": (t) =>
      addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
