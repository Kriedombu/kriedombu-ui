// 18-2 DateRangePicker — 범위 한 칸(필터 바 · 툴바). 버튼 → 창[미리 정한 범위 · 입력 · 범위 달력] + 취소 · 적용
import { axeViolations } from "../axe.mjs"
import { WAIT_MS } from "../lib.mjs"
import { focusIs, settle } from "../overlay-lib.mjs"

/** 서울 2026.12.07 10시 — 미리 정한 범위 · 오늘이 데모와 같은 날 */
const T0 = new Date("2026-12-07T01:00:00Z")
const PANEL = '[data-slot="date-range-picker-panel"]'
const panel = (t) => t.page.locator(PANEL)
/** 창이 닫히는 모션까지 끝나 문서에서 빠질 때까지 */
const closed = (t) =>
  panel(t).first().waitFor({ state: "detached", timeout: WAIT_MS })
const open = async (t, id) => {
  await t.$(`@${id}`).click()
  await panel(t).waitFor()
  // 들어오는 모션이 끝나고 창이 제자리에 멈출 때까지
  await settle(t)
  await t.still(PANEL)
}
const value = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-filter-pick-value`)
const titles = (t) =>
  panel(t).locator(".kui-range-month-title").allTextContents()
/** 달의 날 칸 — 칸 안에 글 span이 하나 더 있어 :text-is(가장 안쪽 요소)는 칸에 닿지 않는다 */
const day = (t, month, text) =>
  panel(t)
    .locator(".kui-range-month")
    .nth(month)
    .locator('.kui-range-cell:not([data-outside-month="true"])')
    .filter({ hasText: new RegExp(`^${text}$`) })
const ends = (t) =>
  panel(t)
    .locator(
      '.kui-range-cell:is([data-selection-start="true"], [data-selection-end="true"])'
    )
    .allTextContents()
/** 창 안 입력 필드에 보이는 글 */
const shown = (t) =>
  panel(t)
    .locator('[data-slot="date-field"]')
    .evaluateAll((x) =>
      x.map((f) =>
        [...f.querySelectorAll(".kui-date-segment, .kui-date-literal")]
          .map((y) => y.textContent)
          .join("")
      )
    )
const typeFrom = async (t, digits) => {
  await panel(t)
    .locator('[data-slot="date-field"]')
    .first()
    .locator(".kui-date-segment")
    .first()
    .focus()
  await t.type(digits, { delay: 10 })
}
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
const error = (t) =>
  panel(t).locator('.kui-field-note[data-kind="error"]').allTextContents()

export default {
  slug: "date-range-picker",
  tests: {
    "미리 정한 범위를 고르고 적용 — 창 안에서는 알리지 않음 · 적용하면 한 번 · 버튼 안 작은 칸에 이름 · 포커스는 버튼으로":
      async (t) => {
        await t.page.clock.setFixedTime(T0)
        await t.open()
        t.eq(await value(t, "drp").count(), 0, "처음엔 값 칸 없음")
        await open(t, "drp")
        t.ok(
          await t.page.evaluate(() =>
            Boolean(
              document.activeElement?.closest(
                '[data-slot="date-range-presets"]'
              )
            )
          ),
          "열면 미리 정한 범위에 포커스"
        )
        t.eq(await titles(t), ["2026년 12월", "2027년 1월"], "넓으면 두 달")
        await panel(t).getByRole("option", { name: "최근 7일" }).click()
        t.eq(await ends(t), ["1", "7"], "달력 시작 · 끝")
        t.eq(await shown(t), ["2026.12.01", "2026.12.07"], "입력")
        t.eq(await t.$("@drp-calls").textContent(), "0", "고르는 동안 알림 0")
        await panel(t).locator('[data-range="apply"]').click()
        await closed(t)
        t.eq(
          await t.$("@drp-out").textContent(),
          '{"from":"2026-12-01","to":"2026-12-07"}',
          "적용한 값"
        )
        t.eq(await t.$("@drp-calls").textContent(), "1", "알림 한 번")
        t.eq(await value(t, "drp").textContent(), "최근 7일", "버튼 안 이름")
        await focusIs(t, "drp", "포커스는 버튼")
        t.eq(
          await t.page
            .getByRole("button", { name: "기간 최근 7일", exact: true })
            .and(t.page.getByTestId("drp"))
            .count(),
          1,
          "버튼 이름에 고른 범위(APG)"
        )
      },
    "취소 · Esc — 고른 것을 버리고 닫음 · 알림 0 · 포커스는 버튼 · 다시 열면 적용한 값부터":
      async (t) => {
        await t.page.clock.setFixedTime(T0)
        await t.open()
        await open(t, "drp")
        await panel(t).getByRole("option", { name: "어제" }).click()
        await panel(t).locator('[data-range="cancel"]').click()
        await closed(t)
        t.eq(await t.$("@drp-calls").textContent(), "0", "취소 알림 0")
        await focusIs(t, "drp", "취소 뒤 포커스")
        await open(t, "drp")
        t.eq(await ends(t), [], "다시 열면 고른 것 없음")
        await panel(t).getByRole("option", { name: "오늘" }).click()
        await t.page.keyboard.press("Escape")
        await closed(t)
        t.eq(await t.$("@drp-calls").textContent(), "0", "Esc 알림 0")
        await focusIs(t, "drp", "Esc 뒤 포커스")
        t.eq(await value(t, "drp").count(), 0, "값 칸 없음 그대로")
      },
    "입력 · 달력 — 한쪽만이면 오류 · 달력에서 두 날 · 앞뒤가 바뀌면 오류 · 오류면 창을 닫지 않음":
      async (t) => {
        await t.page.clock.setFixedTime(T0)
        await t.open()
        await open(t, "drp")
        await typeFrom(t, "20261203")
        await panel(t).locator('[data-range="apply"]').click()
        t.eq(
          await error(t),
          ["시작일과 종료일을 모두 입력해 주십시오"],
          "한쪽만"
        )
        t.eq(await panel(t).count(), 1, "닫지 않음")
        await day(t, 0, "10").click()
        await day(t, 0, "15").click()
        t.eq(await shown(t), ["2026.12.10", "2026.12.15"], "달력 두 날 → 입력")
        t.eq(await error(t), [], "고르면 오류 지움")
        await panel(t).locator('[data-range="apply"]').click()
        await closed(t)
        t.eq(
          await value(t, "drp").textContent(),
          "2026.12.10 - 2026.12.15",
          "버튼 안 기간(하이픈)"
        )
        await open(t, "drp")
        t.eq(await ends(t), ["10", "15"], "다시 열면 적용한 기간")
        await typeFrom(t, "20261220")
        await panel(t).locator('[data-range="apply"]').click()
        t.eq(await error(t), ["시작일이 종료일보다 늦습니다."], "앞뒤 바뀜")
        t.eq(await t.$("@drp-calls").textContent(), "1", "오류면 알림 그대로")
      },
    "미리 정한 범위 없음 · 처음 값 · 고를 수 있는 기간 · 해제 · 비활성": async (
      t
    ) => {
      await t.page.clock.setFixedTime(T0)
      await t.open()
      t.eq(
        await value(t, "drp-plain").textContent(),
        "2026.11.01 - 2026.11.30",
        "처음 값"
      )
      t.eq(
        await value(t, "drp-preset").textContent(),
        "최근 7일",
        "미리 정한 이름"
      )
      t.ok(await t.$("@drp-off").isDisabled(), "비활성")
      await open(t, "drp-plain")
      t.eq(
        await panel(t).locator('[data-slot="date-range-presets"]').count(),
        0,
        "목록 없음"
      )
      // 목록이 없으면 창은 달 둘 너비 + 안쪽 여백 — 두 칸을 걸친 액션이 빈 둘째 칸을 키우지 않는다(746 → 568)
      const main = await t.size(`${PANEL} .kui-range-main`, { frames: 3 })
      const pad = await panel(t)
        .locator(".kui-range-dialog")
        .evaluate((e) => parseFloat(getComputedStyle(e).paddingLeft))
      t.eq(
        Math.round((await t.size(`${PANEL} .kui-range-dialog`)).w),
        Math.round(main.w + 2 * pad),
        "창 너비 = 내용 + 여백"
      )
      t.eq((await titles(t))[0], "2026년 11월", "적용한 기간의 달부터")
      const prev = panel(t).locator('[slot="previous"]')
      await prev.click()
      t.eq((await titles(t))[0], "2026년 10월", "앞달")
      t.ok(await prev.isDisabled(), "기간(10월부터) 밖으로 못 감")
      await panel(t).locator('[data-range="clear"]').click()
      await closed(t)
      t.eq(await value(t, "drp-plain").count(), 0, "해제하면 값 칸 없음")
      await focusIs(t, "drp-plain", "포커스는 버튼")
    },
    "좁은 화면(400) — 미리 정한 범위는 선택 필드 · 달력 한 달 · 창이 화면 안":
      async (t) => {
        await t.page.clock.setFixedTime(T0)
        await t.page.setViewportSize({ width: 400, height: 800 })
        await t.open()
        await open(t, "drp")
        t.eq(await titles(t), ["2026년 12월"], "한 달")
        t.eq(
          await panel(t).locator('[data-range="presets"]').count(),
          1,
          "선택 필드"
        )
        const b = await t.rect(PANEL)
        t.ok(b.x >= 0 && b.right <= 400, `창이 화면 안 ${b.x} ${b.right}`)
        await panel(t).locator('[data-range="presets"] button').click()
        await t.page.getByRole("option", { name: "지난달" }).click()
        t.eq(await titles(t), ["2026년 11월"], "고른 범위의 달로")
        t.eq(await shown(t), ["2026.11.01", "2026.11.30"], "입력")
      },
    "필터 바 안 너비 — 점선 버튼 · DateRange fit은 필드 둘 × 140 + 「~」 한 줄 · 입력 상자 위끝이 검색 칸과 같음 · 열린 창 axe(라이트 · 다크)":
      async (t) => {
        await t.page.clock.setFixedTime(T0)
        for (const mode of ["light", "dark"]) {
          await t.open({ mode })
          t.eq(
            await t.css("@drp", "border-top-style"),
            "dashed",
            `${mode} 점선 버튼`
          )
          const [a, b] = await t.page
            .locator('[data-testid="fit"] [data-slot="date-field"]')
            .evaluateAll((x) =>
              x.map((y) => y.getBoundingClientRect().toJSON())
            )
          t.eq(Math.round((await t.rect("@fit")).w), 308, `${mode} fit 너비`)
          t.eq(a.y, b.y, `${mode} 한 줄`)
          t.eq(Math.round(b.x - a.right), 28, `${mode} 사이 8 + 「~」 12 + 8`)
          // 필터 바의 칸은 입력 상자 위끝이 한 줄 — 라벨 없는 검색 칸과 맞음(보이는 라벨은 숨기고 이름은 그대로)
          const tops = await t.page
            .locator(
              '[data-testid="fit-bar"] :is([data-slot="search-field"] .kui-box, [data-slot="date-field"] .kui-box)'
            )
            .evaluateAll((x) =>
              x.map((y) => Math.round(y.getBoundingClientRect().top))
            )
          t.eq(tops.length, 3, `${mode} 상자 셋`)
          t.eq(new Set(tops).size, 1, `${mode} 상자 위끝 한 줄 ${tops}`)
          t.eq(
            await t.page
              .locator('[data-testid="fit"] .kui-field-label')
              .count(),
            0,
            `${mode} 보이는 라벨 없음`
          )
          for (const name of ["시작일", "종료일"])
            t.eq(
              await t.page
                .locator('[data-testid="fit"]')
                .getByRole("group", { name, exact: true })
                .count(),
              1,
              `${mode} 이름 ${name}`
            )
          t.eq(
            await t.page
              .locator('[data-testid="fit"] .kui-date-range-sep')
              .evaluate((x) => [x.textContent, x.getAttribute("aria-hidden")]),
            ["~", "true"],
            `${mode} 사이 글 「~」 · 읽지 않음`
          )
          await open(t, "drp")
          t.eq(
            await axeViolations(t.page, { root: PANEL }),
            [],
            `${mode} 열린 창 axe`
          )
          await t.page.keyboard.press("Escape")
          await closed(t)
        }
      },
    "적용을 빠르게 두 번 — 알림 한 번(창이 닫히고 같은 값은 알리지 않음)":
      async (t) => {
        await t.page.clock.setFixedTime(T0)
        await t.open()
        await open(t, "drp")
        await panel(t).getByRole("option", { name: "최근 30일" }).click()
        // 시계무관: 두 번째 클릭이 닫히는 창의 적용에 닿든(같은 값 — 알리지 않음) 창 밖에 닿든 알림은 한 번
        await t.dbl(panel(t).locator('[data-range="apply"]'))
        await closed(t)
        t.eq(await t.$("@drp-calls").textContent(), "1", "알림 한 번")
        t.eq(await value(t, "drp").textContent(), "최근 30일", "값")
      },
    "자바스크립트 꺼짐 — 버튼은 하이드레이션 전 비활성 · 처음 값은 서버 HTML에 보임":
      noJs(async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML을 검사한다
        await t.page.goto(`${t.base}/parts/date-range-picker`, {
          waitUntil: "load",
        })
        for (const id of ["drp", "drp-plain", "drp-preset"])
          t.eq(await t.$(`@${id}`).getAttribute("disabled"), "", `${id} 비활성`)
        t.eq(
          await value(t, "drp-plain").textContent(),
          "2026.11.01 - 2026.11.30",
          "처음 값"
        )
      }),
  },
}
