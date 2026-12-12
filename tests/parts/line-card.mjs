// 42-2 LineCard — 명세 30의 42-2 테스트 케이스 · 05 30-3 · 30-15 · 30-16 · 30-17 · 30-18 · UC-42-2
import { hydrated } from "../overlay-lib.mjs"

const line = (cart, id) => `[data-testid="${cart}"] [data-line="${id}"]`
const del = (cart, name) =>
  `[data-testid="${cart}"] [aria-label="『${name}』 삭제"]`
const focusedLabel = (t) =>
  t.page.evaluate(() => document.activeElement?.getAttribute("aria-label"))
const said = (t, cart) =>
  t.page
    .locator(`[data-testid="${cart}"] [role="status"]`)
    .first()
    .textContent()
const css = (t, s, p) =>
  t.page
    .locator(s)
    .first()
    .evaluate((e, q) => getComputedStyle(e)[q], p)
const N = {
  p1: "이중골 택배 박스 A-12",
  p2: "친환경 완충재 벌집지 롤",
  p3: "냉동 보관용 아이스팩 대형",
  p4: "감열 라벨지 100×150",
}

export default [
  {
    slug: "line-card",
    tests: {
      "사진 영역 72 · 88 · 104 · 사진 · 내용 · 오른쪽 세로 가운데 차이 0(세 밀도 · UC-42-2-01)":
        async (t) => {
          for (const [d, m] of [
            ["compact", 72],
            ["regular", 88],
            ["roomy", 104],
          ]) {
            await t.open({ density: d })
            t.eq(
              (await t.rect(`${line("cart", "p1")} .kui-line-media`)).w,
              m,
              `${d} 사진 영역`
            )
            const mid = async (s) => {
              const r = await t.rect(`${line("cart", "p1")} ${s}`)
              return r.y + r.h / 2
            }
            const a = await mid(".kui-line-media")
            t.near(await mid(".kui-line-info"), a, 0.5, `${d} 내용`)
            t.near(await mid(".kui-line-side"), a, 0.5, `${d} 오른쪽`)
          }
          t.eq(
            await css(t, line("cart", "p1"), "borderTopColor"),
            await t.token(line("cart", "p1"), "border"),
            "테두리 border"
          )
        },
      "삭제 → 목록 위 알림 줄 · 다음 항목의 삭제로 포커스 · 실행 취소하면 같은 위치 · 살린 항목의 삭제로(UC-42-2-02 · 03 · 05 30-15)":
        async (t) => {
          await t.open()
          await hydrated(t, del("cart", N.p2))
          await t.page.locator(del("cart", N.p2)).click()
          await t.page.waitForFunction(
            (n) =>
              document.activeElement?.getAttribute("aria-label") ===
              `『${n}』 삭제`,
            N.p3
          )
          t.eq(
            await said(t, "cart"),
            `『${N.p2}』 상품을 삭제했습니다.`,
            "알림 글"
          )
          const notice = await t.rect('[data-testid="cart"] .kui-lines-notice')
          t.ok(
            notice.bottom <= (await t.rect(line("cart", "p1"))).y + 0.5,
            "알림은 목록 위"
          )
          t.eq(await t.$("@cart-calls").textContent(), "1/0", "onRemove 한 번")
          await t.page.locator('[data-testid="cart"] [data-line-undo]').click()
          await t.page.waitForFunction(
            (n) =>
              document.activeElement?.getAttribute("aria-label") ===
              `『${n}』 삭제`,
            N.p2
          )
          t.eq(
            await t.page
              .locator('[data-testid="cart"] [data-line]')
              .evaluateAll((a) => a.map((e) => e.dataset.line)),
            ["p1", "p2", "p3", "p4"],
            "같은 위치"
          )
          t.eq(await t.$("@cart-calls").textContent(), "1/1", "onUndo 한 번")
          t.eq(await said(t, "cart"), "복원했습니다", "복원을 읽음")
          t.eq(
            await t.page
              .locator('[data-testid="cart"] [data-line-undo]')
              .count(),
            0,
            "알림 걷힘"
          )
        },
      "마지막 항목은 앞 항목의 삭제로 · 다 지우면 실행 취소로(UC-42-2-03)":
        async (t) => {
          await t.open()
          await hydrated(t, del("w-640", "대형 묶음"))
          await t.page.locator(del("w-640", "대형 묶음")).click()
          await t.page.waitForFunction(() =>
            /BIG-1|『온누리/.test(
              document.activeElement?.getAttribute("aria-label") ?? ""
            )
          )
          await t.page.keyboard.press("Enter")
          await t.page.waitForFunction(() =>
            document.activeElement?.hasAttribute("data-line-undo")
          )
          t.ok(
            await t.page
              .locator('[data-testid="w-640"] .kui-empty')
              .isVisible(),
            "빈 화면"
          )
        },
      "이름 · 금액 앞 숨은 글 · 저장 실패 alert · 맞춤 안내는 polite(UC-42-2-04)":
        async (t) => {
          await t.open()
          t.eq(await t.page.locator(del("cart", N.p1)).count(), 1, "삭제 이름")
          // 「금액」 뒤 띄움은 .kui-sr-only의 ::after 공백이 맡는다 — 글 마디에 공백을 두면 NVDA가 버림(결정 177)
          t.eq(
            await t.page
              .locator(`${line("cart", "p1")} .kui-line-amount > .kui-sr-only`)
              .textContent(),
            "금액",
            "금액"
          )
          t.eq(
            await t.page
              .locator(`${line("cart", "p1")} .kui-line-adjusted`)
              .getAttribute("aria-live"),
            "polite",
            "맞춤 안내"
          )
          t.eq(
            await t.page
              .locator('[data-testid="cart"] [role="status"] button')
              .count(),
            0,
            "status 안에 버튼 없음"
          )
        },
      "저장 중 — 수량은 읽기 전용 · 삭제는 aria-disabled(흐리지 않음 · 포커스 유지) · 보낸 값 = 보이는 값(UC-42-2-06 · 05 30-16)":
        async (t) => {
          // 데모의 저장 흉내 0.4초(setTimeout) — 쥔 시계로. 읽기 · 클릭이 저장 안에 드는지를 실제 시간에 맡기면 부하에서 저장이 먼저 끝나 삭제가 나간다
          await t.openHeld()
          const plus = `${line("cart", "p1")} [aria-label="『${N.p1}』 수량 늘리기"]`
          await hydrated(t, plus)
          await t.page.locator(del("cart", N.p3)).focus()
          await t.page.locator(plus).click()
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="cart-sent"]')
                .textContent === "3"
          )
          const d = del("cart", N.p3)
          t.eq(
            await t.page.locator(d).getAttribute("aria-disabled"),
            "true",
            "aria-disabled"
          )
          t.eq(await css(t, d, "opacity"), "1", "흐리지 않음")
          t.eq(
            await t.page.locator(d).getAttribute("disabled"),
            null,
            "비활성이 아님(포커스를 지킴)"
          )
          await t.page.locator(d).focus()
          t.eq(await focusedLabel(t), `『${N.p3}』 삭제`, "포커스가 머묾")
          await t.page.locator(d).click({ force: true })
          t.eq(
            await t.$("@cart-calls").textContent(),
            "0/0",
            "눌러도 나가지 않음"
          )
          t.eq(
            await css(t, line("cart", "p1"), "opacity"),
            "1",
            "항목도 흐리지 않음"
          )
          await t.tick(400)
          await t.page.waitForFunction(
            () =>
              !document.querySelector(
                '[data-testid="cart"] [aria-disabled="true"][data-line-remove]'
              )
          )
          t.eq(
            await t.page
              .locator(`${line("cart", "p1")} input`)
              .first()
              .inputValue(),
            "3",
            "보낸 값 = 보이는 값"
          )
        },
      "수량 Enter는 폼을 제출하지 않음 · 저장 실패 → 다시 시도 → 성공(UC-42-2-05 · 07)":
        async (t) => {
          await t.open()
          const input = t.page.locator(`${line("cart", "p1")} input`).first()
          await hydrated(t, `${line("cart", "p1")} input`)
          await input.fill("999")
          await input.press("Enter")
          await t.page.locator(`${line("cart", "p1")} [role="alert"]`).waitFor()
          t.eq(await t.$("@submits").textContent(), "0", "폼 제출 0")
          t.eq(
            await t.page.locator(line("cart", "p1")).getAttribute("data-bad"),
            "",
            "실패 항목 테두리"
          )
          await t.page
            .locator(`${line("cart", "p1")}`)
            .getByRole("button", { name: "다시 시도" })
            .click()
          await t.page.waitForFunction(() =>
            document
              .querySelector('[data-testid="cart-sent"]')
              .textContent.endsWith("999,998")
          )
          await t.page
            .locator(`${line("cart", "p1")} [role="alert"]`)
            .waitFor({ state: "detached" })
        },
      "삭제 실패 — 항목이 남고 실패 항목(UC-42-2-08 · 05 30-17)": async (t) => {
        await t.open()
        await hydrated(t, del("fail", N.p1))
        await t.page.locator(del("fail", N.p1)).click()
        await t.page.locator(`${line("fail", "p1")} [role="alert"]`).waitFor()
        t.eq(
          await t.page
            .locator(`${line("fail", "p1")} [role="alert"]`)
            .textContent(),
          "삭제하지 못했습니다",
          "실패 글"
        )
        t.eq(
          await t.page.locator('[data-testid="fail"] [data-line-undo]').count(),
          0,
          "알림 줄 없음"
        )
      },
      "주의 · 막힘 — 아이콘과 글 · 막힌 항목 테두리 danger 40%(UC-42-2-09)":
        async (t) => {
          await t.open({ theme: "web" })
          t.eq(
            await t.page
              .locator(
                `${line("cart", "p2")} .kui-line-notice svg[data-kind="warning"]`
              )
              .count(),
            1,
            "느낌표"
          )
          t.eq(
            await t.page
              .locator(
                `${line("cart", "p4")} .kui-line-notice svg[data-kind="danger"]`
              )
              .count(),
            1,
            "×"
          )
          const good = await css(t, line("cart", "p1"), "borderTopColor")
          const bad = await css(t, line("cart", "p4"), "borderTopColor")
          t.ok(good !== bad, `막힌 항목 테두리 ${bad}`)
        },
      "640 · 639 — 오른쪽 그룹은 아래 한 줄 · 금액 오른쪽 끝 · 수량 필드 너비 그대로 · 375 · 360 넘침 0(UC-42-2-10)":
        async (t) => {
          await t.open()
          const q640 = (await t.rect(`${line("w-640", "b1")} .kui-qty`)).w
          const q639 = (await t.rect(`${line("w-639", "b1")} .kui-qty`)).w
          t.eq(q639, q640, "수량 필드 너비")
          t.eq(
            await t.page
              .locator(`${line("w-639", "b1")} input`)
              .first()
              .inputValue(),
            "99,999",
            "다섯 자리"
          )
          const side = await t.rect(`${line("w-639", "b1")} .kui-line-side`)
          const info = await t.rect(`${line("w-639", "b1")} .kui-line-info`)
          t.ok(side.y >= info.bottom - 0.5, "아래 한 줄")
          for (const w of ["w-639", "w-375", "w-360"]) {
            const box = await t.rect(`${line(w, "b2")}`)
            const amt = await t.rect(`${line(w, "b2")} .kui-line-amount`)
            t.near(
              amt.right,
              box.right -
                (await t.page
                  .locator(line(w, "b2"))
                  .evaluate(
                    (e) => parseFloat(getComputedStyle(e).paddingRight) + 1
                  )),
              0.6,
              `${w} 금액 오른쪽 끝`
            )
            t.ok(amt.right <= box.right, `${w} 넘침`)
          }
          for (const w of [375, 360]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            t.eq(await t.overflow(), 0, `${w}`)
          }
        },
      "항목 0개 · 인쇄에서 삭제 숨김(UC-42-2-13 · 05 30-18)": async (t) => {
        await t.open()
        t.eq(
          await t.page
            .locator('[data-testid="empty"] .kui-empty-title')
            .textContent(),
          "장바구니가 비었습니다",
          "빈 화면"
        )
        await t.page.emulateMedia({ media: "print" })
        t.eq(
          await css(t, `${line("cart", "p1")} .kui-line-remove`, "display"),
          "none",
          "삭제 감춤"
        )
        t.eq(
          await css(t, `${line("cart", "p1")} input`, "borderTopWidth"),
          "0px",
          "수량은 글로"
        )
      },
    },
  },
]
