// 스크린 리더 상태 · 이름(결정 174 B · E2) — NVDA 2차 기록에서 상태가 빠지거나 틀리게 들린 위치를 접근성 트리 · DOM으로 막는다.
// 컴포넌트마다 테스트 파일이 따로 있지만 한 원인 패턴(상태를 말로 알림)을 한곳에서 보이려고 모았다
const snap = (t, sel) => t.page.locator(sel).first().ariaSnapshot()

export default [
  {
    slug: "select",
    tests: {
      "B1 오류인 고르기는 이름에 「입력 오류」 — 버튼 역할이라 aria-invalid 대신(결정 174 B1)":
        async (t) => {
          await t.open()
          const a = await snap(t, '[data-invalid="true"] .kui-select-trigger')
          t.ok(/입력 오류/.test(a), `이름 ${a.slice(0, 80)}`)
          const ok = await snap(
            t,
            '.select:not([data-invalid="true"]) .kui-select-trigger'
          )
          t.ok(!/입력 오류/.test(ok), `오류 없는 필드 ${ok.slice(0, 80)}`)
        },
    },
  },
  {
    slug: "file-field",
    tests: {
      "B2 비어 있는 필수 파일 필드는 첫 화면에 aria-invalid=false — Chromium이 「입력 오류」로 내보내지 않게(결정 174 B2)":
        async (t) => {
          await t.open()
          const input = t.page.locator('[data-testid="a"] input[type="file"]')
          t.eq(await input.getAttribute("required"), "", "브라우저 필수 그대로")
          t.eq(await input.getAttribute("aria-invalid"), "false", "오류 아님")
        },
    },
  },
  {
    slug: "save-toggle",
    tests: {
      "B3 처리 중인 찜 버튼은 「처리 중」을 말한다(결정 174 B3)": async (t) => {
        await t.open()
        const a = await snap(t, '[data-testid="pending"] button')
        t.ok(/처리 중/.test(a), `이름 ${a.slice(0, 80)}`)
        const off = await snap(t, '[data-testid="off"] button')
        t.ok(!/처리 중/.test(off), `쉬는 버튼 ${off.slice(0, 80)}`)
      },
    },
  },
  {
    slug: "breadcrumb",
    tests: {
      "B4 지금 위치는 aria-current만 — 막힌 링크(role=link · aria-disabled)가 아님(결정 174 B4)":
        async (t) => {
          await t.open()
          const cur = t.page.locator('.kui-breadcrumb [aria-current="page"]')
          t.ok((await cur.count()) > 0, "지금 위치 있음")
          const bad = await cur.evaluateAll(
            (a) =>
              a.filter(
                (e) =>
                  e.getAttribute("aria-disabled") !== null ||
                  e.getAttribute("role") !== null
              ).length
          )
          t.eq(bad, 0, "aria-disabled · role 없음")
        },
    },
  },
  {
    slug: "filter",
    tests: {
      "B5 체크 항목은 켜짐 · 꺼짐을 말한다 — aria-current와 같은 말(결정 174 B5)":
        async (t) => {
          await t.open()
          const rows = await t.page
            .locator('.kui-filter-line[data-kind="check"]')
            .evaluateAll((a) =>
              a.map((e) => [
                e.getAttribute("aria-current") === "true",
                e.querySelector(":scope > .kui-sr-only")?.textContent ?? "",
              ])
            )
          t.ok(rows.length > 0, "체크 항목 있음")
          t.ok(
            rows.every(([on, said]) => said === (on ? "선택됨" : "선택 안 됨")),
            `상태 말 ${JSON.stringify(rows.slice(0, 4))}`
          )
        },
    },
  },
  {
    slug: "combo-box",
    tests: {
      "B6 읽기 전용 콤보는 입력 칸 대신 글 — 콤보상자 역할 없음 · 라벨 뒤 「읽기 전용」 · 값 텍스트(결정 182 B6)":
        async (t) => {
          await t.open()
          for (const id of ["ro", "ro-bad"]) {
            const root = t.page.locator(`[data-testid="${id}"]`)
            t.eq(
              await root
                .locator('input:not([type="hidden"]),[role="combobox"]')
                .count(),
              0,
              `${id} 입력 칸 · 콤보상자 없음`
            )
            t.eq(
              await root.locator(".kui-field-label .kui-sr-only").textContent(),
              id === "ro" ? "읽기 전용" : "읽기 전용 입력 오류",
              `${id} 라벨 뒤 읽는 글(오류는 「입력 오류」도)`
            )
            t.eq(
              await root.locator(".kui-combo-value").innerText(),
              "가온물류 남동센터",
              `${id} 값 텍스트`
            )
          }
        },
    },
  },
  {
    slug: "data-table",
    tests: {
      "B8 · B9 · E2 헤더 셀 — 정렬 설명에 열 이름 · 고르기 열 이름 「선택」 · 정렬 못 하는 헤더에 onclick 없음(결정 174)":
        async (t) => {
          await t.open()
          t.eq(
            await t.page
              .locator('th[data-key="__select"]')
              .first()
              .getAttribute("aria-label"),
            "선택",
            "고르기 열 이름"
          )
          const heads = await t.page
            .locator('th[role="columnheader"]')
            .evaluateAll((a) =>
              a.map((e) => [e.hasAttribute("aria-sort"), e.onclick !== null])
            )
          t.eq(
            heads.filter(([sort, click]) => !sort && click).length,
            0,
            "정렬 못 하는 헤더에 onclick 없음"
          )
          t.ok(
            heads.some(([sort, click]) => sort && click),
            "정렬하는 헤더는 그대로(검사 방법이 맞음)"
          )
          const said = await t.page
            .locator("table[aria-describedby]")
            .evaluateAll((a) =>
              a.flatMap((e) =>
                (e.getAttribute("aria-describedby") ?? "")
                  .split(" ")
                  .map((id) => document.getElementById(id)?.textContent ?? "")
              )
            )
          t.ok(
            said.every((s) => !/^\s*열을 기준으로/.test(s)),
            `정렬 설명 ${JSON.stringify(said.slice(0, 3))}`
          )
        },
    },
  },
  {
    slug: "file-button",
    tests: {
      "C1 실패한 파일의 다시 시도 버튼은 파일 이름을 담는다(결정 174 C1)":
        async (t) => {
          await t.open()
          const names = await t.page
            .locator(".kui-file-list button")
            .evaluateAll((a) =>
              a.map((e) => e.getAttribute("aria-label") ?? "")
            )
          t.ok(
            names.includes("계획서.pdf 다시 시도"),
            `버튼 이름 ${JSON.stringify(names.filter((n) => /다시/.test(n)))}`
          )
        },
    },
  },
  {
    slug: "product-card",
    tests: {
      "C2 eyebrow가 링크 앞 시각적으로 숨긴 텍스트로도 읽힌다(결정 174 C2)":
        async (t) => {
          await t.open()
          const said = await t.page
            .locator(".kui-sr-only", { hasText: "포장재" })
            .count()
          t.ok(said > 0, "숨긴 eyebrow 있음")
        },
    },
  },
  {
    slug: "otp-field",
    tests: {
      "C5 칸 그룹은 숨긴다 — 숨은 입력 하나만 읽힌다(결정 174 C5)": async (
        t
      ) => {
        await t.open()
        const g = t.page.locator('[data-testid="four"] .kui-otp-group')
        t.eq(await g.getAttribute("aria-hidden"), "true", "칸 그룹 숨김")
      },
    },
  },
  {
    slug: "slider",
    tests: {
      "C8 보이는 값은 감춘다 — 값은 슬라이더 aria-valuetext가 말한다(결정 174 C8)":
        async (t) => {
          await t.open()
          const out = await t.page
            .locator(".kui-slider-value")
            .evaluateAll((a) => a.map((e) => e.getAttribute("aria-hidden")))
          t.ok(out.length > 0, "값 있음")
          t.ok(
            out.every((v) => v === "true"),
            `감춤 ${JSON.stringify(out)}`
          )
        },
    },
  },
  {
    slug: "line-card",
    tests: {
      "C10 줄 그림은 숨긴다 — 이름을 두 번 듣지 않게(결정 174 C10)": async (
        t
      ) => {
        await t.open()
        const m = await t.page
          .locator(".kui-line-media")
          .evaluateAll((a) => a.map((e) => e.getAttribute("aria-hidden")))
        t.ok(m.length > 0, "그림 있음")
        t.ok(
          m.every((v) => v === "true"),
          `감춤 ${JSON.stringify(m.slice(0, 4))}`
        )
      },
    },
  },
  {
    slug: "file-field",
    tests: {
      "C12 아무것도 고르지 않은 필드는 「선택된 파일 없음」을 설명에 걸지 않는다(결정 174 C12)":
        async (t) => {
          await t.open()
          const input = t.page.locator('[data-testid="a"] input[type="file"]')
          const ids = (await input.getAttribute("aria-describedby")) ?? ""
          const said = await t.page.evaluate(
            (ids) =>
              ids
                .split(" ")
                .filter(Boolean)
                .map((id) => document.getElementById(id)?.textContent ?? "")
                .join(" "),
            ids
          )
          t.ok(!/선택된 파일 없음/.test(said), `설명 ${said.slice(0, 80)}`)
        },
    },
  },
  {
    slug: "alert",
    tests: {
      "C13 · N3 얼럿은 종류를 제목 맨 앞에서 말한다 — 그림만으로 알리지 않게 · 아이콘 슬롯에 두면 앞 얼럿에 붙어 읽힘(결정 174 C13 · 182 N3)":
        async (t) => {
          await t.open()
          t.eq(
            await t.page.locator(".kui-alert-icon .kui-sr-only").count(),
            0,
            "아이콘 슬롯에 종류 글 없음"
          )
          const kinds = await t.page
            .locator(".kui-alert-title > .kui-sr-only:first-child")
            .evaluateAll((a) => a.map((e) => e.textContent))
          t.eq(
            kinds.length,
            await t.page.locator(".kui-alert-title").count(),
            "제목마다 맨 앞에 종류 글"
          )
          t.ok(kinds.length > 0, "종류 글 있음")
          t.ok(
            kinds.every((k) => ["정보", "성공", "주의", "오류"].includes(k)),
            `종류 ${JSON.stringify([...new Set(kinds)])}`
          )
        },
    },
  },
  {
    slug: "count-badge",
    tests: {
      "C14 행 안 배지는 개수를 시각적으로 숨긴 텍스트로 말한다(결정 174 C14)":
        async (t) => {
          await t.open()
          const said = await t.page
            .locator('[data-testid="max-10"] .kui-sr-only')
            .textContent()
          t.eq(said, "10개", "개수 말")
          t.eq(
            await t.page
              .locator('[data-testid="h-filter"] .kui-sr-only')
              .count(),
            0,
            "겹친 배지는 감싼 것의 이름이 말함"
          )
        },
    },
  },
  {
    slug: "address-fields",
    tests: {
      "C15 검색 다이얼로그를 여는 주소 필드는 aria-haspopup=dialog(결정 174 C15)":
        async (t) => {
          await t.open()
          t.ok(
            (await t.page.locator('input[aria-haspopup="dialog"]').count()) > 0,
            "다이얼로그 열림 알림"
          )
        },
    },
  },
  {
    slug: "filter",
    tests: {
      "D3 필터 바 안 검색 필드는 검색 영역을 또 만들지 않는다(결정 174 D3)":
        async (t) => {
          await t.open()
          const bar = t.page.locator('[data-testid="bar"]')
          t.eq(await bar.getAttribute("role"), "search", "바깥 검색 영역")
          t.eq(
            await bar.locator('[role="search"], form[aria-label]').count(),
            0,
            "안쪽 영역 없음"
          )
        },
    },
  },
  {
    slug: "list-panel",
    tests: {
      "D3 목록 패널 툴바 안 검색 필드는 같은 이름 영역을 또 만들지 않는다(결정 174 D3)":
        async (t) => {
          await t.open()
          const tools = t.page.locator(
            '[data-testid="panel"] .kui-listing-tools'
          )
          t.eq(await tools.getAttribute("role"), "search", "바깥 검색 영역")
          t.eq(
            await tools.locator('[role="search"], form[aria-label]').count(),
            0,
            "안쪽 영역 없음"
          )
        },
    },
  },
  {
    slug: "error-summary",
    tests: {
      "D5 오류 요약 제목은 h2(결정 174 D5)": async (t) => {
        await t.open()
        await t.page.locator('[data-testid="submit"]').click()
        const h = t.page.locator('[data-testid="summary"] .kui-alert-title')
        await h.waitFor()
        t.eq(await h.evaluate((e) => e.tagName), "H2", "제목 h2")
        t.eq(
          await t.page
            .locator('[data-testid="summary"]')
            .getAttribute("aria-labelledby"),
          await h.getAttribute("id"),
          "그룹 이름 = 제목"
        )
      },
    },
  },
  {
    slug: "chart-bars",
    tests: {
      "D6 막대 값은 숨긴 데이터 표로 닿는다(결정 174 D6)": async (t) => {
        await t.open()
        const table = t.page.locator(
          '[data-testid="weeks"] [data-slot="chart-data"] table'
        )
        t.eq(
          await table.locator("caption").textContent(),
          "주간 매출(12주)",
          "표 제목 = 그림 제목"
        )
        t.eq(await table.locator("tbody tr").count(), 12, "막대마다 한 행")
        t.eq(
          await table.locator("th[scope=row]").count(),
          12,
          "행 헤더 = 막대 이름"
        )
      },
    },
  },
]
