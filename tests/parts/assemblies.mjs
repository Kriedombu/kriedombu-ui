// 매출r · 통계r — 컴포지션(명세 30의 매출r · 통계r 테스트 케이스 · 05 30-36 · 30-37 · 30-38 · 30-39 · UC-매출r · UC-통계r)
import { hydrated } from "../overlay-lib.mjs"

const css = (t, s, p) =>
  t.page
    .locator(s)
    .first()
    .evaluate((e, q) => getComputedStyle(e)[q], p)
const cols = (t, id) =>
  t.page
    .locator(`[data-testid="${id}-grid"]`)
    .evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length)
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })

export default [
  {
    slug: "sales",
    tests: {
      "섹션 둘 — 제목 --x 600 · 큰 값 --t 600 고른 너비 · 이름 - 값 lined 왼쪽 정렬(UC-매출r-01)":
        async (t) => {
          for (const [d, size] of [
            ["compact", "20px"],
            ["regular", "24px"],
            ["roomy", "28px"],
          ]) {
            await t.open({ density: d })
            t.eq(
              await css(t, '[data-testid="sales-today-net"]', "fontSize"),
              size,
              `${d} 큰 값`
            )
          }
          t.eq(
            await css(t, '[data-testid="sales-today-net"]', "fontWeight"),
            "600",
            "600"
          )
          t.eq(
            await css(
              t,
              '[data-testid="sales-today-net"]',
              "fontVariantNumeric"
            ),
            "tabular-nums",
            "고른 너비"
          )
          t.eq(
            await css(t, '[data-testid="sales-today"] h4', "fontWeight"),
            "600",
            "제목 600"
          )
          t.eq(
            await t.page
              .locator('[data-testid="sales-today-list"]')
              .getAttribute("data-variant"),
            "auto",
            "auto"
          )
          t.eq(
            await css(t, '[data-testid="sales-today-list"]', "borderTopWidth"),
            "0px",
            "패널 안 lined"
          )
          t.eq(
            await css(t, '[data-testid="sales-today-list"] dd', "textAlign"),
            "start",
            "왼쪽 정렬"
          )
        },
      "영역 이름은 제목 · id에 빈칸 없음 · 「−」가 글로 읽힘(UC-매출r-02)":
        async (t) => {
          await t.open()
          const snap = await t.page
            .locator('[data-testid="sales"]')
            .ariaSnapshot()
          t.ok(
            /region "오늘"/.test(snap) && /region "이번 달"/.test(snap),
            "영역 이름"
          )
          const ids = await t.page
            .locator('[data-testid="sales"] [id]')
            .evaluateAll((a) => a.map((e) => e.id))
          t.ok(
            ids.every((i) => !/\s/.test(i)),
            "빈칸 없는 id"
          )
          t.ok(/− 120,000원/.test(snap), "환불 −")
        },
      "패널 안쪽 640은 두 열 · 639는 한 열 · 360 넘침 0 · 섹션 사이 --sec(UC-매출r-03)":
        async (t) => {
          await t.open()
          t.eq(await cols(t, "w-666"), 2, "640 두 열")
          t.eq(await cols(t, "w-665"), 1, "639 한 열")
          t.eq(
            await css(t, '[data-testid="w-666-grid"]', "columnGap"),
            "24px",
            "섹션 사이 --sec"
          )
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ density: "roomy" })
            t.eq(await t.overflow(), 0, `${w}`)
          }
        },
      "0원은 0 · 모르는 값은 —(UC-매출r-04)": async (t) => {
        await t.open()
        t.ok(
          (
            await t.page.locator('[data-testid="zero-today-net"]').textContent()
          ).startsWith("0원"),
          "0원"
        )
        t.ok(
          (
            await t.page.locator('[data-testid="zero-month-net"]').textContent()
          ).startsWith("—"),
          "—"
        )
        // 모르는 값은 EmptyValue — 「값 없음」으로 읽힘(결정 183)
        t.eq(
          await t.page
            .locator(
              '[data-testid="zero-month-net"] [data-slot="empty-value"] .kui-sr-only'
            )
            .textContent(),
          "값 없음",
          "읽는 글"
        )
      },
      "불러오는 중은 스켈레톤 · 한 섹션만 실패하면 그 섹션만 68(UC-매출r-05 · 05 30-36)":
        async (t) => {
          await t.open()
          t.eq(
            await t.page
              .locator('[data-testid="loading"] [data-slot="skeleton-group"]')
              .count(),
            2,
            "스켈레톤 둘"
          )
          t.ok(
            await t.page
              .locator('[data-testid="partial-today-net"]')
              .isVisible(),
            "오늘은 그대로"
          )
          t.eq(
            await t.page
              .locator(
                '[data-testid="partial-month"] [data-slot="error-state"]'
              )
              .count(),
            1,
            "이번 달만 오류"
          )
        },
      "자바스크립트 끔 — 값이 있음(UC-매출r-06)": noJs(async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/sales`, { waitUntil: "load" })
        t.ok(
          (
            await t.page
              .locator('[data-testid="sales-month-net"]')
              .textContent()
          ).startsWith("48,200,000,000원"),
          "값"
        )
      }),
    },
  },
  {
    slug: "stats-toolbar",
    tests: {
      "단위 링크 — 지금 단위 accent-soft + accent + 600 · aria-current · 바꾸면 기간이 첫 값(주소에서 뺌) · 너비 변화 0(UC-통계r-01 · 02)":
        async (t) => {
          await t.open({ period: "30" })
          const units = '[data-testid="units"]'
          await hydrated(t, `${units} a`)
          const cur = `${units} a[aria-current="page"]`
          t.eq(await t.page.locator(cur).textContent(), "일", "지금 일")
          const w = (await t.rect(`${units} a >> nth=1`)).w
          await t.page.locator(`${units} a >> nth=1`).click()
          await t.page.waitForURL(/unit=week/)
          t.ok(!new URL(t.page.url()).searchParams.has("period"), "기간 풀림")
          t.eq(
            (await t.rect(`${units} a >> nth=1`)).w,
            w,
            "굵어져도 너비 그대로"
          )
          t.eq(await css(t, cur, "fontWeight"), "600", "600")
          t.ok(
            /group "통계 도구"/.test(
              await t.page.locator('[data-testid="toolbar"]').ariaSnapshot()
            ),
            "툴바 이름(group — nav 안 nav 없음)"
          )
          t.eq(
            await t.page.locator('[data-testid="range"]').textContent(),
            "2026.11.19 - 2026.11.25",
            "범위 글 하이픈"
          )
        },
      "기간은 36 필터 버튼(해제 없음) — 이름 · 값 칸 · 패널에 해제 줄 없음 · 같은 기간을 다시 고르면 그대로 · 다른 기간은 주소(UC-통계r-02)":
        async (t) => {
          await t.open()
          const trig = '[data-testid="period"] [data-slot="filter-pick"]'
          await hydrated(t, trig)
          t.ok(
            /button "기간 최근 7일"/.test(
              await t.page.locator(trig).ariaSnapshot()
            ),
            "이름"
          )
          await t.page.locator(trig).click()
          const dlg = t.page.getByRole("dialog", { name: "기간 필터" })
          await dlg.waitFor()
          t.eq(
            await dlg.locator(".kui-filter-pick-off").count(),
            0,
            "해제 줄 없음"
          )
          await dlg.getByRole("option", { name: "최근 7일" }).click()
          await dlg.waitFor({ state: "detached" })
          await t.wait(300)
          t.ok(!/period=/.test(t.page.url()), "그대로")
          t.eq(
            await t.page
              .locator(`${trig} .kui-filter-pick-value`)
              .textContent(),
            "최근 7일",
            "값 그대로"
          )
          await t.page.locator(trig).click()
          await t.page
            .getByRole("dialog", { name: "기간 필터" })
            .getByRole("option", { name: "최근 30일" })
            .click()
          await t.page.waitForURL(/period=30/)
          await t.page.waitForFunction(
            (s) =>
              document.querySelector(`${s} .kui-filter-pick-value`)
                ?.textContent === "최근 30일",
            trig
          )
        },
      "직접 입력 — 열고 적용하면 닫히고 포커스는 기간 버튼 · 범위 글 · 같은 날 하루도(UC-통계r-03)":
        async (t) => {
          await t.open()
          const trig = '[data-testid="period"] button'
          await hydrated(t, trig)
          await t.page.locator(trig).click()
          await t.page.getByRole("option", { name: "직접 입력" }).click()
          await t.page.locator('[data-testid="custom"]').waitFor()
          t.ok(
            /form "기간 직접 입력"/.test(
              await t.page.locator('[data-testid="custom"]').ariaSnapshot()
            ),
            "폼 이름"
          )
          await t.page
            .locator(
              '[data-testid="custom"] [data-slot="date-field"] [role="spinbutton"]'
            )
            .first()
            .focus()
          await t.type("20261125")
          await t.page.locator('[data-testid="apply"]').click()
          await t.page.waitForURL(/period=custom/)
          await t.page
            .locator('[data-testid="custom"]')
            .waitFor({ state: "detached" })
          await t.page.waitForFunction(() =>
            document.activeElement?.closest('[data-testid="period"]')
          )
          t.eq(
            await t.page.locator('[data-testid="range"]').textContent(),
            "2026.11.25 - 2026.11.25",
            "같은 날 하루"
          )
        },
      "검사 — 시작 > 끝 · 93일 · 끝 > 오늘은 적용 안 됨 · 한 줄 × + 글 role=alert · 날짜 필드에 이어짐 · 첫 날짜 필드 포커스 · 값 남음(UC-통계r-04 · 05 30-37)":
        async (t) => {
          await t.open()
          const trig = '[data-testid="period"] button'
          await hydrated(t, trig)
          await t.page.locator(trig).click()
          await t.page.getByRole("option", { name: "직접 입력" }).click()
          const seg = '[data-testid="custom"] [data-slot="date-field"]'
          await t.page.locator(seg).first().waitFor()
          const typeAt = async (i, v) => {
            await t.page
              .locator(seg)
              .nth(i)
              .locator('[role="spinbutton"]')
              .first()
              .focus()
            await t.type(v)
          }
          await typeAt(0, "20261126")
          await t.page.locator('[data-testid="apply"]').click()
          const alert = '[data-testid="custom"] [role="alert"]'
          await t.page.waitForFunction(
            (s) =>
              document.querySelector(s)?.textContent ===
              "시작일이 종료일보다 늦습니다.",
            alert
          )
          t.eq(
            await t.page.locator(`${alert} svg[data-kind="danger"]`).count(),
            1,
            "×"
          )
          await t.page.waitForFunction(
            () =>
              document.activeElement?.closest('[data-slot="date-field"]') ===
              document.querySelectorAll(
                '[data-testid="custom"] [data-slot="date-field"]'
              )[0]
          )
          t.ok(!/period=custom/.test(t.page.url()), "적용 안 됨")
          await typeAt(0, "20260801")
          await t.page.locator('[data-testid="apply"]').click()
          await t.page.waitForFunction(
            (s) =>
              /92일까지/.test(document.querySelector(s)?.textContent ?? ""),
            alert
          )
          await typeAt(0, "20261101")
          await typeAt(1, "20261130")
          await t.page.locator('[data-testid="apply"]').click()
          await t.page.waitForFunction(
            (s) =>
              /오늘까지/.test(document.querySelector(s)?.textContent ?? ""),
            alert
          )
          await t.page.waitForFunction(
            () =>
              document.activeElement?.closest('[data-slot="date-field"]') ===
              document.querySelectorAll(
                '[data-testid="custom"] [data-slot="date-field"]'
              )[1]
          )
          t.ok(
            (await t.page.locator(seg).nth(1).textContent()).includes("30"),
            "친 값이 남음"
          )
        },
      "Esc는 닫고 포커스는 기간 버튼 · 적용된 기간 그대로(UC-통계r-05)": async (
        t
      ) => {
        await t.open()
        const trig = '[data-testid="period"] button'
        await hydrated(t, trig)
        await t.page.locator(trig).click()
        await t.page.getByRole("option", { name: "직접 입력" }).click()
        await t.page
          .locator('[data-testid="custom"] [role="spinbutton"]')
          .first()
          .focus()
        await t.page.keyboard.press("Escape")
        await t.page
          .locator('[data-testid="custom"]')
          .waitFor({ state: "detached" })
        await t.page.waitForFunction(() =>
          document.activeElement?.closest('[data-testid="period"]')
        )
        t.eq(t.page.url().includes("period"), false, "기간 그대로")
      },
      "CSV — 지금 단위 · 기간이 실린 링크 버튼 · 시작 토스트 · 0.5초 안 두 번째는 버림(UC-통계r-06 · 05 30-38)":
        async (t) => {
          await t.open({ unit: "month", period: "24" })
          const a = '[data-testid="csv"]'
          await hydrated(t, a)
          t.ok(
            /unit=month&period=24/.test(
              await t.page.locator(a).getAttribute("href")
            ),
            "조건이 실림"
          )
          const dl = t.page.waitForEvent("download")
          // 0.5초 막음은 클릭 사건의 e.timeStamp(DownloadAnchor.tsx — 실제 시각 · 쥔 시계 밖)로 측정한다 — 두 클릭을 페이지 안 한 번에(사이 0)
          await t.page.locator(a).evaluate((x) => {
            x.click()
            x.click()
          })
          await dl
          await t.page.locator('[data-slot="toast"]').first().waitFor()
          t.eq(
            await t.page.locator('[data-slot="toast"]').count(),
            1,
            "시작 토스트 한 번"
          )
        },
      "높이 — 버튼 32 · 단위 칩 24(세 밀도 · 37 칩이 정렬 32 옆에 서는 것과 같음 · 결정 155) · 360에서 감기고 넘침 0(UC-통계r-08 · 05 30-39)":
        async (t) => {
          for (const d of ["compact", "regular", "roomy"]) {
            await t.open({ density: d })
            t.eq(
              Math.round((await t.rect('[data-testid="csv"]')).h),
              32,
              `${d} 내려받기`
            )
            t.eq(
              Math.round((await t.rect('[data-testid="period"] button')).h),
              32,
              `${d} 기간`
            )
            t.eq(
              Math.round((await t.rect('[data-testid="units"] a')).h),
              24,
              `${d} 단위`
            )
          }
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            t.eq(await t.overflow(), 0, `${w}`)
          }
        },
      "자바스크립트 끔 — 단위 링크 · 내려받기 링크는 이동(UC-통계r-09)": noJs(
        async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(`${t.base}/parts/stats-toolbar`, {
            waitUntil: "load",
          })
          await t.page.locator('[data-testid="units"] a >> nth=2').click()
          await t.page.waitForURL(/unit=month/)
        }
      ),
      "인쇄 — 툴바 없음(UC-통계r-11)": async (t) => {
        await t.open()
        await t.page.emulateMedia({ media: "print" })
        t.eq(
          await css(t, '[data-testid="units"]', "display"),
          "none",
          "단위 링크"
        )
      },
    },
  },
]
