// 67 EmptyState — 명세 50의 테스트 케이스 · UC-67
import { checkRender } from "../../components/testing/index.ts"

const focusables = (t, s) =>
  t
    .$(s)
    .evaluate((el) =>
      [...el.querySelectorAll("*"), el]
        .filter((x) => x.tabIndex >= 0)
        .map((x) => x.textContent.trim())
    )
const at = (t) => t.page.evaluate(() => window.scrollY)
/** 데모 섹션 하나만 보이게(null이면 모두 숨김) — 렌더 검사가 그 섹션만 본다 */
const only = (t, id) =>
  t.page.evaluate((keep) => {
    for (const s of document.querySelectorAll("[data-demo]"))
      s.style.display = s.getAttribute("data-demo") === keep ? "" : "none"
  }, id)
const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })
const CLEAR = "rgba(0, 0, 0, 0)"

export default [
  {
    slug: "empty-state",
    tests: {
      "모양 — 왼쪽 · 1px 점선 empty-border · 아이콘 없음 · 글자 · 여백 24는 밀도와 무관":
        async (t) => {
          for (const [density, s, x, r] of [
            ["compact", "16px", "12px", "12px"],
            ["regular", "18px", "14px", "12px"],
            ["roomy", "20px", "14px", "16px"],
          ])
            for (const mode of ["light", "dark"]) {
              await t.open({ theme: "web", mode, density })
              t.eq(await t.css("@none", "border-top-style"), "dashed", "점선")
              t.eq(await t.css("@none", "border-top-width"), "1px", "1px")
              t.eq(
                await t.css("@none", "border-top-color"),
                await t.token("@none", "empty-border"),
                `${mode} 선 색`
              )
              t.eq(await t.css("@none", "padding-left"), "24px", "여백 24")
              t.eq(await t.css("@none", "row-gap"), "8px", "사이 8")
              t.eq(await t.css("@none", "border-radius"), r, "radius")
              t.eq(await t.css("@none", "text-align"), "start", "왼쪽")
              t.eq(await t.css(".kui-empty-title", "font-size"), s, "제목 --s")
              t.eq(await t.css(".kui-empty-title", "font-weight"), "600", "600")
              t.eq(await t.css(".kui-empty-text", "font-size"), x, "글 --x")
              t.eq(
                await t.css(".kui-empty-text", "color"),
                await t.token("@none", "muted"),
                "글 색"
              )
              const box = await t.rect("@none")
              for (const c of [".kui-empty-title", ".kui-empty-text"])
                t.near((await t.rect(c)).x, box.x + 25, 0.6, `${c} 왼쪽 시작`)
              t.eq(
                await t.page.locator('[data-testid="none"] svg').count(),
                0,
                "아이콘 없음"
              )
            }
        },
      "다크의 점선은 라이트와 다른 중립 9단계": async (t) => {
        await t.open({ theme: "web" })
        const a = await t.css("@none", "border-top-color")
        await t.open({ theme: "web", mode: "dark" })
        t.ok((await t.css("@none", "border-top-color")) !== a, "바뀜")
      },
      "종류 — 없음 · 조건(필터 초기화) · 없는 페이지(첫 페이지로) · 손님":
        async (t) => {
          await t.open()
          t.eq(await focusables(t, "@none"), ["상품 보기"], "없음")
          t.eq(
            await focusables(t, "@filter"),
            ["필터 초기화", "모두 보기"],
            "조건"
          )
          t.eq(await focusables(t, "@page"), ["첫 페이지로"], "없는 페이지")
          t.eq(await focusables(t, "@guest"), ["로그인"], "손님")
          t.eq(
            await t.$('[data-testid="guest"] .kui-empty-more').innerText(),
            "처음이시면 사업자등록증을 준비해 주십시오.",
            "덧붙임"
          )
        },
      "필터 초기화 — 조건이 풀리고 스크롤 위치 그대로": async (t) => {
        await t.page.setViewportSize({ width: 800, height: 400 })
        await t.open({ q: "a" })
        t.eq(await t.$("@filtered").textContent(), "조건 있음", "처음")
        await t.$("@reset").scrollIntoViewIfNeeded()
        await t.page.evaluate(() => window.scrollBy(0, 40))
        const y = await at(t)
        await t.$("@reset").click()
        await t.page.waitForFunction(() => !location.search)
        await t.wait(300)
        t.eq(await t.$("@filtered").textContent(), "없음", "풀림")
        t.near(await at(t), y, 1, "위치")
      },
      "접근성 — 역할 없음 · level이면 heading · 루트 속성 · 상자에 포커스 없음":
        async (t) => {
          await t.open()
          for (const k of ["none", "filter", "page", "guest", "line"])
            t.eq(
              await t
                .$(`@${k}`)
                .evaluate((el) => [
                  el.getAttribute("role"),
                  el.tabIndex,
                  el.dataset.slot,
                ]),
              [null, -1, "empty-state"],
              k
            )
          t.eq(await t.$("@none").getAttribute("id"), "none-box", "id")
          t.eq(
            await t
              .$('[data-testid="filter"] .kui-empty-title')
              .evaluate((e) => e.tagName),
            "H3",
            "level 3"
          )
          t.eq(
            await t
              .$('[data-testid="none"] .kui-empty-title')
              .evaluate((e) => e.tagName),
            "P",
            "level 없음"
          )
        },
      "키보드 — Tab은 동작 버튼에만 · Enter": async (t) => {
        await t.open({ q: "a" })
        await t.$("@reset").focus()
        await t.page.keyboard.press("Enter")
        await t.page.waitForFunction(() => !location.search)
        t.eq(await t.$("@filtered").textContent(), "없음", "Enter")
      },
      "검색 결과가 0으로 — 라이브 리전은 개수 글 하나": async (t) => {
        await t.open()
        await t.$("@search").click()
        t.eq(await t.$("@count").textContent(), "결과 0건", "개수")
        t.eq(
          await t.page
            .locator(
              '[data-demo="search"] :is([role="status"],[role="alert"],[aria-live])'
            )
            .count(),
          1,
          "하나"
        )
        t.eq(
          await t.$("@zero").innerText(),
          "검색 결과가 없습니다",
          "영어 기본 글 없음"
        )
      },
      "한 문장 — 점선 · 여백 없이 보조 글": async (t) => {
        await t.open({ theme: "web" })
        t.eq(await t.css("@line", "border-top-width"), "0px", "점선 없음")
        t.eq(await t.css("@line", "padding-left"), "0px", "여백 없음")
        t.eq(
          await t.css('[data-testid="line"] .kui-empty-title', "color"),
          await t.token("@line", "muted"),
          "색"
        )
        t.eq(
          await t.css('[data-testid="line"] .kui-empty-title', "font-weight"),
          "400",
          "굵지 않음"
        )
      },
      "카드 꼴(variant card) — Panel과 같은 서피스: 바탕 surface · 1px 실선 separator · radius · 여백(card-p) 같음 · 글 시작선이 패널과 같음 · 글 · 사이 8은 box와 같음(밀도 셋 × 라이트 · 다크)":
        async (t) => {
          for (const density of ["compact", "regular", "roomy"])
            for (const mode of ["light", "dark"]) {
              await t.open({ theme: "web", mode, density })
              const k = `${density} ${mode}`
              t.eq(
                await t.css("@card", "background-color"),
                await t.token("@card", "surface"),
                `${k} 바탕 surface`
              )
              t.eq(
                await t.css("@card", "background-color"),
                await t.css("@card-beside", "background-color"),
                `${k} 바탕 = 패널`
              )
              t.eq(
                await t.css("@card", "border-top-style"),
                "solid",
                `${k} 실선`
              )
              t.eq(await t.css("@card", "border-top-width"), "1px", `${k} 1px`)
              t.eq(
                await t.css("@card", "border-top-color"),
                await t.token("@card", "separator"),
                `${k} 선 색 separator`
              )
              t.eq(
                await t.css("@card", "border-top-color"),
                await t.css("@card-beside", "border-top-color"),
                `${k} 선 색 = 패널`
              )
              t.eq(
                await t.css("@card", "border-top-left-radius"),
                await t.css("@card-beside", "border-top-left-radius"),
                `${k} radius = 패널`
              )
              t.eq(
                await t.css("@card", "padding-left"),
                await t.css("@card-beside", "padding-left"),
                `${k} 여백 = 패널`
              )
              t.near(
                (await t.rect('[data-testid="card"] .kui-empty-title')).x -
                  (await t.rect("@card")).x,
                (await t.rect('[data-testid="card-beside"] h3')).x -
                  (await t.rect("@card-beside")).x,
                0.6,
                `${k} 글 시작선 = 패널 제목`
              )
              t.eq(await t.css("@card", "row-gap"), "8px", `${k} 사이 8`)
              t.eq(
                await t.css(
                  '[data-testid="card"] .kui-empty-title',
                  "font-size"
                ),
                await t.css(
                  '[data-testid="none"] .kui-empty-title',
                  "font-size"
                ),
                `${k} 제목 = box`
              )
              t.eq(
                await t.css("@card", "box-shadow"),
                "none",
                `${k} 그림자 없음`
              )
            }
        },
      "카드 꼴 패널 안 — box처럼 스스로 평평(테두리 · 바탕 투명) · 바깥 패널은 그대로":
        async (t) => {
          await t.open({ theme: "web" })
          t.eq(
            await t.css("@card-in-panel", "border-top-color"),
            CLEAR,
            "선 투명"
          )
          t.eq(
            await t.css("@card-in-panel", "background-color"),
            CLEAR,
            "바탕 투명"
          )
          t.eq(
            await t.css("@card-outer", "border-top-color"),
            await t.token("@card-outer", "separator"),
            "바깥 패널 선"
          )
        },
      "카드 꼴 렌더 검사 — 페이지 본문(패널 옆)은 서피스 안 서피스 0 · 패널 안은 panel › empty-state 경고":
        async (t) => {
          await t.open()
          await only(t, null)
          const base = await checkRender(t.page, { font: false })
          await only(t, "card")
          const page = await checkRender(t.page, { font: false })
          t.eq(page.nested, base.nested, "페이지 본문 — 겹침 0")
          await only(t, "card-in-panel")
          const inner = await checkRender(t.page, { font: false })
          t.eq(
            inner.nested.filter((x) => !base.nested.includes(x)),
            ["panel › empty-state"],
            "패널 안 — 서피스 안 서피스"
          )
        },
      "카드 꼴 강제 색상 — 둘레 선이 보임": forced(async (t) => {
        await t.open()
        t.eq(await t.css("@card", "border-top-style"), "solid", "선")
        t.eq(await t.css("@card", "border-top-width"), "1px", "두께")
        t.eq(
          await t.css("@card", "border-top-color"),
          await t.css("@card-beside", "border-top-color"),
          "선 색 = 패널"
        )
      }),
      "표 안 — 너비를 채우고 바깥 여백 없음 · 선이 두 줄로 보이지 않음": async (
        t
      ) => {
        await t.open()
        const td = await t.rect('[data-testid="table"] td')
        const box = await t.rect("@in-table")
        t.near(box.w, td.w, 2, "너비")
        t.eq(await t.css("@in-table", "margin"), "0px", "바깥 여백")
        t.eq(
          await t.css("@in-table", "border-top-color"),
          "rgba(0, 0, 0, 0)",
          "점선이 안 보임"
        )
      },
      "버튼 둘 — 360 · 320에서 줄바꿈 · 사이 8/12 · 넘침 0": async (t) => {
        await t.open()
        t.eq(
          [
            await t.css(".kui-empty-actions", "row-gap"),
            await t.css(".kui-empty-actions", "column-gap"),
          ],
          ["8px", "12px"],
          "사이"
        )
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          const ys = await t.page
            .locator('[data-testid="long"] .kui-empty-actions > *')
            .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().y))
          t.ok(ys[1] > ys[0], `${w} 긴 버튼 줄바꿈`)
        }
      },
      "강제 색상 — 점선이 보임": Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open()
          t.eq(await t.css("@none", "border-top-style"), "dashed", "점선")
          t.ok(
            (await t.css("@none", "border-top-color")) !==
              (await t.css("body", "background-color")),
            "색"
          )
        },
        { context: { forcedColors: "active" } }
      ),
    },
  },
]
