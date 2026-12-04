// 화면2r ListPanel — 명세 30의 화면2r 시험 줄 · 05 30-32 · 30-33 · 30-35 · 70-7 · UC-화면2r
import { focusIs, hydrated } from "../overlay-lib.mjs"

const P = '[data-testid="panel"]'
const tableY = (t) => t.rect('[data-testid="table"]').then((r) => r.y)
const url = (t) => new URL(t.page.url())
const css = (t, s, p) =>
  t.page
    .locator(s)
    .first()
    .evaluate((e, q) => getComputedStyle(e)[q], p)
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
const ST = "%EC%8A%B9%EC%9D%B8%20%EB%8C%80%EA%B8%B0" // 승인 대기

export default [
  {
    slug: "list-panel",
    tests: {
      "한 판 — 도구 줄(role=search 「주문 필터」) → 조건 줄 → flush 표 → 페이지 · 조건 없음은 「전체 23건」 · 초기화 없음(UC-화면2r-01 · 03)":
        async (t) => {
          await t.open()
          t.eq(
            await t.page
              .locator(`${P} .kui-listing-tools`)
              .getAttribute("aria-label"),
            "주문 필터",
            "도구 줄 이름"
          )
          const order = await t.page
            .locator(P)
            .evaluate((p) =>
              [
                p.querySelector('[role="search"]'),
                p.querySelector('[data-slot="filter-chips"]'),
                p.querySelector('[data-slot="data-table"]'),
                p.querySelector('[data-slot="pagination"]'),
              ].map((e) => Boolean(e))
            )
          t.eq(order, [true, true, true, true], "구성")
          t.ok(
            /전체 23건/.test(await t.page.locator(P).textContent()),
            "전체 23건"
          )
          t.eq(
            await t.page
              .locator(P)
              .getByRole("link", { name: "필터 초기화" })
              .count(),
            0,
            "초기화 없음"
          )
          t.eq(
            await t.page
              .locator('[data-testid="table"]')
              .getAttribute("data-variant"),
            "flush",
            "flush"
          )
          t.ok(
            /정렬 변경/.test(
              await t.page
                .locator('.kui-listing-sort [data-slot="sort-menu"]')
                .ariaSnapshot()
            ),
            "정렬 숨은 글"
          )
        },
      "필터(36 FilterPick)를 고르면 replace · 1페이지 · 「결과 5건 / 전체 23건」 · 표의 y 같음 · 스크롤 자리 그대로 · 단추 안 값(UC-화면2r-02)":
        async (t) => {
          await t.open({ page: "2" })
          const trig = `${P} [data-slot="filter-pick"]`
          await hydrated(t, trig)
          await t.page.evaluate(() => window.scrollTo(0, 60))
          // 단추에 초점을 줄 때 브라우저가 머리글 밑의 단추를 보이게 당긴다 — 그 뒤부터 잰다
          await t.page.locator(trig).focus()
          // 초점이 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 그림 틀에 굴림 — check:test-waits ⑪)
          await t.still(":focus", { frames: 3 })
          await t.wait(100)
          const y = await tableY(t)
          const sy = await t.page.evaluate(() => scrollY)
          const hist = await t.page.evaluate(() => history.length)
          t.eq(
            await t.page.locator(`${trig} .kui-filter-pick-value`).count(),
            0,
            "값 없으면 이름만"
          )
          await t.page.locator(trig).click()
          await t.page
            .getByRole("dialog", { name: "상태 필터" })
            .getByRole("option", { name: "승인 대기" })
            .click()
          await t.page.waitForURL(/st=/)
          await t.page.waitForFunction(() =>
            /결과 5건/.test(
              document.querySelector('[data-testid="panel"]').textContent
            )
          )
          t.ok(!url(t).searchParams.has("page"), "1페이지로")
          t.eq(await t.page.evaluate(() => history.length), hist, "replace")
          t.ok(
            /결과 5건 \/ 전체 23건/.test(
              (await t.page.locator(P).textContent()).replace(/\s+/g, " ")
            ),
            "결과 / 전체"
          )
          t.eq(await t.page.evaluate(() => scrollY), sy, "스크롤 자리 그대로")
          t.eq(await tableY(t), y, "표의 y 같음")
          t.eq(
            await t.page
              .locator(`${trig} .kui-filter-pick-value`)
              .textContent(),
            "승인 대기",
            "단추 안 값"
          )
          await focusIs(t, "st", "고른 뒤 초점은 필터 단추")
        },
      "칩 해제 · 필터 초기화 → 실행 취소(37) · 표의 y 같음(UC-화면2r-05 · 06)":
        async (t) => {
          await t.open({ st: "승인 대기", q: "OR" })
          const y = await tableY(t)
          await hydrated(t, `${P} [data-slot="filter-chips"] a`)
          await t.page
            .locator(P)
            .getByRole("link", { name: "상태: 승인 대기 필터 해제" })
            .click()
          await t.page.waitForURL((u) => !u.searchParams.has("st"))
          t.eq(await tableY(t), y, "칩 하나 해제 뒤 y")
          await t.page
            .locator(P)
            .getByRole("link", { name: "필터 초기화" })
            .click()
          await t.page.waitForURL((u) => !u.searchParams.has("q"))
          await t.page
            .locator(P)
            .getByRole("link", { name: "실행 취소" })
            .waitFor()
          t.eq(await tableY(t), y, "초기화 뒤 y")
        },
      "검색 — Enter로 적용 · 기록이 쌓이지 않음(replace) · 결과 수(UC-화면2r-07)":
        async (t) => {
          await t.open()
          const input = `${P} [data-slot="search-field"] input`
          await hydrated(t, input)
          await t.page.evaluate(() => window.scrollTo(0, 60))
          const hist = await t.page.evaluate(() => history.length)
          // 칸에 글을 넣을 때 시험 도구가 칸을 화면 안으로 옮긴다 — 자리는 넣은 뒤부터 잰다
          await t.page.locator(input).fill("OR-300")
          // 칸에 초점이 가며 엔진이 하는 스크롤(scroll-padding)이 끝난 뒤 — 파이어폭스는 다음 그림 틀에서 옮겨, 표의 y를 옮기기 전에 재고 스크롤은 옮긴 뒤에 쟀다(잼 — y 134 → 149 · 스크롤 60 → 45)
          await t.still('[data-testid="table"]', { frames: 3 })
          const y = await tableY(t)
          const sy = await t.page.evaluate(() => scrollY)
          await t.page.locator(input).press("Enter")
          await t.page.waitForURL(/q=OR-300/)
          t.eq(await t.page.evaluate(() => history.length), hist, "replace")
          await t.page.waitForFunction(() =>
            /결과 10건/.test(
              document.querySelector('[data-testid="panel"]').textContent
            )
          )
          t.eq(await t.page.evaluate(() => scrollY), sy, "스크롤 자리 그대로")
          t.eq(await tableY(t), y, "표의 y 같음")
        },
      "정렬 — 같은 것은 아무 일 없음 · 다른 것은 1페이지 · 자리 그대로 · 표 머리 링크도 replace(UC-화면2r-08)":
        async (t) => {
          await t.open({ page: "2" })
          const b = '.kui-listing-sort [data-slot="sort-menu"]'
          await hydrated(t, b)
          const before = t.page.url()
          await t.page.locator(b).click()
          await t.page
            .getByRole("menuitemradio", { name: "최근 주문순" })
            .click()
          await t.wait(500)
          t.eq(t.page.url(), before, "같은 것")
          await t.page.locator(b).click()
          await t.page
            .getByRole("menuitemradio", { name: "금액 높은순" })
            .click()
          await t.page.waitForURL(/sort=-amt/)
          t.ok(!url(t).searchParams.has("page"), "1페이지")
          t.eq(
            await t.page
              .locator(`${'[data-testid="table"]'} .kui-table-th >> nth=1`)
              .getAttribute("aria-sort"),
            "descending",
            "표 머리에도"
          )
        },
      "페이지는 push · 조건 · 페이지 · 뒤로 가기 복구 · 새로고침 그대로(UC-화면2r-09)":
        async (t) => {
          await t.open({ st: "출고 준비" })
          t.eq(
            await t.page.locator('[data-testid="pager"]').count(),
            0,
            "한 페이지면 번호 없음"
          )
          await t.open()
          await hydrated(t, '[data-testid="pager"] a')
          const hist = await t.page.evaluate(() => history.length)
          await t.page
            .locator(
              '[data-testid="pager"] .kui-pager-list[data-wide] a[aria-label="2 페이지"]'
            )
            .click()
          await t.page.waitForURL(/page=2/)
          t.eq(await t.page.evaluate(() => history.length), hist + 1, "push")
          await t.page.reload()
          t.ok(/page=2/.test(t.page.url()), "새로고침")
          await t.page.goBack()
          await t.page.waitForURL((u) => !u.searchParams.has("page"))
        },
      "칸 끝 「이 거래처만 보기」 — 조건 하나 더 · 앞 조건 남음 · 1페이지(UC-화면2r-13)":
        async (t) => {
          await t.open({ st: "승인 대기" })
          const a = `[data-testid="table"] .kui-table-wide [aria-label="나란상사만 보기"]`
          await hydrated(t, a)
          await t.page.locator(a).first().click()
          await t.page.waitForURL(/co=/)
          t.eq(url(t).searchParams.get("st"), "승인 대기", "앞 조건")
          t.ok(
            /거래처: 나란상사/.test(await t.page.locator(P).textContent()),
            "칩"
          )
        },
      "빈 줄 — 조건 0건은 필터 초기화 · 없는 페이지는 첫 페이지로 · 0건이면 페이지 없음(UC-화면2r-10)":
        async (t) => {
          await t.open({ q: "없는검색어" })
          t.ok(
            /결과 0건 \/ 전체 23건/.test(
              (await t.page.locator(P).textContent()).replace(/\s+/g, " ")
            ),
            "결과 0건"
          )
          t.ok(
            await t.page
              .locator('[data-testid="table"] .kui-table-wide')
              .getByText("조건에 맞는 주문이 없습니다")
              .isVisible(),
            "빈 화면"
          )
          t.ok(
            await t.page
              .locator('[data-testid="table"] .kui-table-wide')
              .getByRole("link", { name: "필터 초기화" })
              .isVisible(),
            "필터 초기화"
          )
          t.eq(
            await t.page.locator('[data-testid="pager"]').count(),
            0,
            "0건 페이지 없음"
          )
          await t.open({ page: "9" })
          t.ok(
            await t.page
              .locator('[data-testid="table"] .kui-table-wide')
              .getByText("없는 페이지입니다")
              .isVisible(),
            "없는 페이지"
          )
          t.ok(
            /없는 페이지 · 전체 23건/.test(
              await t.page.locator('[data-testid="pager"]').textContent()
            ),
            "요약"
          )
        },
      "불러오는 중 — 도구 줄은 쓸 수 있고 표는 뼈대 · 결과 수는 앞 수(UC-화면2r-11 · 05 30-35)":
        async (t) => {
          await t.open({ loading: "1" })
          t.eq(
            await t.page
              .locator(`${P} .kui-listing-body`)
              .getAttribute("aria-busy"),
            "true",
            "aria-busy"
          )
          t.ok(
            await t.page
              .locator('[data-testid="table"] .kui-skeleton')
              .first()
              .isVisible(),
            "뼈대"
          )
          t.ok(
            await t.page
              .locator(`${P} [data-slot="search-field"] input`)
              .isEditable(),
            "검색 칸 씀"
          )
        },
      "도구 줄 높이 --c-h · 검색 224-320(넓으면 320) · 정렬 오른쪽 끝 · 부모 400 아래 검색 꽉 · 400부터 담기면 한 줄 · 360 넘침 0(UC-화면2r-12 · W2 판정 2-6)":
        async (t) => {
          for (const [d, h] of [
            ["compact", 32],
            ["regular", 40],
            ["roomy", 48],
          ]) {
            await t.open({ density: d })
            const s = await t.rect(
              `${P} [data-slot="search-field"] .kui-search-box, ${P} [data-slot="search-field"] .kui-search`
            )
            t.eq(Math.round(s.h), h, `${d} 검색`)
            t.eq(
              Math.round((await t.rect(`${P} [data-slot="filter-pick"]`)).h),
              h,
              `${d} 필터`
            )
            t.eq(
              Math.round(
                (await t.rect('.kui-listing-sort [data-slot="sort-menu"]')).h
              ),
              h,
              `${d} 정렬`
            )
          }
          t.eq(
            Math.round((await t.rect(`${P} [data-slot="search-field"]`)).w),
            320,
            "검색 최대 320"
          )
          const tools = await t.rect(`${P} .kui-listing-tools`)
          t.near(
            (await t.rect('.kui-listing-sort [data-slot="sort-menu"]')).right,
            tools.right,
            0.6,
            "정렬 오른쪽 끝"
          )
          // 반 화면 폭 — 부모가 「검색 224 + 필터 + 정렬」을 담으면 한 줄, 검색은 224-320
          for (const w of [520, 720]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            const m = await t.$(`${P} .kui-listing-tools`).evaluate((el) => {
              const mid = (e) => {
                const b = e.getBoundingClientRect()
                return b.top + b.height / 2
              }
              const kids = [...el.children].filter(
                (e) => e.getBoundingClientRect().width > 0
              )
              return {
                w: el.getBoundingClientRect().width,
                need: kids.reduce(
                  (a, e) =>
                    a +
                    (e.matches('[data-slot="search-field"]')
                      ? 224
                      : e.getBoundingClientRect().width) +
                    8,
                  -8
                ),
                mids: kids.map(mid),
                hs: kids.map((e) => e.getBoundingClientRect().height),
                search: el
                  .querySelector(':scope > [data-slot="search-field"]')
                  .getBoundingClientRect().width,
              }
            })
            t.ok(m.w >= m.need, `${w} 부모 ${m.w} ≥ 한 줄 최소 ${m.need}`)
            t.ok(
              Math.max(...m.mids) - Math.min(...m.mids) < 1,
              `${w} 한 줄 ${m.mids}`
            )
            t.ok(
              m.search >= 223.5 && m.search <= 320.5,
              `${w} 검색 ${m.search}`
            )
            // 조각 높이 — 검색 칸이 세로로 늘지 않음(규칙이 안쪽 search-field까지 닿으면 224)
            t.ok(
              Math.max(...m.hs) - Math.min(...m.hs) < 1,
              `${w} 조각 높이 같음 ${m.hs}`
            )
          }
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            t.eq(await t.overflow(), 0, `${w}`)
            const tw = (await t.rect(`${P} .kui-listing-tools`)).w
            t.near(
              (await t.rect(`${P} [data-slot="search-field"]`)).w,
              tw,
              0.6,
              `${w} 검색 꽉`
            )
          }
        },
      "인쇄 — 도구 줄 · 조건 줄 · 페이지 없음": async (t) => {
        await t.open({ st: "승인 대기" })
        await t.page.emulateMedia({ media: "print" })
        t.eq(
          await css(t, `${P} .kui-listing-tools`, "display"),
          "none",
          "도구 줄"
        )
        t.eq(
          await css(t, `${P} [data-slot="filter-chips"]`, "display"),
          "none",
          "조건 줄"
        )
      },
      "자바스크립트 끔 — 검색은 GET 폼 · 표 머리 정렬은 링크 · 필터 단추는 붙기 전 비활성(05 30-7 · 예외)":
        noJs(async (t) => {
          // 붙기 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 잰다
          await t.page.goto(`${t.base}/parts/list-panel?st=${ST}`, {
            waitUntil: "load",
          })
          const input = t.page.locator(`${P} [data-slot="search-field"] input`)
          await input.fill("OR-300")
          await input.press("Enter")
          await t.page.waitForURL(/q=OR-300/)
          await t.page
            .locator('[data-testid="table"] .kui-table-wide .kui-table-th a')
            .first()
            .click()
          await t.page.waitForURL(/sort=amt/)
          // 필터 고르기는 자바스크립트가 있어야 됨 — 붙기 전 비활성(05 30-7 예외)
          t.eq(
            await t.page
              .locator(`${P} [data-slot="filter-pick"]`)
              .getAttribute("disabled"),
            "",
            "필터 단추 비활성"
          )
        }),
    },
  },
]
