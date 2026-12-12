// 117 ValueCompare — 명세 30의 117 테스트 줄 · 05 30-14 · 30-30 · 30-31 · UC-117
const css = (t, s, p) =>
  t.page
    .locator(s)
    .first()
    .evaluate((e, q) => getComputedStyle(e)[q], p)
const row = (id, i) => `[data-testid="${id}"] tbody tr:nth-child(${i + 1})`

export default [
  {
    slug: "value-compare",
    tests: {
      "머리 · 다름은 주의 배지(느낌표) + 오른쪽 600 · 같음은 무채(아이콘 없음) · 한쪽 없음 「—」 + 있는 값만 600(UC-117-01 · 04)":
        async (t) => {
          await t.open()
          t.eq(
            await t.page
              .locator('[data-testid="conflict"] thead th')
              .allTextContents()
              .then((a) => a.map((x) => x.replace(/다름같음한쪽에 없음$/, ""))),
            ["항목", "내 입력", "저장된 값", "비교"],
            "머리"
          )
          t.eq(
            await css(t, '[data-testid="conflict"] thead th', "fontWeight"),
            "500",
            "머리 500(05 30-30)"
          )
          t.eq(
            await css(t, '[data-testid="conflict"] thead th', "color"),
            await t.token('[data-testid="conflict"]', "muted"),
            "머리 muted"
          )
          t.eq(
            await css(
              t,
              `${row("conflict", 0)} td:nth-of-type(2)`,
              "fontWeight"
            ),
            "600",
            "오른쪽 600"
          )
          t.eq(
            await css(
              t,
              `${row("conflict", 0)} td:nth-of-type(1)`,
              "fontWeight"
            ),
            "400",
            "왼쪽 보통"
          )
          t.eq(
            await t.page
              .locator(`${row("conflict", 0)} [data-slot="status-badge"]`)
              .getAttribute("data-tone"),
            "warning",
            "주의 배지"
          )
          t.eq(
            await t.page
              .locator(`${row("conflict", 0)} [data-slot="status-badge"] svg`)
              .count(),
            1,
            "느낌표"
          )
          t.eq(
            await t.page
              .locator(`${row("conflict", 4)} [data-slot="status-badge"] svg`)
              .count(),
            0,
            "같음 아이콘 없음"
          )
          t.eq(
            await t.page
              .locator(
                `${row("conflict", 2)} td:nth-of-type(1) [aria-hidden="true"]`
              )
              .textContent(),
            // 보이는 「—」 — 빈 값은 EmptyValue(감춘 「값 없음」과 함께 · 결정 174 C6)
            "—",
            "없는 쪽 —"
          )
          t.eq(
            await css(
              t,
              `${row("conflict", 2)} td:nth-of-type(1)`,
              "fontWeight"
            ),
            "400",
            "「—」 보통"
          )
          t.eq(
            await css(
              t,
              `${row("conflict", 2)} td:nth-of-type(2)`,
              "fontWeight"
            ),
            "600",
            "있는 값 600"
          )
          t.eq(
            await css(
              t,
              `${row("conflict", 3)} td:nth-of-type(1)`,
              "fontWeight"
            ),
            "600",
            "왼쪽에만 있으면 왼쪽 600"
          )
          t.eq(
            await t.page
              .locator(`${row("conflict", 2)} .kui-badge-label`)
              .textContent(),
            "한쪽에 없음",
            "한쪽 없음 글"
          )
          t.eq(
            await css(t, `${row("conflict", 0)} td`, "borderBottomColor"),
            await t.token('[data-testid="conflict"]', "separator"),
            "줄 사이 separator"
          )
          t.eq(
            await css(t, `${row("conflict", 0)} td`, "paddingLeft"),
            "12px",
            "칸 여백 12"
          )
          t.eq(
            await css(t, `${row("conflict", 0)} td`, "verticalAlign"),
            "top",
            "위 정렬"
          )
        },
      "읽기 — 표 이름 · 행 머리 th scope · 다름이 글로(UC-117-02)": async (
        t
      ) => {
        await t.open()
        t.eq(
          await t.page
            .locator('[data-testid="conflict"] caption')
            .textContent(),
          "변경 충돌 비교",
          "표 이름"
        )
        t.eq(
          await t.page
            .locator(`${row("conflict", 0)} th`)
            .getAttribute("scope"),
          "row",
          "scope row"
        )
        const snap = await t.page
          .locator('[data-testid="conflict"] table')
          .ariaSnapshot()
        t.ok(/rowheader "가격"/.test(snap) && /다름/.test(snap), "글로 읽힘")
      },
      "글을 견주지 않음 · both는 둘 다 600(UC-117-03 · 05 30-31)": async (
        t
      ) => {
        await t.open()
        t.eq(
          await t.page
            .locator(`${row("docs", 1)} .kui-badge-label`)
            .textContent(),
          "다름",
          "같은 글이어도 다름"
        )
        t.eq(
          await css(t, `${row("docs", 0)} td:nth-of-type(1)`, "fontWeight"),
          "600",
          "왼쪽 600"
        )
        t.eq(
          await css(t, `${row("docs", 0)} td:nth-of-type(2)`, "fontWeight"),
          "600",
          "오른쪽 600"
        )
      },
      "showSame false — 같은 줄 빠지고 차례 그대로 · 모두 같으면 빈 글(UC-117-05 · 05 30-14)":
        async (t) => {
          await t.open()
          t.eq(
            await t.page
              .locator('[data-testid="hide-same"] tbody th')
              .allTextContents(),
            ["가격", "재고", "설명", "메모"],
            "차례"
          )
          t.eq(
            await t.page
              .locator('[data-testid="all-same"] .kui-empty-title')
              .textContent(),
            "표시할 항목이 없습니다",
            "빈 글"
          )
        },
      "비교 열 너비 — 같음만과 다름만이 같음 · 60자 줄바꿈 · 50줄(UC-117-06)":
        async (t) => {
          await t.open()
          const a = (
            await t.rect('[data-testid="same-only"] thead th:last-child')
          ).w
          const b = (
            await t.rect('[data-testid="diff-only"] thead th:last-child')
          ).w
          t.eq(a, b, "비교 열 너비")
          // 가장 긴 배지(한쪽에 없음)가 들어갈 너비를 늘 잡아 둔다
          const longest = (
            await t.rect(`${row("conflict", 2)} [data-slot="status-badge"]`)
          ).w
          t.ok(a >= longest + 24 - 0.5, `가장 긴 배지 자리 ${a} ${longest}`)
          t.eq(
            await t.page.locator('[data-testid="long"] tbody tr').count(),
            50,
            "50줄"
          )
          const cell = await t.page
            .locator(`${row("long", 0)} td:nth-of-type(1)`)
            .evaluate(
              (e) =>
                e.getBoundingClientRect().height /
                parseFloat(getComputedStyle(e).lineHeight)
            )
          t.ok(cell > 2, "줄바꿈")
        },
      "360 — 표 안에서 넘김 + 바램 · 템플릿이 Tab을 받음 · 1280은 Tab 멈춤 없음(UC-117-07 · 08)":
        async (t) => {
          await t.open()
          const s = '[data-testid="narrow"] [data-slot="scroll-shadow"]'
          await t.wait(300)
          t.eq(await t.page.locator(s).getAttribute("role"), "region", "region")
          t.eq(
            await t.page.locator(s).getAttribute("aria-label"),
            "좁은 비교",
            "이름"
          )
          t.eq(
            await t.page.locator(s).getAttribute("tabindex"),
            "0",
            "넘치면 Tab"
          )
          t.eq(
            await t.page
              .locator('[data-testid="conflict"] [data-slot="scroll-shadow"]')
              .getAttribute("tabindex"),
            null,
            "안 넘치면 없음"
          )
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            t.eq(await t.overflow(), 0, `${w}`)
          }
        },
      "인쇄 — 넘침 풀림 · 바램 없음(UC-117-09)": async (t) => {
        await t.open()
        await t.page.emulateMedia({ media: "print" })
        t.eq(
          await css(t, '[data-testid="narrow"]', "overflowX"),
          "visible",
          "루트"
        )
        t.eq(
          await css(
            t,
            '[data-testid="narrow"] [data-slot="scroll-shadow"]',
            "overflowX"
          ),
          "visible",
          "넘침 풀림"
        )
      },
    },
  },
]
