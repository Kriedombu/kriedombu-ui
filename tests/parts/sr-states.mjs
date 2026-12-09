// 낭독기 상태 · 이름(결정 174 B · E2) — NVDA 2차 기록에서 상태가 빠지거나 틀리게 들린 자리를 접근성 트리 · DOM으로 막는다.
// 부품마다 시험 파일이 따로 있지만 한 원인 꼴(상태를 말로 알림)을 한곳에서 보이려고 모았다
const snap = (t, sel) => t.page.locator(sel).first().ariaSnapshot()

export default [
  {
    slug: "select",
    tests: {
      "B1 오류인 고르기는 이름에 「입력 오류」 — 단추 역할이라 aria-invalid 대신(결정 174 B1)":
        async (t) => {
          await t.open()
          const a = await snap(t, '[data-invalid="true"] .kui-select-trigger')
          t.ok(/입력 오류/.test(a), `이름 ${a.slice(0, 80)}`)
          const ok = await snap(
            t,
            '.select:not([data-invalid="true"]) .kui-select-trigger'
          )
          t.ok(!/입력 오류/.test(ok), `오류 없는 칸 ${ok.slice(0, 80)}`)
        },
    },
  },
  {
    slug: "file-field",
    tests: {
      "B2 비어 있는 필수 파일 칸은 첫 화면에 aria-invalid=false — Chromium이 「입력 오류」로 내보내지 않게(결정 174 B2)":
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
      "B3 처리 중인 찜 단추는 「처리 중」을 말한다(결정 174 B3)": async (t) => {
        await t.open()
        const a = await snap(t, '[data-testid="pending"] button')
        t.ok(/처리 중/.test(a), `이름 ${a.slice(0, 80)}`)
        const off = await snap(t, '[data-testid="off"] button')
        t.ok(!/처리 중/.test(off), `쉬는 단추 ${off.slice(0, 80)}`)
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
      "B5 체크 줄은 켜짐 · 꺼짐을 말한다 — aria-current와 같은 말(결정 174 B5)":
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
          t.ok(rows.length > 0, "체크 줄 있음")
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
      "B6 읽기 전용 콤보상자는 이름에 「읽기 전용」 — NVDA가 「편집 가능」만 말해서(결정 174 B6)":
        async (t) => {
          await t.open()
          const label = t.page
            .locator(".kui-combo-box[data-readonly] .kui-field-label")
            .first()
          t.eq(
            await label.locator(".kui-sr-only").textContent(),
            "읽기 전용",
            "이름표 뒤 읽는 글"
          )
        },
    },
  },
  {
    slug: "data-table",
    tests: {
      "B8 · B9 · E2 머리 칸 — 정렬 설명에 열 이름 · 고르기 열 이름 「선택」 · 정렬 못 하는 머리에 onclick 없음(결정 174)":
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
            "정렬 못 하는 머리에 onclick 없음"
          )
          t.ok(
            heads.some(([sort, click]) => sort && click),
            "정렬하는 머리는 그대로(재는 법이 맞음)"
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
]
