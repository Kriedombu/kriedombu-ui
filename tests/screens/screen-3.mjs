// 화면3 상세(상품 · 웹) — 명세 70 화면3(테스트: 헤더가 얇아질 때 붙은 사진 · 480 · 760 경계) · UC-화면3-01-13 · 05 60·70-25
import {
  addressCheck,
  atParent,
  begin,
  destinationCheck,
  hydrated,
  stateTests,
  until,
} from "./_lib.mjs"
import { foldMotion, foldSettled } from "../lib.mjs"

const SPLIT = '[data-testid="detail"]'
const FOLD = `${SPLIT} [data-slot="disclosure-group"]`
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
    "W2 판정 2 — 신상품 표시가 상세에도(재고 적음과 같은 위치 · 형태 — 값 바로 아래 배지 행)":
      async (t) => {
        await begin(t)
        for (const [id, want] of [
          ["p0002", ["신상품"]],
          ["p0004", ["재고 적음"]],
          ["p0001", []],
        ]) {
          // 하이드레이션 전 읽기: 서버가 그린 글 · 값만 읽는다(클릭 · 표시 없음)
          await t.page.goto(`${t.base}/screens/products/${id}`, {
            waitUntil: "load",
          })
          const row = t.page.locator('[data-testid="detail-badges"]')
          if (!want.length) {
            t.eq(await row.count(), 0, `${id} 배지 행 없음`)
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
    "UC-화면3-01 부모 759 · 760 — 760부터 반반 · 오른쪽 최대 448, 759는 한 열":
      async (t) => {
        await begin(t)
        await t.open()
        await atParent(t, SPLIT, 760)
        const [a, b] = await cells(t)
        t.near(a.top, b.top, 1, "나란히")
        t.near(a.width, b.width, 1, "반반")
        t.ok(
          (await box(t, `${SPLIT} [data-slot="page-aside"]`)).width <= 448.5,
          "오른쪽 최대 448"
        )
        await atParent(t, SPLIT, 759)
        const [c, d] = await cells(t)
        t.ok(d.top >= c.bottom, "한 열")
        t.near(d.top - c.bottom, 24, 1, "사이 24")
      },
    "UC-화면3-02 아래로 내림 — 사진이 헤더 + --sec 아래에 붙어 따라오고 밑에 숨지 않음(템플릿 mainSticky — 결정 162 G17-2)":
      async (t) => {
        await begin(t)
        await t.open({ state: "long" })
        // 오른쪽 열이 사진보다 길어야 붙는다 — 카드를 모두 펼치고 화면을 낮춘다
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await hydrated(t, `${SPLIT} summary`)
        for (const i of [1, 2]) {
          await t.page.locator(`${SPLIT} summary`).nth(i).click()
          // 펼침 모션(150ms — W2 판정 2-2)이 끝나 오른쪽 열이 다 길어진 뒤
          await foldSettled(
            t.page,
            `${FOLD} .kui-faq-item:nth-child(${i + 1}) details`
          )
        }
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
        const sec = await t.page
          .locator(`${SPLIT} [data-slot="page-main"]`)
          .evaluate((e) =>
            parseFloat(getComputedStyle(e).getPropertyValue("--kui-sec"))
          )
        const g = await box(t, '[data-testid="gallery-box"]')
        t.near(g.y, head + sec, 1.5, `헤더 + --sec(${sec}) 아래`)
      },
    "UC-화면3-03 버튼 둘 — 부모 481 글 길이로 나란히 사이 8, 479 같은 너비 두 칸으로 꽉":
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
        t.near(c.width, d.width, 1, "같은 너비")
        const gb = await box(t, g)
        t.near(d.right, gb.x + gb.width, 1, "꽉 참")
      },
    "UC-화면3-04 아래 내용 — 버튼 밑 펼치는 카드, 첫 항목만 열림 · 탭 없음":
      async (t) => {
        await begin(t)
        await t.open()
        const open = await t.page
          .locator(`${SPLIT} details`)
          .evaluateAll((d) => d.map((x) => x.open))
        t.eq(open, [true, false, false], "첫 항목만")
        t.eq(await t.page.locator('[role="tablist"]').count(), 0, "탭 없음")
        const btn = await box(t, '[data-testid="cart"]')
        t.ok((await box(t, `${SPLIT} details`)).y > btn.y, "버튼 밑")
      },
    "W2 판정 2-2 펼침 그룹 — 줄만(테두리 · 바탕 없음 · 그룹 사이 선 · 헤더 600) · 상품 정보는 상세r 형태(44 lined)":
      async (t) => {
        await begin(t)
        await t.open()
        const sep = await t.token(FOLD, "separator")
        t.eq(
          await t.$(FOLD).getAttribute("data-variant"),
          "divided",
          "51 divided"
        )
        t.eq(
          await t
            .$(FOLD)
            .evaluate((g) =>
              [...g.querySelectorAll("details")].map((d) => [
                getComputedStyle(d).borderTopWidth,
                getComputedStyle(d).borderBottomWidth,
                getComputedStyle(d).borderLeftWidth,
                getComputedStyle(d).backgroundColor,
              ])
            ),
          [
            ["0px", "0px", "0px", "rgba(0, 0, 0, 0)"],
            ["1px", "0px", "0px", "rgba(0, 0, 0, 0)"],
            ["1px", "0px", "0px", "rgba(0, 0, 0, 0)"],
          ],
          "테두리 없음 · 사이만 선"
        )
        t.eq(
          await t
            .$(FOLD)
            .locator(".kui-faq-item:nth-child(2) details")
            .evaluate((d) => getComputedStyle(d).borderTopColor),
          sep,
          "선 separator"
        )
        t.eq(
          await t
            .$(FOLD)
            .locator(".kui-faq-title")
            .evaluateAll((a) => a.map((e) => getComputedStyle(e).fontWeight)),
          ["600", "600", "600"],
          "헤더 600"
        )
        t.eq(
          await t
            .$(FOLD)
            .locator(".kui-detail")
            .evaluate((e) => {
              const n = e.querySelector(".kui-detail-name")
              return [
                getComputedStyle(e).borderTopWidth,
                getComputedStyle(n).backgroundColor,
                getComputedStyle(n).paddingLeft,
                getComputedStyle(n).borderBottomColor,
              ]
            }),
          ["0px", "rgba(0, 0, 0, 0)", "0px", sep],
          "lined — 테두리 · 이름 셀 바탕 없음 · 행 사이 separator"
        )
      },
    "W2 판정 2-2 펼침 모션 — 높이 · 투명도 · 꺾쇠 150ms(75ms 지점이 처음과 끝 사이) · 접을 때도":
      async (t) => {
        await begin(t)
        await t.open()
        const sel = `${FOLD} .kui-faq-item:nth-child(2) details`
        await hydrated(t, `${sel} > summary`)
        const o = await foldMotion(t.page, sel)
        t.eq(
          o.props,
          ["height", "opacity", "transform"],
          "높이 · 투명도 · 꺾쇠가 함께"
        )
        t.ok(
          o.mid.h > 0 && o.mid.h < o.body,
          `75ms 높이 ${o.mid.h} — 0과 ${o.body} 사이`
        )
        t.ok(o.mid.op > 0 && o.mid.op < 1, `75ms 투명도 ${o.mid.op}`)
        t.ok(o.mid.deg > 0 && o.mid.deg < 180, `75ms 꺾쇠 ${o.mid.deg}도`)
        const end = await foldSettled(t.page, sel)
        t.eq([end.open, end.h], [true, end.body], "다 펼침")
        const c = await foldMotion(t.page, sel)
        t.ok(
          c.closing && c.mid.h > 0 && c.mid.h < c.now.h,
          `접는 75ms 높이 ${c.mid.h}`
        )
        t.eq((await foldSettled(t.page, sel)).open, false, "접힘")
        t.eq(
          await t.page
            .locator(`${sel} .kui-faq-panel`)
            .evaluate((e) => getComputedStyle(e).transitionDuration),
          "0.15s, 0.15s",
          "150ms"
        )
      },
    "W2 판정 2-2 펼침 모션 — 동작 줄이기면 바로": Object.assign(
      async (t) => {
        await begin(t)
        await t.open()
        const sel = `${FOLD} .kui-faq-item:nth-child(2) details`
        await hydrated(t, `${sel} > summary`)
        const o = await foldMotion(t.page, sel)
        t.eq([o.open, o.now.h], [true, o.body], "누른 그때 다 펼침")
        const c = await foldMotion(t.page, sel)
        t.eq(c.open, false, "누른 그때 접힘")
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "W2 판정 2-2 문의 — 버튼이 아니라 75 글 링크(밑줄 · --link · 혼자 선 24)":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, `${FOLD} .kui-faq-item:nth-child(3) summary`)
        await t.page
          .locator(`${FOLD} .kui-faq-item:nth-child(3) summary`)
          .click()
        await foldSettled(t.page, `${FOLD} .kui-faq-item:nth-child(3) details`)
        const ask = t.$(FOLD).locator(".kui-faq-item:nth-child(3)")
        t.eq(await ask.getByRole("button").count(), 0, "버튼 없음")
        const a = ask.getByRole("link", { name: "문의하기" })
        t.eq(
          await a.evaluate((e) => [
            e.getAttribute("data-slot"),
            e.getAttribute("href"),
            getComputedStyle(e).textDecorationLine,
            getComputedStyle(e).fontWeight,
          ]),
          ["text-link", "#ask", "underline", "600"],
          "75 text · 밑줄 · 600 · 갈 곳 #ask(여쭘)"
        )
        t.eq(
          await a.evaluate((e) => getComputedStyle(e).color),
          await t.token(FOLD, "link"),
          "--link"
        )
        t.ok((await a.boundingBox()).height >= 24, "혼자 선 24")
      },
    "UC-화면3-07 · 11 담기 — 처리 중 너비 그대로 · 두 번 빠르게 눌러도 한 번 · 토스트 · 위치 변화 0":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, '[data-testid="cart"]')
        const w0 = (await box(t, '[data-testid="cart"]')).width
        const y0 = (await box(t, `${SPLIT} details`)).y
        // 토스트 수명(막대 3초 — Web Animation)을 쥔다. 「두 번 눌러도 하나」를 0.8초 뒤에 세는 동안 부하에서 토스트가 먼저 닫혀 0이 됐다
        await t.holdToasts()
        await t.$('[data-testid="cart"]').evaluate((b) => {
          b.click()
          b.click()
        })
        t.near(
          (await box(t, '[data-testid="cart"]')).width,
          w0,
          0.5,
          "너비 그대로"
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
        t.near((await box(t, `${SPLIT} details`)).y, y0, 0.5, "위치 그대로")
      },
    "UC-화면3-08 거절 · 손님 · 품절 — 버튼 밑 알림 · 누르면 로그인 안내 · 84 자리 글과 버튼 막힘":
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
        // 하이드레이션 전 읽기: 서버가 그린 글 · 값만 읽는다(클릭 · 표시 없음)
        await t.page.goto(`${t.base}/screens/products/p0005`)
        t.ok(
          (await t.$('[data-slot="price"]').textContent()).includes("품절"),
          "품절 글"
        )
        t.ok(await t.$('[data-testid="cart"]').isDisabled(), "담기 막힘")
      },
    "UC-화면3-09 없는 상품 — 4A(셸 안)": async (t) => {
      await begin(t)
      // 하이드레이션 전 읽기: 서버가 그린 글 · 값만 읽는다(클릭 · 표시 없음)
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
    "UC-화면3-12 · 05 60·70-25 펼친 카드 둘 → 새로고침 — 첫 항목만 열림":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, `${SPLIT} summary`)
        await t.page.locator(`${SPLIT} summary`).nth(1).click()
        await t.page.locator(`${SPLIT} summary`).nth(2).click()
        await t.page.reload()
        const open = await t.page
          .locator(`${SPLIT} details`)
          .evaluateAll((d) => d.map((x) => x.open))
        t.eq(open, [true, false, false], "첫 항목만")
      },
    "UC-화면3-13 Tab — 사진 넘김 → 수량 → 버튼 둘 → 펼치는 카드": async (t) => {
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
