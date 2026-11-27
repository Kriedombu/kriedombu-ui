// 화면4 폼(주문서 · 웹) — 명세 70 화면4 · UC-화면4-01-14 · 05 60·70-26 · 수주-워크플로 W1:96-97(같은 키 · 거절 · 새로고침)
import { holdScripts } from "../behavior-lib.mjs"
import {
  addressCheck,
  atParent,
  begin,
  destinationCheck,
  dropAfterServer,
  effects,
  historyLength,
  hydrated,
  posts,
  stateTests,
  until,
} from "./_lib.mjs"

const SPLIT = 'form [data-slot="split"]'
const SUM = '[data-testid="summary"]'
const ORDER = '[data-testid="order"]'
const box = (t, sel) => t.page.locator(sel).first().boundingBox()

export default {
  slug: "screen-4",
  path: "/screens/checkout",
  tests: {
    ...stateTests(),
    "UC-화면4-01 wide 880 가운데 · 부모 800부터 1fr + 320, 799는 요약 판이 맨 아래 · 양쪽 바깥 여백":
      async (t) => {
        await begin(t)
        await t.open()
        const c = await t.page
          .locator('main [data-slot="container"]')
          .first()
          .evaluate((e) => {
            const r = e.getBoundingClientRect()
            const s = getComputedStyle(e)
            return { w: r.width, x: r.x, pl: s.paddingLeft, pr: s.paddingRight }
          })
        t.near(c.w, 880, 1, "최대 880")
        t.near(c.x, (1280 - 880) / 2, 1, "가운데")
        t.eq([c.pl, c.pr], ["16px", "16px"], "양쪽 여백")
        await atParent(t, SPLIT, 800)
        const s = await box(t, SUM)
        t.near(s.width, 320, 1, "요약 320")
        t.near(
          s.y,
          (await box(t, '[data-testid="receiver"]')).y,
          1,
          "나란히 위 맞춤"
        )
        await atParent(t, SPLIT, 799)
        t.ok(
          (await box(t, SUM)).y > (await box(t, '[data-testid="pay"]')).y,
          "맨 아래"
        )
      },
    "UC-화면4-02 한 열 배치 — 폭 560 · 요약이 아래": async (t) => {
      await begin(t)
      await t.open({ layout: "one" })
      t.near((await box(t, "form")).width, 560, 1, "560")
      t.ok(
        (await box(t, SUM)).y > (await box(t, '[data-testid="pay"]')).y,
        "요약이 아래"
      )
    },
    "UC-화면4-03 요약 판 주 단추 — 판에 꽉 참": async (t) => {
      await begin(t)
      await t.open()
      const p = await t.page.locator(SUM).evaluate((e) => {
        const r = e.getBoundingClientRect()
        const s = getComputedStyle(e)
        return (
          r.width -
          parseFloat(s.paddingLeft) -
          parseFloat(s.paddingRight) -
          parseFloat(s.borderLeftWidth) -
          parseFloat(s.borderRightWidth)
        )
      })
      t.near((await box(t, ORDER)).width, p, 1, "꽉 참")
    },
    "UC-화면4-05 · 11 처리 중 — 폭 그대로 · 열 번 빠르게 눌러도 주문 하나 · 같은 키":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, ORDER)
        const sent = posts(t.page, "/api/orders")
        const w = (await box(t, ORDER)).width
        await t.$(ORDER).evaluate((b) => {
          for (let i = 0; i < 10; i++) b.click()
        })
        t.near((await box(t, ORDER)).width, w, 0.5, "폭 그대로")
        await t.page.waitForURL(/\/checkout\/done\?id=/)
        t.ok(
          sent.length >= 1 && new Set(sent.map((s) => s.key)).size === 1,
          `같은 키(${sent.length}번)`
        )
        t.eq((await effects(t)).order, 1, "주문 하나")
      },
    "UC-화면4-11 끊긴 뒤 다시 — 같은 키 · 주문 하나": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, ORDER)
      const sent = posts(t.page, "/api/orders")
      await dropAfterServer(t, "**/api/orders")
      await t.$(ORDER).click()
      await t.page
        .locator('[role="alert"]', { hasText: "연결이 끊겼습니다" })
        .waitFor()
      await t.$(ORDER).click()
      await t.page.waitForURL(/\/checkout\/done\?id=/)
      t.eq(sent[0].key, sent[1].key, "같은 키")
      t.eq((await effects(t)).order, 1, "주문 하나")
    },
    "UC-화면4-06 · 12 · 05 60·70-26 성공 — 완료 화면으로 replace · 새로고침해도 다시 주문 안 됨":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, ORDER)
        // 받는 분을 바꾼 채(61이 기록 칸을 더함 — 13 Field는 안에서 조절되는 칸)
        await t.page.locator('input[name="name"]').fill("박서준")
        await t.wait(100)
        const before = await historyLength(t)
        await t.$(ORDER).click()
        await t.page.waitForURL(/\/checkout\/done\?id=/)
        // 61의 걷는 뒤로 가기(비동기 · 1초까지)가 옮긴 뒤에 와서 폼으로 되돌리지 않는다(done replace)
        await t.wait(1200)
        t.ok(
          /\/checkout\/done\?id=/.test(t.page.url()),
          `완료에 머묾 ${t.page.url()}`
        )
        t.eq(await historyLength(t), before, "replace")
        t.ok(
          (await t.$('[data-slot="error-state"]').textContent()).includes(
            "접수번호 A-012"
          ),
          "접수번호"
        )
        await t.page.reload()
        t.eq(
          await t.page.locator("h1").textContent(),
          "주문을 접수했습니다",
          "같은 완료"
        )
        t.eq((await effects(t)).order, 1, "다시 주문하지 않음")
      },
    "UC-화면4-07 거절(금액이 바뀜) — 폼 위 알림 role=alert 한 번 · 적은 값 그대로":
      async (t) => {
        await begin(t)
        await t.open({ state: "reject" })
        const name = t.page.locator('input[name="name"]')
        await hydrated(t, ORDER)
        await name.fill("이도윤")
        await t.$(ORDER).click()
        await t.page
          .locator('[role="alert"]', { hasText: "결제 금액이 바뀌었습니다" })
          .waitFor()
        t.eq(
          await t.page
            .locator('[role="alert"]', { hasText: "결제 금액이 바뀌었습니다" })
            .count(),
          1,
          "한 번"
        )
        t.eq(await name.inputValue(), "이도윤", "값 그대로")
        t.ok(
          (await box(t, '[role="alert"]')).y <
            (await box(t, '[data-testid="receiver"]')).y,
          "폼 위"
        )
      },
    "UC-화면4-08 오류(칸 셋) — 보내지 않고 첫 오류 칸에 초점 · 116 요약 없음":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, ORDER)
        const sent = posts(t.page, "/api/orders")
        await t.page.locator('input[name="name"]').fill("")
        await t.page.locator('input[name="phone"]').fill("123")
        await t.page.locator('input[name="detail"]').fill("")
        await t.$(ORDER).click()
        await until(
          t,
          () => document.activeElement?.getAttribute("name") === "name"
        )
        t.eq(sent.length, 0, "보내지 않음")
        t.eq(
          await t.page.locator('[data-slot="error-summary"]').count(),
          0,
          "요약 없음"
        )
        t.ok(
          (await t.page.locator('[aria-invalid="true"]').count()) >= 3,
          "칸 셋"
        )
      },
    "UC-화면4-13 · 05 60·70-26 적다가 떠남 — 떠날 때 안내(61)": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, ORDER)
      await t.page.locator('input[name="name"]').fill("다른 이름")
      await t.page
        .locator('[data-slot="nav-links"] a', { hasText: "상품" })
        .click()
      await t.page.locator('[data-leave="screen"]').first().waitFor()
      t.ok(t.page.url().includes("/checkout"), "머무름")
    },
    "UC-화면4-14 붙기 전에 주문을 누름 — 전송 0 · 새로고침 0 · 적은 글 남음":
      async (t) => {
        await begin(t)
        const release = await holdScripts(t, "/screens/checkout", ORDER)
        const sent = posts(t.page, "/api/orders")
        let navs = 0
        t.page.on("framenavigated", () => navs++)
        await t.page.locator('input[name="name"]').fill("붙기 전")
        await t.$(ORDER).click()
        await t.wait(300)
        t.eq(sent.length, 0, "전송 0")
        t.eq(navs, 0, "새로고침 0")
        await release()
        t.eq(
          await t.page.locator('input[name="name"]').inputValue(),
          "붙기 전",
          "글 남음"
        )
      },
    "손님 — 4A 로그인 안내": async (t) => {
      await begin(t, { user: "guest" })
      await t.open()
      t.eq(
        await t.page.locator("h1").textContent(),
        "로그인이 필요합니다",
        "4A"
      )
    },
    "주소 대조(실행) — 링크가 모두 열리고 /api가 목의 주소": (t) =>
      addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
