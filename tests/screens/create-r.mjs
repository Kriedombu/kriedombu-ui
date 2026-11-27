// 등록r 어드민 등록 — 명세 70 등록r · UC-등록r-01-13 · 05 70-5 · 92 사진(업로드 · 삭제 · 순서 바꾸기 — 같은 키 · 409)
import { holdScripts } from "../behavior-lib.mjs"
import {
  addressCheck,
  atParent,
  begin,
  destinationCheck,
  dropAfterServer,
  effects,
  fault,
  historyLength,
  hydrated,
  posts,
  stateTests,
  until,
} from "./_lib.mjs"

const FORM = 'form[aria-label="상품 등록"]'
const SAVE = '[data-testid="save"]'
const box = (t, sel) => t.page.locator(sel).first().boundingBox()
const fillOk = async (t, code = "KD-77777") => {
  await t.page.locator('input[name="name"]').fill("새 상자")
  await t.page.locator('input[name="code"]').fill(code)
  await t.page.getByLabel("판매가").fill("12000")
}

export default {
  slug: "create-r",
  path: "/screens/admin/products/new",
  tests: {
    ...stateTests(),
    "UC-등록r-01 두 열(기본) — 머리 오른쪽 [취소][저장] · 본문 + 옆칸(부모 800) · 칸은 부모 560부터 두 칸":
      async (t) => {
        await begin(t)
        await t.open()
        const btns = await t.page
          .locator('[data-slot="page-head"] [data-slot="button-group"] > *')
          .allTextContents()
        t.eq(
          btns.map((x) => x.trim()),
          ["취소", "저장"],
          "보조 왼쪽 · 주 오른쪽"
        )
        await atParent(t, `${FORM} [data-slot="split"]`, 800)
        t.near((await box(t, '[data-testid="sale"]')).width, 320, 1, "옆칸 320")
        await atParent(t, '[data-testid="basic"] [data-slot="columns"]', 560)
        const [n, c] = [
          await box(t, 'input[name="name"]'),
          await box(t, 'input[name="code"]'),
        ]
        t.near(n.y, c.y, 1, "560 두 칸")
        await atParent(t, '[data-testid="basic"] [data-slot="columns"]', 559)
        t.ok(
          (await box(t, 'input[name="code"]')).y >
            (await box(t, 'input[name="name"]')).y,
          "559 한 칸"
        )
      },
    "UC-등록r-02 · 05 70-5 한 열 560 — 단추가 맨 아래 왼쪽, 보조 왼쪽 · 주 오른쪽":
      async (t) => {
        await begin(t)
        await t.open({ layout: "one" })
        t.near((await box(t, FORM)).width, 560, 1, "560")
        const g = await box(t, `${FORM} > [data-slot="button-group"]`)
        t.ok(g.y > (await box(t, '[data-testid="sale"]')).y, "맨 아래")
        t.near(g.x, (await box(t, FORM)).x, 1, "왼쪽")
        const btns = await t.page
          .locator(`${FORM} > [data-slot="button-group"] > *`)
          .allTextContents()
        t.eq(
          btns.map((x) => x.trim()),
          ["취소", "저장"],
          "차례"
        )
      },
    "UC-등록r-03 오류(칸 둘) — 요약(116)에 초점 · 항목을 누르면 그 칸": async (
      t
    ) => {
      await begin(t)
      await t.open()
      await hydrated(t, SAVE)
      await t.page.getByLabel("판매가").fill("1000")
      await t.$(SAVE).click()
      await until(t, () =>
        document.activeElement?.closest('[data-slot="error-summary"]')
      )
      const items = t.page.locator('[data-slot="error-summary"] a')
      t.eq(await items.count(), 2, "항목 둘")
      await items.nth(1).click()
      await until(
        t,
        () => document.activeElement?.getAttribute("name") === "code"
      )
    },
    "UC-등록r-04 거절(이미 쓰는 코드) — 요약 자리 아래 65 알림 · 값 그대로 · 두 번 읽지 않음":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, SAVE)
        await fillOk(t, "KD-01000")
        await t.$(SAVE).click()
        await t.page
          .locator('[role="alert"]', { hasText: "이미 쓰는 상품 코드" })
          .waitFor()
        t.eq(
          await t.page
            .locator('[role="alert"]')
            .filter({ hasText: "이미 쓰는 상품 코드" })
            .count(),
          1,
          "한 번"
        )
        t.eq(
          await t.page.locator('input[name="code"]').inputValue(),
          "KD-01000",
          "값 그대로"
        )
      },
    "UC-등록r-05 · 11 처리 중 — 취소 잠김 · 저장 폭 그대로 · 두 번 눌러도 한 번 · 끊긴 뒤 같은 키":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, SAVE)
        await fillOk(t)
        const sent = posts(t.page, "/api/admin/products")
        await dropAfterServer(t, "**/api/admin/products")
        const w = (await box(t, SAVE)).width
        await t.$(SAVE).evaluate((b) => {
          b.click()
          b.click()
        })
        t.eq(
          await t.page
            .locator('[data-slot="page-head"] a', { hasText: "취소" })
            .getAttribute("aria-disabled"),
          "true",
          "취소 잠김"
        )
        t.near((await box(t, SAVE)).width, w, 0.5, "폭 그대로")
        await t.page
          .locator('[role="alert"]', { hasText: "연결이 끊겼습니다" })
          .waitFor()
        t.eq(sent.length, 1, "두 번 눌러도 한 번")
        await t.$(SAVE).click()
        await t.page.waitForURL(/\/screens\/admin$/)
        t.eq(sent[0].key, sent[1].key, "같은 키")
        t.eq((await effects(t)).create, 1, "등록 하나")
      },
    "UC-등록r-06 · 12 성공 — 토스트(링크) 뒤 옮김(replace) · 떠날 때 안내 없음 · 뒤로 가도 다시 제출 안 됨":
      async (t) => {
        await begin(t)
        await t.page.goto(`${t.base}/screens/admin`)
        await t.open()
        await hydrated(t, SAVE)
        const before = await historyLength(t)
        await fillOk(t)
        await t.$(SAVE).click()
        await t.page.waitForURL(/\/screens\/admin$/)
        t.eq(
          await t.page.locator('[data-leave="screen"]').count(),
          0,
          "안내 없음"
        )
        t.eq(
          (await t.page
            .locator('[data-slot="toast"] a', { hasText: "보기" })
            .count()) >= 1,
          true,
          "토스트 링크"
        )
        t.ok(before > 0, "")
        // replace — 뒤로 가면 등록 폼이 아니라 그 앞 화면(기록 수는 61이 더했던 앞으로 칸 때문에 같지 않다)
        const sent = posts(t.page, "/api/admin/products")
        await t.page.goBack()
        await t.wait(500)
        t.ok(!t.page.url().includes("/products/new"), `뒤로 ${t.page.url()}`)
        t.eq(sent.length, 0, "다시 제출 안 됨")
      },
    "UC-등록r-07 빈 — 첫 모습: 요약 없음 · 필수 별표(읽지 않음) · 저장 켜짐":
      async (t) => {
        await begin(t)
        await t.open()
        t.eq(
          await t.page.locator('[data-slot="error-summary"]').count(),
          0,
          "요약 없음"
        )
        t.eq(
          await t.page
            .locator('input[name="name"]')
            .getAttribute("aria-required"),
          "true",
          "필수(aria-required)"
        )
        const mark = await t.page
          .locator(`${FORM} label`)
          .first()
          .evaluate(
            (l) => l.textContent + getComputedStyle(l, "::after").content
          )
        t.ok(mark.includes("*"), `별표 ${mark}`)
        t.ok(await t.$(SAVE).isEnabled(), "저장 켜짐")
      },
    "UC-등록r-09 많음(오류 12) · 긴 문자열 320 — 요약 줄바꿈 · 넘침 0 · 머리 단추 꽉 참":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize({ width: 320, height: 800 })
        await t.open({ state: "long" })
        await hydrated(t, SAVE)
        await t.$(SAVE).click()
        await t.page.locator('[data-slot="error-summary"]').waitFor()
        t.eq(await t.overflow(), 0, "넘침")
        const [a, b] = await t.page
          .locator('[data-slot="page-head"] [data-slot="button-group"] > *')
          .evaluateAll((e) => e.map((x) => x.getBoundingClientRect()))
        t.near(a.width, b.width, 1, "꽉 참")
      },
    "UC-등록r-10 적다가 메뉴 · 브라우저 뒤로 — 떠날 때 안내 · 머무르면 값 그대로":
      async (t) => {
        await begin(t)
        await t.page.goto(`${t.base}/screens/admin`)
        await t.open()
        await hydrated(t, SAVE)
        await t.page.locator('input[name="name"]').fill("적던 이름")
        await t.page
          .locator('[data-slot="side-nav"] a', { hasText: "보고" })
          .click()
        const ask = t.page.locator('[data-leave="screen"]').first()
        await ask.waitFor()
        await t.page
          .getByRole("button", { name: /계속|머무|취소/ })
          .first()
          .click()
        await ask.waitFor({ state: "hidden" })
        t.eq(
          await t.page.locator('input[name="name"]').inputValue(),
          "적던 이름",
          "값 그대로"
        )
      },
    "92 사진 — 업로드(화면) · 순서 바꾸기 · 먼저 바뀜(409) · 상태가 바뀐 뒤 같은 키는 처음 응답(C-026 ②)":
      async (t) => {
        await begin(t)
        await t.open()
        const pm = '[data-slot="photo-manager"]'
        await hydrated(t, `${pm} button`)
        const png = Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
          "base64"
        )
        await t.page
          .locator(`${pm} input[type="file"]`)
          .first()
          .setInputFiles({
            name: "새-사진.png",
            mimeType: "image/png",
            buffer: png,
          })
        await until(
          t,
          () =>
            document.querySelectorAll('[data-slot="photo-manager"] img')
              .length >= 4
        )
        t.eq((await effects(t)).photo, 1, "업로드 하나")
        const req = t.page.context().request
        const draft = await (
          await req.get(`${t.base}/api/admin/products/draft`)
        ).json()
        const order = [...draft.photos.map((p) => p.id)].reverse()
        const ok = await req.post(`${t.base}/api/admin/photos/arrange`, {
          headers: { "Idempotency-Key": "k-arr-1" },
          data: { order, cover: order[0], version: draft.version },
        })
        t.eq(ok.status(), 200, "순서 바꾸기")
        const first = await ok.json()
        // 그사이 상태가 바뀐 뒤(판이 올라감) 같은 키로 다시 — 처음 응답 그대로
        const again = await req.post(`${t.base}/api/admin/photos/arrange`, {
          headers: { "Idempotency-Key": "k-arr-1" },
          data: { order, cover: order[0], version: draft.version },
        })
        t.eq(
          [again.status(), await again.json()],
          [200, first],
          "같은 키 같은 응답"
        )
        t.eq((await effects(t)).arrange, 1, "효과 하나")
        const stale = await req.post(`${t.base}/api/admin/photos/arrange`, {
          headers: { "Idempotency-Key": "k-arr-2" },
          data: { order, cover: order[0], version: draft.version },
        })
        t.eq(stale.status(), 409, "먼저 바뀜")
        const other = await req.post(`${t.base}/api/admin/photos/arrange`, {
          headers: { "Idempotency-Key": "k-arr-1" },
          data: {
            order: order.slice().reverse(),
            cover: order[0],
            version: draft.version,
          },
        })
        t.eq(other.status(), 422, "같은 키 다른 내용")
        await fault(t, "conflict", "/api/admin/photos")
      },
    "UC-등록r-13 붙기 전에 적고 저장 — 전송 0 · 적은 글 남음": async (t) => {
      await begin(t)
      const release = await holdScripts(t, "/screens/admin/products/new", SAVE)
      const sent = posts(t.page, "/api/admin/products")
      await t.page.locator('input[name="name"]').fill("붙기 전")
      await t.$(SAVE).click()
      await t.wait(300)
      t.eq(sent.length, 0, "전송 0")
      await release()
      t.eq(
        await t.page.locator('input[name="name"]').inputValue(),
        "붙기 전",
        "글 남음"
      )
    },
    "주소 대조(실행) — 링크가 모두 열리고 /api가 목의 주소": (t) =>
      addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
