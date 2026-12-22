// 117 ValueCompare — 명세 30의 117 테스트 · 05 30-14 · 30-30 · 30-31 · UC-117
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
      "헤더 · 다름은 주의 배지(느낌표) + 오른쪽 600 · 같음은 무채(아이콘 없음) · 한쪽 없음 「—」 + 있는 값만 600(UC-117-01 · 04)":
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
            "헤더 500(05 30-30)"
          )
          t.eq(
            await css(t, '[data-testid="conflict"] thead th', "color"),
            await t.token('[data-testid="conflict"]', "muted"),
            "헤더 muted"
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
            // 보이는 「—」 — 빈 값은 EmptyValue(숨긴 「값 없음」과 함께 · 결정 174 C6)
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
            "행 사이 separator"
          )
          t.eq(
            await css(t, `${row("conflict", 0)} td`, "paddingLeft"),
            "12px",
            "셀 여백 12"
          )
          t.eq(
            await css(t, `${row("conflict", 0)} td`, "verticalAlign"),
            "top",
            "위 정렬"
          )
        },
      "읽기 — 표 이름 · 행 헤더 th scope · 다름이 글로(UC-117-02)": async (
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
      "showSame false — 같은 행 빠지고 차례 그대로 · 모두 같으면 빈 글(UC-117-05 · 05 30-14)":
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
      "비교 열 너비 — 같음만과 다름만이 같음 · 60자 줄바꿈 · 50행(UC-117-06)":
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
            "50행"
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
      "좁은 칸 384(드로어 패널) — 기본 narrow list: 가로 넘침 0 · 항목마다 같음/다름 글이 칸 안에 보임 · 표는 읽기에도 없음 · 480부터는 표":
        async (t) => {
          await t.page.setViewportSize({ width: 1280, height: 900 })
          await t.open()
          const m = await t.$("@drawer").evaluate((root) => {
            const box = root.getBoundingClientRect()
            const shown = (e) => e.getClientRects().length > 0
            // 넘쳐 스크롤되는 상자(가로) — 칸 안 어디든
            const scrolls = [root, ...root.querySelectorAll("*")].filter(
              (e) =>
                shown(e) &&
                ["auto", "scroll"].includes(getComputedStyle(e).overflowX) &&
                e.scrollWidth - e.clientWidth > 1
            ).length
            // 보이는 같음/다름 배지(열 너비를 잡는 숨은 겹침은 빼고)
            const badges = [
              ...root.querySelectorAll('[data-slot="status-badge"]'),
            ].filter((b) => shown(b) && !b.closest('[aria-hidden="true"]'))
            const out = badges.filter(
              (b) => b.getBoundingClientRect().right > box.right + 0.5
            ).length
            return {
              scrolls,
              badges: badges.map((b) => b.textContent.trim()),
              out,
              w: box.width,
            }
          })
          t.near(m.w, 384, 0.5, "칸 384")
          t.eq(m.scrolls, 0, "가로로 넘쳐 스크롤되는 상자 0")
          t.eq(
            m.badges,
            ["다름", "다름", "한쪽에 없음", "한쪽에 없음", "같음"],
            "항목마다 같음/다름 글"
          )
          t.eq(m.out, 0, "배지가 칸 밖으로 나가지 않음")
          t.eq(
            await t.$("@drawer").getByRole("table").count(),
            0,
            "384 표는 읽기에도 없음"
          )
          t.eq(
            await t.$("@drawer").getByRole("listitem").count(),
            5,
            "384 목록 항목"
          )
          t.eq(await t.$("@at480").getByRole("table").count(), 1, "480 표")
          t.eq(
            await t.$("@at480").getByRole("listitem").count(),
            0,
            "480 목록은 읽기에도 없음"
          )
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
