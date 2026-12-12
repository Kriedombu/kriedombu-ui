// 화면6 · 6r 로그인 — 명세 70 화면6(테스트: 하이드레이션 전에 적고 제출해도 글이 남음 · 폰 세로 스크롤 0 · 오류 글이 떠도 패널 위쪽이 화면 안) · UC-화면6-01-13 · 05 60·70-27
import { K } from "../lib.mjs"
import { holdScripts } from "../behavior-lib.mjs"
import {
  addressCheck,
  atParent,
  begin,
  destinationCheck,
  hydrated,
  stateTests,
  until,
} from "./_lib.mjs"

// 패널은 템플릿이 그림(결정 162 G15 — FocusPage header) — 한 열의 패널
const PANEL = '[data-slot="focus-main"] > [data-slot="panel"]'
const BTN = '[data-testid="login"]'
const box = (t, sel) => t.page.locator(sel).first().boundingBox()
const fill = async (t, email, pw) => {
  await t.page.locator('input[name="email"]').fill(email)
  await t.page.locator('input[name="password"]').fill(pw)
}

export default {
  slug: "screen-6",
  path: "/screens/login",
  tests: {
    ...stateTests(),
    "W2 판정 4 — 패널 위 이름: 고리 24(테두리 5 · accent) + 이름 20/28 · 700 · 고리↔글 8 · 패널과 사이 16":
      async (t) => {
        await begin(t)
        await t.open()
        const name = '[data-testid="login-name"]'
        const [fs, lh, fw, ring, gap, ringColor, accent] = await t.page
          .locator(name)
          .evaluate((p) => {
            const s = getComputedStyle(p)
            const r = p.querySelector('[data-slot="demo-logo"]')
            const rs = getComputedStyle(r)
            const range = document.createRange()
            range.selectNodeContents(p.lastChild)
            const probe = document.createElement("i")
            probe.style.color = "var(--accent)"
            p.append(probe)
            const acc = getComputedStyle(probe).color
            probe.remove()
            return [
              s.fontSize,
              s.lineHeight,
              s.fontWeight,
              [
                r.getBoundingClientRect().width,
                r.getBoundingClientRect().height,
                rs.borderTopWidth,
                rs.borderTopLeftRadius,
                r.getAttribute("aria-hidden"),
              ],
              range.getBoundingClientRect().left -
                r.getBoundingClientRect().right,
              rs.borderTopColor,
              acc,
            ]
          })
        t.eq([fs, lh, fw], ["20px", "28px", "700"], "이름 글")
        t.eq(ring.slice(0, 3), [24, 24, "5px"], "고리 24 · 테두리 5")
        t.ok(parseFloat(ring[3]) >= 12, `둥근 고리 ${ring[3]}`)
        t.eq(ring[4], "true", "고리는 읽지 않음")
        t.eq(ringColor, accent, "고리 색 accent")
        t.near(gap, 8, 0.5, "고리↔글 8")
        const n = await box(t, name)
        const p = await box(t, PANEL)
        t.near(p.y - (n.y + n.height), 16, 0.5, "패널과 사이 16")
      },
    "UC-화면6-01 1280 · 375 — 가운데 패널 하나 최대 400 · 바깥 --gut · 필드 사이 --k · primary 버튼 꽉 참 · 별표 없음":
      async (t) => {
        await begin(t)
        await t.open()
        const p = await box(t, PANEL)
        t.near(p.width, 400, 1, "최대 400")
        t.near(p.x + p.width / 2, 640, 1, "가운데")
        t.eq(
          await t.page
            .locator(
              `${PANEL} .kui-required-mark, ${PANEL} [data-required-mark]`
            )
            .count(),
          0,
          "별표 없음"
        )
        await t.page.setViewportSize({ width: 375, height: 667 })
        const q = await box(t, PANEL)
        t.near(q.x, 16, 1, "바깥 16")
        const b = await box(t, BTN)
        const f = await box(t, `${PANEL} form`)
        t.near(b.width, f.width, 1, "버튼 꽉 참")
        const gap = await t.page
          .locator(`${PANEL} form`)
          .evaluate((e) => getComputedStyle(e).rowGap)
        t.eq(gap, `${K.compact}px`, "필드 사이 --k(촘촘)")
      },
    "UC-화면6-02 둘로 나눔 — 부모 760부터 반반, 759는 위아래": async (t) => {
      await begin(t)
      await t.open({ layout: "split" })
      const grid = '[data-testid="intro"]'
      await atParent(t, '[data-slot="focus-page"]', 760)
      t.near((await box(t, grid)).y, (await box(t, PANEL)).y, 400, "나란히")
      const i = await box(t, grid)
      t.ok(i.x + i.width <= (await box(t, PANEL)).x + 1, "왼쪽 소개")
      await atParent(t, '[data-slot="focus-page"]', 759)
      t.ok(
        (await box(t, PANEL)).y >
          (await box(t, grid)).y + (await box(t, grid)).height - 1,
        "위아래"
      )
    },
    "UC-화면6-03 빈 필드로 Enter — 제출할 때 검사 · 첫 오류 필드 포커스 · 치는 동안은 오류 없음":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, BTN)
        await t.page.locator('input[name="email"]').fill("abc")
        t.eq(
          await t.page.locator('[aria-invalid="true"]').count(),
          0,
          "치는 동안 오류 없음"
        )
        await t.page.locator('input[name="email"]').fill("")
        await t.page.locator('input[name="email"]').press("Enter")
        await until(
          t,
          () => document.activeElement?.getAttribute("name") === "email"
        )
        t.ok(
          (await t.page.locator('[aria-invalid="true"]').count()) >= 2,
          "두 필드 오류"
        )
      },
    "UC-화면6-04 거절 — 폼 위 알림(남은 시도) 한 번 · 두 필드 오류 · 첫 필드 포커스 · 적은 값 그대로":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, BTN)
        await fill(t, "manager@example.com", "틀린비밀번호1")
        await t.$(BTN).click()
        const alert = t.page.locator('[role="alert"]', {
          hasText: "맞지 않습니다",
        })
        await alert.waitFor()
        t.ok((await alert.textContent()).includes("4번 더"), "남은 시도")
        t.ok(
          (await box(t, '[role="alert"]')).y <
            (await box(t, 'input[name="email"]')).y,
          "폼 위"
        )
        await until(
          t,
          () => document.activeElement?.getAttribute("name") === "email"
        )
        t.eq(
          await t.page.locator('input[name="email"]').inputValue(),
          "manager@example.com",
          "값 그대로"
        )
      },
    "UC-화면6-05 처리 중 — 필드와 버튼 잠김 · 너비 그대로": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, BTN)
      await fill(t, "manager@example.com", "password1")
      const w = (await box(t, BTN)).width
      await t.$(BTN).evaluate((b) => {
        b.click()
        b.click()
      })
      t.ok(
        await t.page
          .locator('input[name="email"]')
          .evaluate(
            (i) =>
              i.readOnly ||
              i.getAttribute("aria-disabled") === "true" ||
              i.closest("[data-pending]") !== null
          ),
        "필드 잠김"
      )
      t.near((await box(t, BTN)).width, w, 0.5, "너비 그대로")
    },
    "UC-화면6-07 오류(500) — 폼 위 알림 · 값 그대로 · 다시 누를 수 있음":
      async (t) => {
        await begin(t)
        await t.open({ state: "error" })
        await t.page.locator('[role="alert"]', { hasText: "서버" }).waitFor()
        t.eq(
          await t.page.locator('input[name="email"]').inputValue(),
          "manager@example.com",
          "값 그대로"
        )
        t.ok(await t.$(BTN).isEnabled(), "다시 누를 수 있음")
      },
    "05 60·70-27 잠김 · 막힌 계정 — 버튼을 막지 않고 누르면 알림": async (
      t
    ) => {
      await begin(t)
      await t.open()
      await hydrated(t, BTN)
      for (let i = 0; i < 5; i++) {
        await fill(t, "manager@example.com", `wrong${i}`)
        await t.$(BTN).click()
        await t.page.locator('[role="alert"]').first().waitFor()
        await until(
          t,
          () =>
            !document
              .querySelector('[data-testid="login"]')
              .closest("[data-pending]") &&
            document
              .querySelector('[data-testid="login"]')
              .getAttribute("aria-busy") !== "true"
        )
      }
      await t.page
        .locator('[role="alert"]', { hasText: "로그인이 잠겼습니다" })
        .waitFor()
      t.ok(await t.$(BTN).isEnabled(), "버튼 막지 않음")
      await t.open({ state: "forbidden" })
      await t.page.locator('[role="alert"]', { hasText: "막힌 계정" }).waitFor()
    },
    "UC-화면6-09 긴 문자열 320 · 폰 세로 스크롤 0 · 오류 글이 떠도 패널 위쪽이 화면 안":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize({ width: 375, height: 667 })
        await t.open()
        const y = await t.page.evaluate(
          () => document.documentElement.scrollHeight - innerHeight
        )
        const top = await t.page.evaluate(
          () =>
            parseFloat(
              getComputedStyle(document.documentElement).getPropertyValue(
                "--kui-top-h"
              )
            ) || 0
        )
        t.ok(y <= top + 1, `세로 스크롤 ${y}(검토 바 ${top})`)
        await t.page.setViewportSize({ width: 320, height: 667 })
        await t.open({ state: "long" })
        await t.page.locator('[role="alert"]').first().waitFor()
        t.eq(await t.overflow(), 0, "넘침")
        const p = await t.page
          .locator(PANEL)
          .evaluate((e) => e.getBoundingClientRect().top + scrollY)
        t.ok(p >= 0, "패널 위쪽이 화면 밖으로 나가지 않음")
      },
    "UC-화면6-11 하이드레이션 전에 자동 완성 + 유지 체크 + 로그인 — 아무 일 없음 · 붙은 뒤 글과 체크가 남음":
      async (t) => {
        await begin(t)
        const release = await holdScripts(t, "/screens/login", BTN)
        await fill(t, "manager@example.com", "password1")
        await t.page.locator('input[name="keep"]').evaluate((i) => i.click())
        // 웹킷은 하이드레이션 전 클릭의 기다림이 끝나지 않는다(측정) — 같은 클릭 사건을 바로 보낸다
        await t.$(BTN).dispatchEvent("click")
        await t.wait(300)
        t.ok(t.page.url().endsWith("/screens/login"), "그대로")
        await release()
        t.eq(
          await t.page.locator('input[name="email"]').inputValue(),
          "manager@example.com",
          "글"
        )
        t.ok(await t.page.locator('input[name="keep"]').isChecked(), "체크")
      },
    "UC-화면6-12 실패 뒤 새로고침 — 알림 없는 첫 모습": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, BTN)
      await fill(t, "manager@example.com", "x")
      await t.$(BTN).click()
      await t.page.locator('[role="alert"]').first().waitFor()
      await t.page.reload()
      t.eq(await t.page.locator('[data-slot="alert"]').count(), 0, "알림 없음")
    },
    "UC-화면6-13 비밀번호 보기 — 이름 고정 「비밀번호 보기」 + aria-pressed · 떠나도 다시 가리지 않음":
      async (t) => {
        await begin(t)
        await t.open()
        const eye = t.page.getByRole("button", { name: "비밀번호 보기" })
        await hydrated(t, BTN)
        await eye.click()
        t.eq(await eye.getAttribute("aria-pressed"), "true", "눌림")
        await t.page.locator('input[name="email"]').focus()
        t.eq(
          await t.page.locator('input[name="password"]').getAttribute("type"),
          "text",
          "가리지 않음"
        )
      },
    "주소 대조(실행) — 안쪽 링크가 열림": (t) =>
      addressCheck(t, {}, { needLinks: false }),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) =>
      destinationCheck(t, { state: "success" }),
  },
}
