// 43 UndoList — 명세 30의 43 테스트 · 05 30-3 · 30-15 · 30-19 · 30-20 · UC-43
import { hydrated } from "../overlay-lib.mjs"
import { WAIT_MS } from "../lib.mjs"

const item = (id, i) =>
  `[data-testid="${id}"] .kui-undo-item:nth-child(${i + 1})`
const del = (id, label) =>
  `[data-testid="${id}"] [aria-label="『${label}』 삭제"]`
const undoBtn = (id, label) =>
  `[data-testid="${id}"] [aria-label="『${label}』 실행 취소"]`
const focusedLabel = (t) =>
  t.page.evaluate(() => document.activeElement?.getAttribute("aria-label"))
const status = (t, id) =>
  t.page.locator(`[data-testid="${id}"] > [role="status"]`).textContent()

export default [
  {
    slug: "undo-list",
    tests: {
      "삭제 — 묻지 않고 그 자리에 글과 실행 취소 · onRemove 한 번 · 포커스는 그 실행 취소(UC-43-01 · 05 30-19)":
        async (t) => {
          // 0.5초 막음은 performance.now로 측정한다(UndoList.tsx) — 쥔 시계로. 실제 시간이면 부하에서 두 클릭 사이가 0.5초를 넘어
          // 두 번째 클릭이 같은 위치에 생긴 실행 취소를 눌렀다(DOUBLE_GAP=600 옛 패턴 30초 멈춤)
          await t.openHeld()
          await hydrated(t, del("list", "친환경 완충재"))
          const y = (await t.rect(item("list", 1))).y
          await t.dbl(t.page.locator(del("list", "친환경 완충재")))
          await t.page.locator(undoBtn("list", "친환경 완충재")).waitFor()
          t.eq((await t.rect(item("list", 1))).y, y, "같은 위치")
          t.eq(
            await t.page
              .locator(`${item("list", 1)} .kui-undo-text`)
              .textContent(),
            "『친환경 완충재』 항목을 삭제했습니다.",
            "글"
          )
          t.eq(await t.$("@list-removed").textContent(), "u1", "onRemove 한 번")
          t.eq(await focusedLabel(t), "『친환경 완충재』 실행 취소", "포커스")
          t.eq(
            await status(t, "list"),
            "『친환경 완충재』 항목을 삭제했습니다.",
            "읽는 글(role=status · 버튼은 그 밖)"
          )
          t.eq(
            await t.page
              .locator('[data-testid="list"] [role="status"] button')
              .count(),
            0,
            "status 안에 버튼 없음"
          )
          t.eq(
            await t.page.locator('[data-slot="toast"]').count(),
            0,
            "토스트 아님"
          )
          t.eq(
            await t.page
              .locator(`${item("list", 1)}`)
              .evaluate((e) => getComputedStyle(e).backgroundColor),
            await t.token(item("list", 1), "surface-secondary"),
            "알림 바탕"
          )
        },
      "실행 취소 — 같은 위치 · onUndo 한 번 · 「복원했습니다」 · 포커스는 살린 항목의 삭제(UC-43-02 · 05 30-15)":
        async (t) => {
          // 0.5초 막음은 performance.now로 측정한다 — 쥔 시계로(두 번 클릭 사이가 부하에서 0.5초를 넘으면 두 번째 클릭이 다시 지운다)
          await t.openHeld()
          await hydrated(t, del("list", "친환경 완충재"))
          await t.page.locator(del("list", "친환경 완충재")).click()
          // 0.5초 안의 클릭은 삭제의 두 번째 클릭으로 버린다
          await t.tick(600)
          await t.dbl(t.page.locator(undoBtn("list", "친환경 완충재")))
          await t.page.locator(del("list", "친환경 완충재")).waitFor()
          t.eq(await t.$("@list-undone").textContent(), "u1", "onUndo 한 번")
          t.eq(
            await t.page
              .locator(
                '[data-testid="list"] .kui-undo-content [data-item-name]'
              )
              .allTextContents(),
            ["이중골 택배 박스", "친환경 완충재", "냉동 아이스팩"],
            "차례 그대로"
          )
          await t.page.waitForFunction(
            () =>
              document.activeElement?.getAttribute("aria-label") ===
              "『친환경 완충재』 삭제"
          )
          t.eq(await status(t, "list"), "복원했습니다", "한 번 읽음")
        },
      "둘을 연달아 — 항목마다 따로 남고 다음 삭제가 앞 것을 지우지 않음 · 둘 다 복원(UC-43-03 · 05 30-19)":
        async (t) => {
          await t.open()
          await hydrated(t, del("list", "이중골 택배 박스"))
          await t.page.locator(del("list", "이중골 택배 박스")).click()
          await t.page.locator(del("list", "냉동 아이스팩")).click()
          t.eq(
            await t.page.locator('[data-testid="list"] [data-gone]').count(),
            2,
            "둘 다 남음"
          )
          await t.wait(600)
          await t.page.locator(undoBtn("list", "이중골 택배 박스")).click()
          await t.page.locator(del("list", "이중골 택배 박스")).waitFor()
          t.eq(
            await t.page.locator('[data-testid="list"] [data-gone]').count(),
            1,
            "나머지 그대로"
          )
        },
      "키보드 — Tab · Enter로 삭제 · 실행 취소, 끝까지 지워도 그 자리 글이 남아 empty는 안 나옴(UC-43-04 · 09)":
        async (t) => {
          await t.open()
          await hydrated(t, del("list", "이중골 택배 박스"))
          for (const n of [
            "이중골 택배 박스",
            "친환경 완충재",
            "냉동 아이스팩",
          ]) {
            await t.page.locator(del("list", n)).focus()
            await t.page.keyboard.press("Enter")
            await t.page.waitForFunction(
              (l) =>
                document.activeElement?.getAttribute("aria-label") ===
                `『${l}』 실행 취소`,
              n
            )
          }
          t.eq(
            await t.page.locator('[data-testid="list"] .kui-empty').count(),
            0,
            "empty 없음"
          )
          await t.wait(600)
          await t.page.keyboard.press("Enter")
          await t.page.waitForFunction(
            () =>
              document.activeElement?.getAttribute("aria-label") ===
              "『냉동 아이스팩』 삭제"
          )
        },
      "오래 기다려도 실행 취소가 남음(UC-43-06 — 시간 제한 없음)": async (
        t
      ) => {
        await t.open()
        await hydrated(t, del("one", "하나뿐인 상품"))
        await t.page.locator(del("one", "하나뿐인 상품")).click()
        await t.wait(6000)
        t.ok(
          await t.page.locator(undoBtn("one", "하나뿐인 상품")).isVisible(),
          "남음"
        )
      },
      "서버가 거절하면 되살아나고 포커스는 그 항목의 삭제(UC-43-08)": async (
        t
      ) => {
        await t.open()
        await hydrated(t, del("refuse", "거절되는 상품"))
        await t.page.locator(del("refuse", "거절되는 상품")).click()
        await t.page
          .locator(del("refuse", "거절되는 상품"))
          .waitFor({ timeout: WAIT_MS })
        await t.page.waitForFunction(
          () =>
            document.activeElement?.getAttribute("aria-label") ===
            "『거절되는 상품』 삭제"
        )
        t.eq(
          await t.page.locator('[data-testid="refuse"] [data-gone]').count(),
          0,
          "글 없음"
        )
      },
      "처음부터 0개는 empty · 이름 · 크기(UC-43-05 · 09 · 11)": async (t) => {
        for (const [d, h] of [
          ["compact", 32],
          ["regular", 40],
          ["roomy", 48],
        ]) {
          await t.open({ density: d })
          t.eq(
            Math.round((await t.rect(del("list", "친환경 완충재"))).h),
            h,
            `${d} 버튼 높이`
          )
        }
        t.eq(
          await t.page
            .locator('[data-testid="empty"] .kui-empty-title')
            .textContent(),
          "저장한 상품이 없습니다",
          "empty"
        )
        t.ok(
          /list "저장한 상품"/.test(
            await t.page.locator('[data-testid="list"]').ariaSnapshot()
          ),
          "목록 이름"
        )
        const b = del("list", "친환경 완충재")
        t.eq(
          await t.page.locator(b).evaluate((e) => getComputedStyle(e).color),
          await t.token(b, "muted"),
          "평소 muted"
        )
        await t.page.locator(b).hover()
        await t.wait(150)
        t.eq(
          await t.page.locator(b).evaluate((e) => getComputedStyle(e).color),
          await t.token(b, "foreground"),
          "올림 foreground"
        )
      },
      "grid — 셀 아래 버튼 · 360 · 320 넘침 0(UC-43-10)": async (t) => {
        await t.open()
        const c = await t.rect(`${item("grid", 0)} .kui-undo-content`)
        const b = await t.rect(del("grid", "이중골 택배 박스"))
        t.ok(b.y >= c.bottom - 0.5, "버튼은 셀 아래")
        await t.page.locator(del("grid", "이중골 택배 박스")).click()
        await t.page.locator(undoBtn("grid", "이중골 택배 박스")).waitFor()
        t.eq(
          await t.page.locator(`${item("grid", 0)}`).getAttribute("data-gone"),
          "",
          "grid도 그 셀 위치"
        )
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w}`)
        }
      },
      "인쇄에서 삭제 버튼 감춤(05 30-18)": async (t) => {
        await t.open()
        await t.page.emulateMedia({ media: "print" })
        t.eq(
          await t.page
            .locator('[data-testid="list"] .kui-undo-remove')
            .first()
            .evaluate((e) => getComputedStyle(e).display),
          "none",
          "감춤"
        )
      },
    },
  },
]
