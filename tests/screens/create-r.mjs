// 등록r 어드민 등록 — 명세 70 등록r · UC-등록r-01-13 · 05 70-5 · 92 사진(업로드 · 삭제 · 순서 바꾸기 — 같은 키 · 409)
import { holdScripts } from "../behavior-lib.mjs"
import {
  addressCheck,
  atParent,
  begin,
  checkWidth,
  destinationCheck,
  fieldWidth,
  hydrated,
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
    "W2 판정 5-1 필드 너비 — 상품 이름 1/2 · 상품 코드 1/4 · 분류 1/4(한 줄) · 설명 1/1 · 판매가 1/4(사이드-영역이 400 아래면 1/1) · 20 0-1":
      async (t) => {
        await begin(t)
        for (const [w, layout] of [
          [1280, undefined],
          [1280, "one"],
          [360, undefined],
        ]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          await t.open(layout ? { layout } : {})
          const at = `${w} ${layout ?? "two"}`
          const got = {}
          for (const [label, want] of [
            ["상품 이름", "half"],
            ["상품 코드", "quarter"],
            ["분류", "quarter"],
            ["설명", "full"],
          ]) {
            got[label] = await fieldWidth(t, '[data-testid="basic"]', label)
            checkWidth(t, got[label], want, `${at} ${label}`)
          }
          const one = got["상품 이름"].slot >= 400
          for (const label of ["상품 코드", "분류"])
            t.eq(
              Math.abs(got[label].top - got["상품 이름"].top) < 0.5,
              one,
              // 틀리면 측정값을 함께 — 리눅스 기계 chromium에서 한 번 틀렸고(2026-12-03) 맥 · 리눅스 Docker(arm64 · amd64 · 부하)에서는 재현 못 함
              `${at} ${label} ${one ? "이름과 한 줄" : "아래 줄(그룹 400 아래)"} (위 ${got[label].top} · 이름 위 ${got["상품 이름"].top} · 그룹 ${got["상품 이름"].slot} · 너비 ${got[label].w} · 페이지 너비 ${await t.page.evaluate(() => document.documentElement.clientWidth)})`
            )
          checkWidth(
            t,
            await fieldWidth(t, '[data-testid="sale"]', "판매가"),
            "quarter",
            `${at} 판매가`
          )
        }
      },
    "UC-등록r-01 두 열(기본) — 머리 오른쪽 [취소][저장] · 본문 + 사이드 영역(부모 800) · 필드는 그룹 400부터 한 줄(이름 1/2 · 코드 1/4 · 분류 1/4)":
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
        t.near(
          (await box(t, '[data-testid="sale"]')).width,
          320,
          1,
          "사이드 영역 320"
        )
        // 필드 그룹(FormSection) 400부터 이름 · 코드 · 분류가 한 행, 399는 한 필드씩(W2 판정 5-1)
        const GROUP = '[data-testid="basic"] [data-slot="form-section"]'
        await atParent(t, GROUP, 400)
        const [n, c] = [
          await box(t, 'input[name="name"]'),
          await box(t, 'input[name="code"]'),
        ]
        t.near(n.y, c.y, 1, "400 한 줄")
        await atParent(t, GROUP, 399)
        t.ok(
          (await box(t, 'input[name="code"]')).y >
            (await box(t, 'input[name="name"]')).y,
          "399 한 필드씩"
        )
      },
    "UC-등록r-02 · 05 70-5 한 열 560 — 버튼이 맨 아래 왼쪽, 보조 왼쪽 · 주 오른쪽":
      async (t) => {
        await begin(t)
        await t.open({ layout: "one" })
        // 한 열은 폼 템플릿 FormPage one의 열(D10 ④ — 폼 요소는 템플릿 밖을 래퍼)
        const COL = `${FORM} .kui-form-column`
        t.near((await box(t, COL)).width, 560, 1, "560")
        const g = await box(t, `${COL} > [data-slot="button-group"]`)
        t.ok(g.y > (await box(t, '[data-testid="sale"]')).y, "맨 아래")
        t.near(g.x, (await box(t, COL)).x, 1, "왼쪽")
        const btns = await t.page
          .locator(`${COL} > [data-slot="button-group"] > *`)
          .allTextContents()
        t.eq(
          btns.map((x) => x.trim()),
          ["취소", "저장"],
          "차례"
        )
      },
    "UC-등록r-03 오류(필드 둘) — 요약(116)에 포커스 · 항목을 누르면 그 필드":
      async (t) => {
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
    "UC-등록r-04 거절(이미 쓰는 코드) — 요약 위치 아래 65 알림 · 값 그대로 · 두 번 읽지 않음":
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
    "UC-등록r-05 처리 중 — 취소 잠김 · 저장 너비 그대로": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, SAVE)
      await fillOk(t)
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
      t.near((await box(t, SAVE)).width, w, 0.5, "너비 그대로")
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
    "UC-등록r-09 많음(오류 12) · 긴 문자열 320 — 요약 줄바꿈 · 넘침 0 · 헤더 버튼 꽉 참":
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
    "UC-등록r-10 적다가 메뉴 · 브라우저 뒤로 — 이탈 확인 · 머무르면 값 그대로":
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
    "92 사진 — 업로드(화면)": async (t) => {
      await begin(t)
      await t.open()
      const pm = '[data-slot="photo-manager"]'
      await hydrated(t, `${pm} button`)
      const png = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        "base64"
      )
      await t.page.locator(`${pm} input[type="file"]`).first().setInputFiles({
        name: "새-사진.png",
        mimeType: "image/png",
        buffer: png,
      })
      await until(
        t,
        () =>
          document.querySelectorAll('[data-slot="photo-manager"] img').length >=
          4
      )
    },
    "UC-등록r-13 하이드레이션 전에 적고 저장 — 적은 글 남음": async (t) => {
      await begin(t)
      const release = await holdScripts(t, "/screens/admin/products/new", SAVE)
      await t.page.locator('input[name="name"]').fill("하이드레이션 전")
      await t.$(SAVE).click()
      await t.wait(300)
      await release()
      t.eq(
        await t.page.locator('input[name="name"]').inputValue(),
        "하이드레이션 전",
        "글 남음"
      )
    },
    "주소 대조(실행) — 링크가 모두 열림": (t) => addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
