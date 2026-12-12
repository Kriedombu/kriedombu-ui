// 2A 휴대폰 — 이어짐 · 명세 70 2A(테스트: 아래 고정 이동 버튼 그룹 없음 — W2 판정 3-1 · 포커스가 가려지지 않음 · 키로 세 영역) · UC-2A-01-11
import {
  addressCheck,
  begin,
  destinationCheck,
  hydrated,
  stateTests,
} from "./_lib.mjs"
import { setLook } from "../lib.mjs"

const PANE = '[data-slot="split-pane"]'
const phone = { width: 375, height: 667 }
/** 화면 아래에 붙는 것(고정 · 붙음 — 셸의 헤더 행 말고 템플릿 안) */
const bottomFixed = (t) =>
  t.page.evaluate(() =>
    [...document.querySelectorAll('[data-testid="frame"] *')]
      .filter((e) => ["fixed", "sticky"].includes(getComputedStyle(e).position))
      .map((e) => e.className.toString().slice(0, 40))
  )

export default {
  slug: "frame-2a",
  path: "/screens/admin/review/1?frame=2a",
  tests: {
    ...stateTests(),
    "UC-2A-01 375 — 위 줄 → 문서 → 대화 → 점수 · 화면 하나만 스크롤 · 아래 고정 이동 버튼 그룹 없음(W2 판정 3-1) · 탭 없음":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize(phone)
        await t.open({ frame: "" })
        await hydrated(t, PANE)
        const y = async (id) => (await t.$(`#${id}`).boundingBox()).y
        t.ok(
          (await y("sec-doc")) < (await y("sec-talk")) &&
            (await y("sec-talk")) < (await y("sec-score")),
          "차례"
        )
        t.eq(await t.page.locator(`${PANE} nav`).count(), 0, "이동 nav 없음")
        t.eq(await bottomFixed(t), [], "하단 고정 바 없음")
        t.eq(
          await t.page.evaluate(() =>
            getComputedStyle(document.documentElement)
              .getPropertyValue("--kui-float-h")
              .trim()
          ),
          "0px",
          "float-h 0"
        )
        t.eq(await t.page.locator('[role="tablist"]').count(), 0, "탭 없음")
        t.eq(
          await t.page
            .locator(`${PANE} .kui-split-pane-cell`)
            .first()
            .evaluate((e) => getComputedStyle(e).overflowY),
          "visible",
          "패널 스크롤 없음"
        )
      },
    "UC-2A-08 섹션 이동 nav · 앵커 링크 없음(W2 판정 3-1) — 섹션은 제목(h2) 셋으로 읽힘":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize(phone)
        await t.open({ frame: "" })
        t.eq(
          await t.page.locator('nav[aria-label="구역 이동"]').count(),
          0,
          "섹션 이동 nav 없음"
        )
        t.eq(
          await t.page
            .locator(`${PANE} a[href^="#"]`)
            .evaluateAll((a) => a.map((x) => x.getAttribute("href"))),
          [],
          "앵커 링크 없음"
        )
        t.eq(
          await t.page
            .locator(`${PANE} h2`)
            .evaluateAll((h) => h.map((x) => [x.id, x.textContent])),
          [
            ["sec-doc", "문서"],
            ["sec-talk", "대화"],
            ["sec-score", "점수"],
          ],
          "섹션 제목 셋"
        )
      },
    "UC-2A-02 · 03 「대화」로 가는 버튼 · 링크 없음(W2 판정 3-1) — 대화 섹션은 문서 바로 아래로 이어짐":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize(phone)
        await t.open({ frame: "" })
        await hydrated(t, PANE)
        for (const role of ["link", "button"])
          for (const name of ["문서", "대화", "점수"])
            t.eq(
              await t.page.getByRole(role, { name, exact: true }).count(),
              0,
              `${role} ${name} 없음`
            )
        const doc = await t.rect("#sec-doc")
        const talk = await t.rect("#sec-talk")
        t.ok(talk.y > doc.bottom, "문서 다음 대화")
      },
    "UC-2A-04 Tab으로 끝까지 — 하단 고정 바가 없어 포커스가 화면 안(W2 판정 3-1 · 108)":
      async (t) => {
        // 웹킷은 Tab 포커스의 스크롤에 scroll-padding-bottom(108)을 쓰지 않는다 — 114 쪽 변수가 가려진 포커스를 밀어 보정(세 엔진 모두 검사한다)
        await begin(t)
        await t.page.setViewportSize(phone)
        await t.open({ frame: "" })
        await hydrated(t, PANE)
        const hidden = []
        for (let i = 0; i < 30; i++) {
          await t.page.keyboard.press("Tab")
          const inPane = await t.page.evaluate(() =>
            Boolean(document.activeElement?.closest('[data-slot="split-pane"]'))
          )
          if (!inPane) continue
          await t.still(":focus", { frames: 3 })
          const after = await t.page.evaluate(() => {
            const b = document.activeElement.getBoundingClientRect()
            return {
              top: b.top,
              bottom: b.bottom,
              name: document.activeElement.textContent?.slice(0, 20),
              vh: innerHeight,
            }
          })
          // 가리면 안 된다(WCAG 2.4.11) — 화면 아래 끝 안. 화면보다 큰 칸은 위쪽이 보이면 된다
          const limit = after.vh + 0.5
          if (
            after.bottom - after.top <= limit
              ? after.bottom > limit || after.top < -0.5
              : after.top >= limit
          )
            hidden.push(`${after.name} ${Math.round(after.bottom)}/${limit}`)
        }
        t.eq(hidden, [], "가린 포커스")
      },
    "UC-2A-05 320 · 밀도 셋 — 하단 고정 바 없음 · float-h 0 · 가로 넘침 0(W2 판정 3-1)":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize({ width: 320, height: 640 })
        await t.open({ frame: "" })
        await hydrated(t, PANE)
        for (const d of ["compact", "regular", "roomy"]) {
          await setLook(t.page, { density: d })
          t.eq(await bottomFixed(t), [], `${d} 하단 고정 바`)
          t.eq(
            await t.page.evaluate(() =>
              getComputedStyle(document.documentElement)
                .getPropertyValue("--kui-float-h")
                .trim()
            ),
            "0px",
            `${d} float-h`
          )
          t.eq(await t.overflow(), 0, `${d} 넘침`)
        }
      },
    "UC-2A-07 많음 — 점수 섹션까지 스크롤해 저장 · 성공 토스트가 화면 안(하단 고정 바 없음 — W2 판정 3-1)":
      async (t) => {
        await begin(t)
        await t.page.setViewportSize(phone)
        await t.open({ frame: "", state: "many" })
        await hydrated(t, '[data-testid="score-save"]')
        const value = t.page.locator(
          '[data-testid="score"] input[name="value"]'
        )
        await value.scrollIntoViewIfNeeded()
        await value.fill("5")
        await t.$('[data-testid="score-save"]').click()
        const toast = t.page
          .locator('[data-slot="toast"]', { hasText: "점수를 저장했습니다" })
          .first()
        await toast.waitFor()
        // 들어오는 모션(올라옴)이 끝난 위치에서 측정한다
        await t.still('[data-slot="toast"]')
        const tb = await toast.boundingBox()
        t.ok(
          tb.y >= 0 && tb.y + tb.height <= 667 + 0.5,
          `토스트가 화면 안 — ${tb.y}+${tb.height}`
        )
      },
    "UC-2A-09 두 번 누름(점수 저장) — 토스트 하나": async (t) => {
      await begin(t)
      await t.page.setViewportSize(phone)
      await t.open({ frame: "" })
      await hydrated(t, '[data-testid="score-save"]')
      await t.page
        .locator('[data-testid="score"] input[name="value"]')
        .fill("3")
      // 토스트 수명(막대 3초 — Web Animation)을 쥔다. 「두 번 눌러도 하나」를 0.8초 뒤에 세는 동안 부하에서 토스트가 먼저 닫혀 0이 됐다
      await t.holdToasts()
      await t.$('[data-testid="score-save"]').evaluate((b) => {
        b.click()
        b.click()
      })
      await t.page
        .locator('[data-slot="toast"]', { hasText: "점수를 저장했습니다" })
        .first()
        .waitFor()
      await t.wait(800)
      t.eq(
        await t.page
          .locator('[data-slot="toast"]', { hasText: "점수를 저장했습니다" })
          .count(),
        1,
        "토스트 하나"
      )
    },
    "주소 대조(실행) — 링크가 모두 열림": (t) => addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
