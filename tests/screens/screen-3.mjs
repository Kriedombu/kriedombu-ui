// 화면3 상세(상품 · 웹) — 명세 70 화면3(시험: 머리글이 얇아질 때 붙은 사진 · 480 · 760 경계) · UC-화면3-01-13 · 05 60·70-25
import {
  addressCheck,
  atParent,
  begin,
  destinationCheck,
  hydrated,
  stateTests,
  until,
} from "./_lib.mjs"

const SPLIT = '[data-testid="detail"]'
const box = (t, sel) => t.page.locator(sel).first().boundingBox()
const cells = (t) =>
  t.page
    .locator(`${SPLIT} .kui-split-cell`)
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect()))

export default {
  slug: "screen-3",
  path: "/screens/products/p0001",
  tests: {
    ...stateTests(),
    "W2 판정 2 — 신상품 표시가 상세에도(재고 적음과 같은 자리 · 꼴 — 값 바로 아래 배지 줄)":
      async (t) => {
        await begin(t)
        for (const [id, want] of [
          ["p0002", ["신상품"]],
          ["p0004", ["재고 적음"]],
          ["p0001", []],
        ]) {
          await t.page.goto(`${t.base}/screens/products/${id}`, {
            waitUntil: "load",
          })
          const row = t.page.locator('[data-testid="detail-badges"]')
          if (!want.length) {
            t.eq(await row.count(), 0, `${id} 배지 줄 없음`)
            continue
          }
          t.eq(
            await row
              .locator('[data-slot="status-badge"]')
              .evaluateAll((a) => a.map((b) => b.textContent.trim())),
            want,
            `${id} 배지`
          )
          t.eq(
            await row.evaluate(
              (e) => e.previousElementSibling?.getAttribute("data-slot") ?? ""
            ),
            "price",
            `${id} 값 바로 아래`
          )
        }
      },
    "UC-화면3-01 부모 759 · 760 — 760부터 반반 · 오른쪽 최대 448, 759는 한 칸":
      async (t) => {
        await begin(t)
        await t.open()
        await atParent(t, SPLIT, 760)
        const [a, b] = await cells(t)
        t.near(a.top, b.top, 1, "나란히")
        t.near(a.width, b.width, 1, "반반")
        t.ok(
          (await box(t, '[data-testid="buy"]')).width <= 448.5,
          "오른쪽 최대 448"
        )
        await atParent(t, SPLIT, 759)
        const [c, d] = await cells(t)
        t.ok(d.top >= c.bottom, "한 칸")
        t.near(d.top - c.bottom, 24, 1, "사이 24")
      },
    "UC-화면3-02 아래로 내림 — 사진이 머리글 아래에 붙어 따라오고 밑에 숨지 않음":
      async (t) => {
        await begin(t)
        await t.open({ state: "long" })
        // 오른쪽 열이 사진보다 길어야 붙는다 — 카드를 모두 펼치고 화면을 낮춘다
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await hydrated(t, `${SPLIT} summary`)
        for (const i of [1, 2])
          await t.page.locator(`${SPLIT} summary`).nth(i).click()
        await t.page.evaluate(() => window.scrollTo(0, 300))
        await until(t, () =>
          document
            .querySelector('[data-slot="site-header"]')
            ?.hasAttribute("data-scrolled")
        )
        await t.wait(400)
        const head = await t.page.evaluate(
          () =>
            document
              .querySelector('[data-slot="site-header"]')
              .getBoundingClientRect().bottom
        )
        const g = await box(t, '[data-testid="gallery-box"]')
        t.near(g.y, head, 1.5, "머리글 바로 아래")
      },
    "UC-화면3-03 단추 둘 — 부모 481 글 길이로 나란히 사이 8, 479 같은 폭 두 칸으로 꽉":
      async (t) => {
        await begin(t)
        await t.open()
        const g = `${SPLIT} [data-slot="button-group"]`
        await atParent(t, SPLIT, 481)
        const [a, b] = await t.page
          .locator(`${g} .kui-button`)
          .evaluateAll((e) => e.map((x) => x.getBoundingClientRect()))
        t.near(b.x - a.right, 8, 1, "사이 8")
        t.ok(Math.abs(a.width - b.width) > 2, "글 길이")
        await atParent(t, SPLIT, 479)
        const [c, d] = await t.page
          .locator(`${g} .kui-button`)
          .evaluateAll((e) => e.map((x) => x.getBoundingClientRect()))
        t.near(c.width, d.width, 1, "같은 폭")
        const gb = await box(t, g)
        t.near(d.right, gb.x + gb.width, 1, "꽉 참")
      },
    "UC-화면3-04 아래 내용 — 단추 밑 펼치는 카드, 첫 칸만 열림 · 탭 없음":
      async (t) => {
        await begin(t)
        await t.open()
        const open = await t.page
          .locator(`${SPLIT} details`)
          .evaluateAll((d) => d.map((x) => x.open))
        t.eq(open, [true, false, false], "첫 칸만")
        t.eq(await t.page.locator('[role="tablist"]').count(), 0, "탭 없음")
        const btn = await box(t, '[data-testid="cart"]')
        t.ok((await box(t, `${SPLIT} details`)).y > btn.y, "단추 밑")
      },
    "UC-화면3-07 · 11 담기 — 처리 중 폭 그대로 · 두 번 빠르게 눌러도 한 번 · 토스트 · 자리 변화 0":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, '[data-testid="cart"]')
        const w0 = (await box(t, '[data-testid="cart"]')).width
        const y0 = (await box(t, `${SPLIT} details`)).y
        await t.$('[data-testid="cart"]').evaluate((b) => {
          b.click()
          b.click()
        })
        t.near(
          (await box(t, '[data-testid="cart"]')).width,
          w0,
          0.5,
          "폭 그대로"
        )
        await t.page
          .locator('[data-slot="toast"]', { hasText: "장바구니에 담았습니다" })
          .first()
          .waitFor()
        await t.wait(800)
        t.eq(
          await t.page
            .locator('[data-slot="toast"]', {
              hasText: "장바구니에 담았습니다",
            })
            .count(),
          1,
          "두 번 눌러도 토스트 하나"
        )
        t.near((await box(t, `${SPLIT} details`)).y, y0, 0.5, "자리 그대로")
      },
    "UC-화면3-08 거절 · 손님 · 품절 — 단추 밑 알림 · 누르면 로그인 안내 · 84 자리 글과 단추 막힘":
      async (t) => {
        await begin(t)
        await t.open({ state: "reject" })
        t.eq(
          await t.page
            .locator('[role="alert"]', { hasText: "재고가 부족합니다" })
            .count(),
          1,
          "거절"
        )
        await begin(t, { user: "guest" })
        await t.open()
        t.ok(
          (await t.$('[data-slot="price"]').textContent()).includes(
            "로그인하면"
          ),
          "손님 값"
        )
        await hydrated(t, '[data-testid="cart"]')
        await t.$('[data-testid="cart"]').click()
        await t.page
          .locator('[role="alert"]', { hasText: "로그인한 뒤" })
          .waitFor()
        t.eq(
          await t.page
            .locator('[role="alert"] a', { hasText: "로그인" })
            .count(),
          1,
          "로그인 링크"
        )
        await begin(t, { user: "member" })
        await t.page.goto(`${t.base}/screens/products/p0005`)
        t.ok(
          (await t.$('[data-slot="price"]').textContent()).includes("품절"),
          "품절 글"
        )
        t.ok(await t.$('[data-testid="cart"]').isDisabled(), "담기 막힘")
      },
    "UC-화면3-09 없는 상품 — 4A(셸 안)": async (t) => {
      await begin(t)
      await t.page.goto(`${t.base}/screens/products/p9999`)
      t.eq(await t.page.locator("h1").textContent(), "없는 상품입니다", "4A")
      // 68 page inShell — 셸 안 최소 420(70 4A)
      const err = '[data-slot="error-state"][data-variant="page"]'
      t.eq(await t.css(err, "min-height"), "420px", "셸 안 최소 420")
      t.ok((await box(t, err)).height >= 420, "높이 420 이상")
    },
    "UC-화면3-10 많음 · 긴 문자열 — 사진 열둘 · 긴 이름은 줄바꿈(자르지 않음) · 320 넘침 0":
      async (t) => {
        await begin(t)
        await t.open({ state: "many" })
        t.ok(
          (await t.$('[data-slot="gallery"]').textContent()).includes("12"),
          "열둘"
        )
        await t.page.setViewportSize({ width: 320, height: 800 })
        await t.open({ state: "long" })
        t.eq(await t.overflow(), 0, "넘침")
        const h1 = t.page.locator("h1")
        t.ok(
          (await h1.evaluate(
            (e) =>
              e.getBoundingClientRect().height /
              parseFloat(getComputedStyle(e).lineHeight)
          )) > 1.5,
          "줄바꿈"
        )
        t.eq(
          await h1.evaluate((e) => getComputedStyle(e).textOverflow),
          "clip",
          "자르지 않음"
        )
      },
    "UC-화면3-12 · 05 60·70-25 펼친 카드 둘 → 새로고침 — 첫 칸만 열림": async (
      t
    ) => {
      await begin(t)
      await t.open()
      await hydrated(t, `${SPLIT} summary`)
      await t.page.locator(`${SPLIT} summary`).nth(1).click()
      await t.page.locator(`${SPLIT} summary`).nth(2).click()
      await t.page.reload()
      const open = await t.page
        .locator(`${SPLIT} details`)
        .evaluateAll((d) => d.map((x) => x.open))
      t.eq(open, [true, false, false], "첫 칸만")
    },
    "UC-화면3-13 Tab — 사진 넘김 → 수량 → 단추 둘 → 펼치는 카드": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, '[data-testid="cart"]')
      const order = await t.page.evaluate(() => {
        const all = [
          ...document.querySelectorAll(
            '[data-testid="detail"] :is(button, a[href], input, summary, [tabindex="0"])'
          ),
        ].filter((e) => e.getClientRects().length && !e.disabled)
        const zone = (e) =>
          e.closest('[data-testid="gallery-box"]')
            ? 0
            : e.closest('[data-slot="quantity-field"]')
              ? 1
              : e.closest('[data-slot="button-group"]')
                ? 2
                : e.closest("details")
                  ? 3
                  : -1
        return all.map(zone).filter((z) => z >= 0)
      })
      t.eq(
        [...order].sort((a, b) => a - b),
        order,
        `차례 ${order.join("")}`
      )
    },
    "주소 대조(실행) — 링크가 모두 열림": (t) => addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
