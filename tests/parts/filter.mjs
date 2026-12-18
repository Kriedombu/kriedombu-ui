// 36 Filter(FilterBar · FilterPick · FilterPanel · FilterDrawer) — 명세 10의 36 테스트 케이스 · 키보드 표 · UC-36 · 05 10-24-29 · 30-7 예외 · 70-7
import { openAxe } from "../open-axe.mjs"
import { NEW_TAB_TIMEOUT, WAIT_MS } from "../lib.mjs"
import { focusIs, hydrated, settle, sheetLines } from "../overlay-lib.mjs"

const DENS = [
  ["compact", 32],
  ["regular", 40],
  ["roomy", 48],
]
const pick = (id) => `[data-testid="${id}"]`
const value = (id) => `${pick(id)} .kui-filter-pick-value`
const log = (t, id) => t.$(`@${id}-log`).textContent()
/** 열린 패널(role=dialog) — 한 번에 하나 */
const PANEL = '[data-slot="filter-pick-panel"] [role="dialog"]'
const DLG = '[role="dialog"].kui-sheet'
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })
const reduced = (f) =>
  Object.assign(f, { context: { reducedMotion: "reduce" } })
const url = (t) => new URL(t.page.url())

async function openPick(t, id) {
  await hydrated(t, pick(id))
  await t.$(pick(id)).click()
  await t.page.locator(PANEL).waitFor({ state: "visible" })
  await settle(t)
}
async function closed(t) {
  await t.page.locator(PANEL).waitFor({ state: "detached", timeout: WAIT_MS })
}
async function openDrawer(t, id) {
  await hydrated(t, pick(id))
  await t.$(pick(id)).click()
  await t.page.locator(DLG).waitFor({ state: "visible" })
  await settle(t)
}
async function drawerGone(t) {
  await t.page.locator(DLG).waitFor({ state: "detached", timeout: WAIT_MS })
}
const option = (t, name) =>
  t.page.locator(PANEL).getByRole("option", { name, exact: true })
const footer = (t) => t.page.locator(`${DLG} .kui-dialog-footer`)
const resetBtn = (t) => t.page.locator(`${DLG} [data-filter-reset]`)
const resultBtn = (t) => t.page.locator(`${DLG} [data-filter-result]`)
const shownText = (loc) =>
  loc.evaluate(
    (el) =>
      (el.querySelector(".kui-stable > span") ?? el.querySelector(".kui-label"))
        ?.textContent ?? ""
  )
const waitText = (t, id, want) =>
  t.page.waitForFunction(
    ([i, w]) =>
      document.querySelector(`[data-testid="${i}"]`)?.textContent === w,
    [id, want],
    { timeout: WAIT_MS }
  )

export default [
  {
    slug: "filter",
    tests: {
      "UC-36-01 고르면 바로 닫힘 · 값 영역 · 너비는 글 길이(늘어남) · 값이 없으면 영역도 「전체」도 없음 · 점선 control-line":
        async (t) => {
          await t.open({ theme: "web" })
          const b = pick("p-none")
          t.eq(await t.page.locator(value("p-none")).count(), 0, "값 없음")
          t.eq((await t.$(b).innerText()).trim(), "상태", "이름만")
          t.eq(await t.css(b, "border-top-style"), "dashed", "점선")
          t.eq(
            await t.css(b, "border-top-color"),
            await t.token(b, "control-line"),
            "선 control-line"
          )
          t.eq(await t.css(b, "border-top-width"), "1px", "1px")
          const w = (await t.rect(b)).w
          await openPick(t, "p-none")
          await option(t, "배송 중").click()
          await closed(t)
          t.eq(await log(t, "p-none"), "배송 중", "onChange 1")
          t.eq(await t.$(value("p-none")).textContent(), "배송 중", "값 영역")
          t.ok((await t.rect(b)).w > w + 20, "너비가 늘어남")
          t.eq(
            await t.css(value("p-none"), "background-color"),
            await t.token(b, "surface-secondary"),
            "값 영역 바탕"
          )
          t.eq(await t.css(value("p-none"), "font-size"), "12px", "값 --x")
          t.eq(await t.css(value("p-none"), "font-weight"), "400", "보통 굵기")
          t.eq(
            await t.css(`${b} .kui-filter-pick-bar`, "border-left-color"),
            await t.token(b, "border"),
            "세로 선"
          )
        },
      "UC-36-02 「{이름} 필터 해제」는 값이 있을 때만 · 누르면 값이 비고 이름만 · 앱의 글":
        async (t) => {
          await t.open()
          await openPick(t, "p-none")
          t.eq(
            await t.page.locator(`${PANEL} .kui-filter-pick-off`).count(),
            0,
            "값 없으면 없음"
          )
          await t.page.keyboard.press("Escape")
          await closed(t)
          await openPick(t, "p-set")
          const off = t.page.locator(`${PANEL} .kui-filter-pick-off`)
          t.eq(await off.textContent(), "상태 필터 해제", "글")
          await off.click()
          await closed(t)
          t.eq(await log(t, "p-set"), "null", "해제")
          // 해제는 react-aria Button(누르면 포커스 — check:overlay-buttons)이라 창이 닫히며 포커스가 필터 버튼으로 돌아온다
          await focusIs(t, "p-set", "해제 뒤 포커스는 필터 버튼")
          t.eq(await t.page.locator(value("p-set")).count(), 0, "값 영역 없음")
          t.eq((await t.$(pick("p-set")).innerText()).trim(), "상태", "이름만")
          await openPick(t, "p-clear")
          t.eq(
            await t.page.locator(`${PANEL} .kui-filter-pick-off`).textContent(),
            "상태 조건 해제",
            "clearLabel"
          )
        },
      "UC-36-03 키보드 — Enter · Space로 엶 · ↑↓ Home End · Esc는 닫고 값 그대로 · Enter는 고르고 닫음 · 포커스는 버튼":
        async (t) => {
          await t.open()
          await hydrated(t, pick("p-set"))
          await t.$(pick("p-set")).focus()
          await t.page.keyboard.press("Enter")
          await t.page.locator(PANEL).waitFor()
          await settle(t)
          t.ok(
            await t.page.evaluate(
              () => document.activeElement?.closest('[role="listbox"]') !== null
            ),
            "목록에 포커스"
          )
          await t.page.keyboard.press("ArrowDown")
          await t.page.keyboard.press("End")
          await t.page.keyboard.press("Escape")
          await closed(t)
          t.eq(await log(t, "p-set"), "", "Esc는 그대로")
          t.eq(await t.$(value("p-set")).textContent(), "배송 중", "값 그대로")
          await focusIs(t, "p-set", "Esc 뒤 버튼")
          await t.page.keyboard.press("Space")
          await t.page.locator(PANEL).waitFor()
          await settle(t)
          await t.page.keyboard.press("Home")
          await t.page.keyboard.press("ArrowDown")
          await t.page.keyboard.press("ArrowUp")
          await t.page.keyboard.press("End")
          await t.page.keyboard.press("Enter")
          await closed(t)
          t.eq(await log(t, "p-set"), "취소", "End → Enter")
          await focusIs(t, "p-set", "Enter 뒤 버튼")
          // 패널 안 Tab — 목록 → 해제 항목 → Enter로 해제
          await t.page.keyboard.press("Enter")
          await t.page.locator(PANEL).waitFor()
          await settle(t)
          await t.page.keyboard.press("Tab")
          t.ok(
            await t.page.evaluate(() =>
              document.activeElement?.matches(".kui-filter-pick-off")
            ),
            "Tab → 해제 항목"
          )
          t.eq(
            await t.css(`${PANEL} .kui-filter-pick-off`, "outline-width"),
            "2px",
            "해제 항목 고리"
          )
          await t.page.keyboard.press("Enter")
          await closed(t)
          t.eq(await log(t, "p-set"), "취소,null", "해제 항목 Enter")
          await focusIs(t, "p-set", "해제 뒤 버튼")
        },
      "UC-36-04 툴바 search + 이름 · 패널 dialog 「상태 필터」 · 목록 이름 · 버튼 이름에 값":
        async (t) => {
          await t.open()
          t.ok(
            /search "주문 필터"/.test(await t.aria("@bar")),
            await t.aria("@bar")
          )
          await openPick(t, "p-set")
          t.eq(
            await t.page.locator(PANEL).getAttribute("aria-label"),
            "상태 필터",
            "패널 이름"
          )
          t.eq(
            await t.page
              .locator(`${PANEL} [role="listbox"]`)
              .getAttribute("aria-label"),
            "상태",
            "목록 이름"
          )
          t.ok(
            /option "배송 중" \[selected\]/.test(
              await t.page.locator(PANEL).ariaSnapshot()
            ),
            "고른 행"
          )
          await t.page.keyboard.press("Escape")
          await closed(t)
          t.ok(
            /button "상태 배송 중"/.test(await t.aria("@p-set")),
            await t.aria("@p-set")
          )
          t.eq(
            await t.$(pick("p-set")).getAttribute("aria-expanded"),
            "false",
            "aria-expanded"
          )
        },
      "UC-36-05 · 명세 테스트 — 필터를 골라도 스크롤과 목록 위치가 같음 · replace · 1페이지 조건 줄":
        async (t) => {
          await t.open({ page: "2" })
          await hydrated(t, pick("bar-st"))
          await t.page.evaluate(() => window.scrollTo(0, 20))
          await t.wait(100)
          // 버튼에 포커스를 줄 때 브라우저가 헤더 밑의 버튼을 보이게 당긴다 — 그 뒤부터 측정한다
          await t.$(pick("bar-st")).focus()
          // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪)
          await t.still(":focus", { frames: 3 })
          await t.wait(100)
          const sy = await t.page.evaluate(() => scrollY)
          t.ok(sy > 0, "내려온 위치")
          const y = (await t.rect("@bar-list")).y
          const hist = await t.page.evaluate(() => history.length)
          // 패널이 나타나는 동안 곧바로 누른다 — 커지는 모션이 있으면 react-aria가 항목을 맞추려고 페이지를 내린다
          await t.$(pick("bar-st")).click()
          await option(t, "배송 중").click()
          await t.page.waitForURL(/st=/)
          await t.page.waitForFunction(() =>
            /상태: 배송 중/.test(
              document.querySelector('[data-testid="bar-chips"]').textContent
            )
          )
          await t.wait(200)
          t.eq(await t.page.evaluate(() => scrollY), sy, "스크롤")
          t.eq((await t.rect("@bar-list")).y, y, "목록 위치")
          t.eq(await t.page.evaluate(() => history.length), hist, "replace")
          t.ok(!url(t).searchParams.has("page"), "1페이지")
          t.eq(await t.$(value("bar-st")).textContent(), "배송 중", "주소의 값")
          // 칩 해제로 값이 풀림
          await t.page
            .locator('[data-testid="bar-chips"]')
            .getByRole("link", { name: "상태: 배송 중 필터 해제" })
            .click()
          await t.page.waitForURL((u) => !u.searchParams.has("st"))
          await t.page.waitForFunction(
            () =>
              !document.querySelector(
                '[data-testid="bar-st"] .kui-filter-pick-value'
              )
          )
          t.eq((await t.rect("@bar-list")).y, y, "해제 뒤 위치")
        },
      "UC-36-06 왼쪽 패널 — 링크로 이동 · 지금 것 본문색 600(강조색 아님) · 체크 항목 켜고 끄기 · replace · 같은 문서":
        async (t) => {
          await t.open({ theme: "web" })
          const P = '[data-testid="panel"]'
          await hydrated(t, `${P} a`)
          await t.page.evaluate(() => (window.__same = 1))
          const hist = await t.page.evaluate(() => history.length)
          const all = t.page.locator(P).getByRole("link", { name: "전체" })
          t.eq(await all.getAttribute("aria-current"), "true", "처음 전체")
          const box = t.page.locator(P).getByRole("link", { name: "박스 128" })
          await box.click()
          await t.page.waitForURL(/cat=box/)
          await t.page.waitForFunction(
            (s) =>
              document
                .querySelector(s)
                ?.querySelectorAll('a[aria-current="true"]').length === 1 &&
              /박스/.test(
                document.querySelector(`${s} a[aria-current="true"]`)
                  .textContent
              ),
            P
          )
          t.eq(
            await t.css(`${P} a[aria-current="true"]`, "color"),
            await t.token(P, "foreground"),
            "본문색"
          )
          t.eq(
            await t.css(`${P} a[aria-current="true"]`, "font-weight"),
            "600",
            "600"
          )
          t.eq(
            await all.evaluate((e) => getComputedStyle(e).fontWeight),
            "400",
            "다른 항목 400"
          )
          // 체크 항목(여럿 · 주소)
          const eco = t.page.locator(P).getByRole("link", { name: "친환경" })
          await eco.click()
          await t.page.waitForURL(/tags=eco/)
          await t.page.waitForFunction(
            (s) =>
              [...document.querySelectorAll(`${s} a[aria-current="true"]`)]
                // 보이는 글만 — 체크 항목 끝의 숨긴 상태 말(결정 174 B5)은 빼고
                .map(
                  (a) => a.querySelector(".kui-filter-line-text")?.textContent
                )
                .includes("친환경"),
            P
          )
          t.eq(
            await t.css(
              `${P} a[aria-current="true"][data-kind="check"] .kui-filter-box`,
              "background-color"
            ),
            await t.token(P, "accent"),
            "네모 강조"
          )
          await t.page
            .locator(P)
            .getByRole("link", { name: "당일 출고" })
            .click()
          await t.page.waitForURL(/tags=eco\.fast/)
          await t.page.locator(P).getByRole("link", { name: "친환경" }).click()
          await t.page.waitForURL((u) => u.searchParams.get("tags") === "fast")
          await t.page
            .locator(P)
            .getByRole("link", { name: "재고 있음만" })
            .click()
          await t.page.waitForURL(/stock=1/)
          t.eq(url(t).searchParams.get("cat"), "box", "앞 조건 남음")
          t.eq(await t.page.evaluate(() => history.length), hist, "replace")
          t.eq(await t.page.evaluate(() => window.__same), 1, "같은 문서")
          t.ok(/heading "분류" \[level=3\]/.test(await t.aria(P)), "그룹 제목")
          t.eq(
            await t.page.locator(P).getByText("빈 그룹").count(),
            0,
            "빈 그룹은 그리지 않음"
          )
        },
      "UC-36-06 자바스크립트 꺼짐 — 왼쪽 패널 링크 이동 · 필터 버튼과 드로어 버튼은 하이드레이션 전 비활성(05 30-7 예외)":
        noJs(async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(`${t.base}/parts/filter`, { waitUntil: "load" })
          for (const id of ["bar-st", "p-none", "dr", "chip-pick"])
            t.eq(
              await t.$(pick(id)).getAttribute("disabled"),
              "",
              `${id} 비활성`
            )
          await t.page
            .locator('[data-testid="panel"]')
            .getByRole("link", { name: "완충재 1,204" })
            .click()
          await t.page.waitForURL(/cat=wrap/)
          t.eq(
            await t.page
              .locator('[data-testid="panel"] a[aria-current="true"]')
              .first()
              .textContent(),
            "완충재1,204",
            "지금 것"
          )
          // 검색은 GET 폼
          const input = t.page.locator('[data-testid="bar-search"] input')
          await input.fill("OR-401")
          await input.press("Enter")
          await t.page.waitForURL(/q=OR-401/)
        }),
      "UC-36-06 새 탭(플랫폼 키) — 원래 탭은 그대로": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="panel"] a')
        // 새 탭이 생기고 그 주소로 가기 시작할 때까지(다 받기는 검사하지 않음) — 부하의 파이어폭스는 탭이 생기는 데 2-20초 · 다 받는 데 11-25초가 걸렸다(측정)
        const wait = t.page
          .context()
          .waitForEvent("page", { timeout: NEW_TAB_TIMEOUT })
        await t.page
          .locator('[data-testid="panel"]')
          .getByRole("link", { name: "박스 128" })
          .click({ modifiers: ["ControlOrMeta"] })
        const p = await wait
        await p.waitForURL(/cat=box/, {
          waitUntil: "commit",
          timeout: NEW_TAB_TIMEOUT,
        })
        t.ok(!/cat=/.test(t.page.url()), "원래 탭")
        await p.close()
      },
      "05 10-25 체크 그룹에 onChange — 체크박스 28 · 여럿 고르기": async (
        t
      ) => {
        await t.open()
        const g = '[data-testid="panel"] [data-slot="checkbox-group"]'
        await hydrated(t, `${g} input`)
        t.ok(
          /group "주문 상태"/.test(await t.aria(g)),
          `그룹 이름 ${await t.aria(g)}`
        )
        await t.page.locator(g).getByText("배송 중").click()
        t.eq(await t.$("@panel-state").textContent(), "wait,ship", "켬")
        await t.page.locator(g).getByText("승인 대기").click()
        t.eq(await t.$("@panel-state").textContent(), "ship", "끔")
      },
      "UC-36-07 드로어 360 — 오른쪽 · 즉시 적용 · 아래 버튼 초기화(outline) · n개 보기(primary 버튼) · 누르면 닫히고 포커스는 버튼 · 넘침 0":
        async (t) => {
          await t.page.setViewportSize({ width: 360, height: 760 })
          await t.open()
          await openDrawer(t, "dr")
          const d = await t.rect(DLG)
          t.near(d.right, 360, 0.5, "오른쪽")
          t.eq(await t.overflow(), 0, "넘침")
          t.eq(
            await footer(t).locator(".kui-button").allInnerTexts(),
            ["초기화", "24개 보기"],
            "아래 버튼"
          )
          t.eq(
            await resetBtn(t).getAttribute("data-variant"),
            "outline",
            "초기화 테두리"
          )
          t.eq(
            await resultBtn(t).getAttribute("data-variant"),
            "primary",
            "primary 버튼"
          )
          await t.page
            .locator(DLG)
            .getByText("재고 있음만", { exact: true })
            .click()
          t.eq(await t.$("@dr-on").textContent(), "stock", "즉시 적용")
          await waitText(t, "dr-total", "20")
          await t.page.waitForFunction(
            () =>
              document.querySelector("[data-filter-result]")?.textContent ===
              "20개 보기"
          )
          await resultBtn(t).click()
          await drawerGone(t)
          await focusIs(t, "dr", "닫힌 뒤 버튼")
          t.eq(await t.$("@dr-on").textContent(), "stock", "고른 것 그대로")
        },
      "UC-36-08 초기화 — 드로어는 열린 채 · 「실행 취소」가 다음 조건을 걸 때까지 · 너비 그대로 · onReset 없으면 버튼 하나(05 10-28)":
        async (t) => {
          await t.open()
          await openDrawer(t, "dr")
          const box = (name) =>
            t.page.locator(DLG).getByText(name, { exact: true })
          await box("재고 있음만").click()
          await box("묶음 할인").click()
          t.eq(await t.$("@dr-on").textContent(), "stock,bundle", "둘")
          const w = (await resetBtn(t).boundingBox()).width
          await resetBtn(t).click()
          t.eq(await t.$("@dr-on").textContent(), "", "모두 풀림")
          t.ok(await t.page.locator(DLG).isVisible(), "드로어 열린 채")
          t.eq(await shownText(resetBtn(t)), "실행 취소", "실행 취소")
          t.eq((await resetBtn(t).boundingBox()).width, w, "너비 그대로")
          await t.wait(1500)
          t.eq(await shownText(resetBtn(t)), "실행 취소", "초를 세지 않음")
          await resetBtn(t).click()
          t.eq(
            await t.$("@dr-on").textContent(),
            "stock,bundle,sold",
            "되살아남(앱의 onUndo)"
          )
          t.eq(await shownText(resetBtn(t)), "초기화", "다시 초기화")
          await resetBtn(t).click()
          t.eq(await shownText(resetBtn(t)), "실행 취소", "다시 실행 취소")
          await box("묶음 할인").click()
          t.eq(await shownText(resetBtn(t)), "초기화", "다음 조건을 걸면 걷힘")
          await t.page.keyboard.press("Escape")
          await drawerGone(t)
          await openDrawer(t, "dr-left")
          t.eq(
            await footer(t).locator(".kui-button").allInnerTexts(),
            ["24개 보기"],
            "버튼 하나"
          )
        },
      "UC-36-09 드로어 버튼 이름 — 「필터, 적용된 필터 2개」 · 수 배지 70 · 0개는 「필터」만 · 배지 없음(05 10-27)":
        async (t) => {
          await t.open({ theme: "web" })
          const b = pick("dr")
          t.ok(/button "필터"$/m.test(await t.aria(b)), await t.aria(b))
          t.eq(
            await t.page.locator(`${b} [data-slot="count-badge"]`).count(),
            0,
            "배지 없음"
          )
          await openDrawer(t, "dr")
          const box = (name) =>
            t.page.locator(DLG).getByText(name, { exact: true })
          await box("재고 있음만").click()
          await box("묶음 할인").click()
          await t.page.keyboard.press("Escape")
          await drawerGone(t)
          t.ok(
            /button "필터, 적용된 필터 2개"/.test(await t.aria(b)),
            await t.aria(b)
          )
          const badge = `${b} [data-slot="count-badge"]`
          t.eq(await t.$(badge).textContent(), "2", "배지 수")
          t.eq(
            await t.css(badge, "background-color"),
            await t.token(b, "accent"),
            "배지 강조색"
          )
          t.eq(
            await t.$(badge).getAttribute("aria-hidden"),
            "true",
            "읽지 않음"
          )
        },
      "UC-36-10 드로어 안 Tab이 돎 · Esc · × · 바깥 — 닫히고 포커스는 버튼 · 고른 조건 그대로 · 드로어 이름":
        async (t) => {
          await t.open()
          await hydrated(t, pick("dr"))
          await t.$(pick("dr")).focus()
          await t.page.keyboard.press("Enter")
          await t.page.locator(DLG).waitFor()
          await settle(t)
          t.eq(
            await t.page.locator(DLG).getAttribute("aria-label"),
            "필터",
            "이름"
          )
          await t.page
            .locator(DLG)
            .getByText("재고 있음만", { exact: true })
            .click()
          for (let i = 0; i < 8; i++) {
            await t.page.keyboard.press("Tab")
            t.ok(
              await t.page.evaluate(
                (s) =>
                  document.querySelector(s).contains(document.activeElement),
                DLG
              ),
              `Tab ${i} 안`
            )
          }
          await t.page.keyboard.press("Escape")
          await drawerGone(t)
          await focusIs(t, "dr", "Esc 뒤")
          await openDrawer(t, "dr")
          await t.page
            .locator(DLG)
            .getByRole("button", { name: "필터 닫기" })
            .click()
          await drawerGone(t)
          await focusIs(t, "dr", "× 뒤")
          await openDrawer(t, "dr")
          await t.page.mouse.click(4, 300)
          await drawerGone(t)
          await focusIs(t, "dr", "바깥 뒤")
          t.eq(await t.$("@dr-on").textContent(), "stock", "조건 그대로")
        },
      "05 10-27 불러오는 동안 primary 버튼은 앞 글 · 처리 중(다시 눌러도 안 닫힘) · 0건은 앱의 글":
        async (t) => {
          await t.open()
          await openDrawer(t, "dr")
          await t.page
            .locator(DLG)
            .getByText("재고 있음만", { exact: true })
            .click()
          t.eq(await shownText(resultBtn(t)), "24개 보기", "앞 글")
          t.eq(
            await resultBtn(t).getAttribute("data-pending"),
            "true",
            "처리 중"
          )
          t.eq(
            await resultBtn(t).evaluate((e) => getComputedStyle(e).opacity),
            "1",
            "흐리지 않음"
          )
          await resultBtn(t).click({ force: true })
          t.ok(await t.page.locator(DLG).isVisible(), "눌러도 안 닫힘")
          await t.page.waitForFunction(
            () =>
              document.querySelector("[data-filter-result]")?.textContent ===
              "20개 보기"
          )
          for (const name of ["묶음 할인", "품절 상품 포함 안 함"])
            await t.page.locator(DLG).getByText(name, { exact: true }).click()
          await waitText(t, "dr-total", "0")
          await t.page.waitForFunction(
            () =>
              document.querySelector("[data-filter-result]")?.textContent ===
              "결과 보기"
          )
        },
      "UC-36-11 고른 값을 다시 고르면 해제(대런 · 복원-D) · 해제 없는 버튼은 그대로 · 연달아 고르면 마지막 하나":
        async (t) => {
          await t.open()
          await openPick(t, "p-set")
          await option(t, "배송 중").click()
          await closed(t)
          t.eq(await log(t, "p-set"), "null", "다시 고르면 해제")
          await openPick(t, "p-fixed")
          await option(t, "최근 7일").click()
          await closed(t)
          t.eq(await log(t, "p-fixed"), "", "해제 없음 — 그대로")
          t.eq(await t.$(value("p-fixed")).textContent(), "최근 7일", "값")
          await openPick(t, "p-none")
          await option(t, "승인 대기").click()
          await closed(t)
          await openPick(t, "p-none")
          await option(t, "취소").click()
          await closed(t)
          t.eq(await log(t, "p-none"), "승인 대기,취소", "차례")
          t.eq(await t.$(value("p-none")).textContent(), "취소", "마지막 하나")
          t.eq(await t.page.locator(value("p-none")).count(), 1, "영역 하나")
        },
      "W2 판정 2-6 — 필터 바 검색 필드 224-320(넓으면 320 · 남는 너비는 정렬 앞 빈자리) · 부모가 「검색 224 + 필터 + 정렬」을 담으면 한 줄 · 부모 400 아래 검색 꽉":
        async (t) => {
          const bar = '[data-testid="bar"]'
          const measure = () =>
            t.$(bar).evaluate((el) => {
              const kids = [...el.children].filter(
                (e) => e.getBoundingClientRect().width > 0
              )
              const mid = (e) => {
                const b = e.getBoundingClientRect()
                return b.top + b.height / 2
              }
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
          await t.open()
          let m = await measure()
          t.near(m.search, 320, 0.5, "넓으면 검색 320")
          t.ok(Math.max(...m.mids) - Math.min(...m.mids) < 1, `한 줄 ${m.mids}`)
          for (const w of [640, 720]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            m = await measure()
            t.ok(m.w >= m.need, `${w} 부모 ${m.w} ≥ 한 줄 최소 ${m.need}`)
            t.ok(
              Math.max(...m.mids) - Math.min(...m.mids) < 1,
              `${w} 한 줄 ${m.mids}`
            )
            t.ok(
              m.search >= 223.5 && m.search <= 320.5,
              `${w} 검색 ${m.search}`
            )
            // 조각 높이 — 검색 필드가 세로로 늘지 않음(규칙이 안쪽 search-field까지 닿으면 224)
            t.ok(
              Math.max(...m.hs) - Math.min(...m.hs) < 1,
              `${w} 조각 높이 같음 ${m.hs}`
            )
          }
          await t.page.setViewportSize({ width: 360, height: 800 })
          await t.open()
          m = await measure()
          t.ok(m.w < 400, `360 부모 ${m.w}`)
          t.near(m.search, m.w, 0.6, "부모 400 아래 검색 꽉")
        },
      "UC-36-12 · 명세 테스트 — 좁으면 버튼이 다음 줄 · 글이 안 꺾임 · 사이 8 · 긴 값은 부모까지 · 360 · 320 넘침 0":
        async (t) => {
          await t.open()
          const a = await t.rect(pick("bar-st"))
          const b = await t.rect(pick("bar-pm"))
          t.near(b.x - a.right, 8, 0.5, "사이 8")
          t.eq(a.y, b.y, "한 줄")
          for (const [d] of DENS)
            for (const w of [360, 320]) {
              await t.page.setViewportSize({ width: w, height: 800 })
              await t.open({ density: d })
              t.eq(await t.overflow(), 0, `${d} ${w} 넘침`)
              for (const id of ["bar-st", "bar-pm", "p-fixed", "chip-pick"]) {
                const name = `${pick(id)} .kui-filter-pick-name`
                const lh = parseFloat(await t.css(name, "line-height"))
                t.ok((await t.rect(name)).h < lh * 1.5, `${d} ${w} ${id} 한 줄`)
              }
              const row = await t.rect("@long-row")
              for (const id of ["p-ko", "p-en"])
                t.ok(
                  (await t.rect(pick(id))).right <= row.right + 0.5,
                  `${d} ${w} ${id} 부모까지`
                )
            }
          await t.page.setViewportSize({ width: 360, height: 800 })
          await t.open()
          t.ok(
            (await t.rect('[data-testid="bar"] [data-slot="search-field"]')).w >
              300,
            "검색 꽉"
          )
          t.ok(
            (await t.rect(pick("bar-st"))).y >
              (await t.rect('[data-testid="bar"] [data-slot="search-field"]'))
                .y,
            "다음 줄"
          )
        },
      "UC-36-13 밀도 — 버튼 --c-h · 칩 줄 옆 32(05 10-26) · 정렬도 32 · 패널과 드로어는 스코프 밀도":
        async (t) => {
          for (const [d, h] of DENS) {
            await t.open({ density: d })
            t.eq((await t.rect(pick("bar-st"))).h, h, `${d} 버튼`)
            t.eq((await t.rect(pick("chip-pick"))).h, 32, `${d} 칩 옆`)
            t.eq((await t.rect("@chip-sort")).h, 32, `${d} 정렬 칩 옆`)
            t.eq((await t.rect(pick("dr"))).h, h, `${d} 드로어 버튼`)
            t.eq(
              await t.css(pick("chip-pick"), "font-size"),
              d === "compact" ? "12px" : "14px",
              `${d} 칩 옆 글 --x`
            )
            await openPick(t, "p-none")
            t.eq(
              (await option(t, "승인 대기").boundingBox()).height,
              h,
              `${d} 패널의 항목`
            )
            await t.page.keyboard.press("Escape")
            await closed(t)
          }
          await t.open({ density: "compact" })
          await openDrawer(t, "dr-roomy")
          t.eq(
            Math.round((await resultBtn(t).boundingBox()).height),
            48,
            "넉넉 스코프의 드로어"
          )
        },
      "05 10-24 placement — 왼쪽 드로어 · bottom sheet(59 — 손잡이와 ×)":
        async (t) => {
          await t.open()
          await openDrawer(t, "dr-left")
          t.near((await t.rect(DLG)).x, 0, 0.5, "왼쪽")
          let lines = await sheetLines(t, DLG)
          t.eq(
            lines.start,
            lines.title,
            `왼쪽 드로어 행 상자 = 제목 시작선(${lines.at} — 결정 225)`
          )
          await t.page.keyboard.press("Escape")
          await drawerGone(t)
          await openDrawer(t, "dr-bottom")
          lines = await sheetLines(t, DLG)
          t.eq(
            lines.start,
            lines.title,
            `bottom sheet 행 상자 = 제목 시작선(${lines.at} — 결정 225)`
          )
          const r = await t.rect(DLG)
          const vh = await t.page.evaluate(() => innerHeight)
          t.near(r.bottom, vh, 0.5, "아래")
          t.eq(
            await t.page
              .locator(`${DLG} [data-slot="bottom-sheet"] .kui-sheet-handle`)
              .count(),
            1,
            "손잡이"
          )
          t.eq(
            await t.page
              .locator(DLG)
              .getByRole("button", { name: "필터 닫기" })
              .count(),
            1,
            "×"
          )
          t.eq(
            await footer(t).locator(".kui-button").allInnerTexts(),
            ["초기화", "24개 보기"],
            "아래 버튼"
          )
        },
      "결정 162 G23-2 · 3 placement=auto — 화면 768 위 오른쪽 드로어 · 아래 bottom sheet(하나) · 열린 채 임계값을 넘으면 닫지 않고 놓임만 바뀜":
        async (t) => {
          const where = () =>
            t.page.evaluate((dlg) => {
              const d = document.querySelector(dlg)
              const r = d.getBoundingClientRect()
              return {
                sheet: !!d.querySelector('[data-slot="bottom-sheet"]'),
                right: Math.abs(r.right - innerWidth),
                bottom: Math.abs(r.bottom - innerHeight),
                x: r.x,
              }
            }, DLG)
          for (const [w, sheet] of [
            [768, false],
            [767, true],
          ]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            await openDrawer(t, "dr-auto")
            const m = await where()
            t.eq(m.sheet, sheet, `${w} bottom sheet`)
            if (sheet) t.ok(m.bottom < 0.5, `${w} 아래에 붙음`)
            else t.ok(m.right < 0.5 && m.x > 0, `${w} 오른쪽 드로어`)
            await t.page.keyboard.press("Escape")
            await drawerGone(t)
          }
          // 열린 채 767 → 1024: 닫히지 않고 오른쪽 드로어로
          await openDrawer(t, "dr-auto")
          await t.page.setViewportSize({ width: 1024, height: 800 })
          await t.page.locator(DLG).waitFor({ state: "visible" })
          await settle(t)
          const m = await where()
          t.eq(m.sheet, false, "넓힌 뒤 오른쪽 드로어")
          t.ok(m.right < 0.5, "넓힌 뒤 오른쪽에 붙음")
          // 놓임이 바뀌어도 여는 버튼은 같은 요소 — 닫으면 포커스가 그 버튼으로 돌아감(APG Dialog (Modal) · WCAG 2.4.3)
          await t.page.keyboard.press("Escape")
          await drawerGone(t)
          t.ok(
            await t.page.evaluate(
              (sel) => document.activeElement === document.querySelector(sel),
              pick("dr-auto")
            ),
            "놓임이 바뀐 뒤 닫으면 포커스가 여는 버튼으로"
          )
        },
      "링크 스타일 드로어 — 안의 링크는 드로어를 닫지 않음(즉시 적용) · 초기화는 주소 · 「실행 취소」는 앞 주소 · 기록을 더하지 않음":
        async (t) => {
          // 하이드레이션 전: 앞 화면(기록 한 항목)만 만든다 — 다음 줄에서 이 페이지를 다시 연다
          await t.page.goto(`${t.base}/icon.svg`)
          // 하이드레이션 전 읽기: history.length만 — 붙기가 바꾸지 않는다(다음 드로어 열기는 hydrated 뒤)
          await t.page.goto(`${t.base}/parts/filter?cat=box&stock=1`, {
            waitUntil: "load",
          })
          const hist = await t.page.evaluate(() => history.length)
          await openDrawer(t, "dr-link")
          t.ok(
            /button "필터, 적용된 필터 2개"/.test(await t.aria("@dr-link")),
            "수"
          )
          await t.page
            .locator(DLG)
            .getByRole("link", { name: "완충재 1,204" })
            .click()
          await t.page.waitForURL(/cat=wrap/)
          await t.wait(300)
          t.ok(await t.page.locator(DLG).isVisible(), "드로어 그대로")
          await resetBtn(t).click()
          await t.page.waitForURL((u) => !u.search.includes("cat"))
          t.ok(!url(t).searchParams.has("stock"), "모두 풂")
          await t.page.waitForFunction(
            () =>
              document
                .querySelector('[role="dialog"] [data-filter-reset]')
                ?.getAttribute("href") === "/parts/filter?cat=wrap&stock=1"
          )
          t.eq(await shownText(resetBtn(t)), "실행 취소", "실행 취소")
          await resetBtn(t).click()
          await t.page.waitForURL(/cat=wrap&stock=1/)
          await t.page.waitForFunction(() =>
            document
              .querySelector('[role="dialog"] [data-filter-reset]')
              ?.textContent.startsWith("초기화")
          )
          t.eq(await t.page.evaluate(() => history.length), hist, "기록 수")
        },
      "패널 — 보기 0개는 「항목이 없습니다」 · 비활성 보기는 건너뜀 · 많은 보기는 패널 안 스크롤 · 비활성 버튼 루트 0.5":
        async (t) => {
          await t.open()
          await openPick(t, "p-empty")
          t.ok(
            /항목이 없습니다/.test(await t.page.locator(PANEL).innerText()),
            "빈 글"
          )
          await t.page.keyboard.press("Escape")
          await closed(t)
          await hydrated(t, pick("p-opt"))
          await t.$(pick("p-opt")).focus()
          await t.page.keyboard.press("Enter")
          await t.page.locator(PANEL).waitFor()
          await settle(t)
          await t.page.keyboard.press("Home")
          await t.page.keyboard.press("ArrowDown")
          await t.page.keyboard.press("Enter")
          await closed(t)
          t.eq(await log(t, "p-opt"), "virtual", "카드를 건너뜀")
          await t.page.setViewportSize({ width: 1280, height: 600 })
          await t.$(pick("p-many")).scrollIntoViewIfNeeded()
          await openPick(t, "p-many")
          const s = await t.page
            .locator(PANEL)
            .evaluate((e) => [e.scrollHeight, e.clientHeight])
          t.ok(s[0] > s[1], `패널 안 스크롤 ${s}`)
          t.ok(
            (await t.rect(PANEL)).bottom <=
              (await t.page.evaluate(() => innerHeight)) + 0.5,
            "화면 안"
          )
          await t.page.keyboard.press("End")
          t.ok(await option(t, "거래처 40").isVisible(), "끝 항목에 닿음")
          await t.page.keyboard.press("Escape")
          await closed(t)
          const dis = pick("p-dis")
          t.eq(await t.$(dis).getAttribute("disabled"), "", "비활성")
          t.eq(await t.css(dis, "opacity"), "0.5", "루트 0.5")
          t.eq(
            await t.css(`${dis} .kui-label`, "opacity"),
            "1",
            "안은 다시 흐리지 않음"
          )
          t.eq(await t.$(dis).getAttribute("title"), null, "title 없음")
        },
      "포커스 링 2px — 버튼 · 칸의 줄은 안쪽 · 올림은 크기 그대로": async (
        t
      ) => {
        await t.open({ theme: "web" })
        await hydrated(t, pick("p-none"))
        await t.$(pick("p-none")).focus()
        await t.page.keyboard.press("Shift+Tab")
        await t.page.keyboard.press("Tab")
        t.eq(await t.css(pick("p-none"), "outline-width"), "2px", "버튼 고리")
        t.eq(await t.css(pick("p-none"), "outline-offset"), "2px", "띄움 2")
        // 포커스 · 올림이 건 스크롤이 멈춘 뒤의 상자(세 프레임 같음) — 바로 읽으면 웹킷이 다음 프레임에 굴리기 전 위치를 읽는다(부하 2026-12-02 y 856 ≠ 466)
        const r = await t.box(pick("p-none"), { frames: 3 })
        await t.$(pick("p-none")).hover()
        await t.wait(200)
        t.eq(
          await t.css(pick("p-none"), "background-color"),
          await t.token(pick("p-none"), "hover"),
          "올림 hover"
        )
        t.eq(
          await t.size(pick("p-none"), { frames: 3 }),
          t.sizeOf(r),
          "크기 그대로"
        )
        const line = '[data-testid="panel"] a >> nth=1'
        await t.$(line).focus()
        // 사파리 엔진은 링크를 Option+Tab으로만 옮긴다(브라우저 설정)
        const mod = t.engine === "webkit" ? "Alt+" : ""
        await t.page.keyboard.press(`${mod}Shift+Tab`)
        await t.page.keyboard.press(`${mod}Tab`)
        t.ok(
          await t.$(line).evaluate((e) => e === document.activeElement),
          "항목에 포커스"
        )
        t.eq(await t.css(line, "outline-width"), "2px", "항목 고리")
        t.eq(await t.css(line, "outline-offset"), "-2px", "항목 안쪽")
        const lr = await t.box(t.$(line), { frames: 3 })
        await t.$(line).hover()
        await t.wait(200)
        t.eq(
          await t.css(line, "background-color"),
          await t.token(line, "hover"),
          "항목 올림"
        )
        t.eq(
          await t.size(t.$(line), { frames: 3 }),
          t.sizeOf(lr),
          "항목 크기 그대로"
        )
      },
      "UC-36-14 강제 색상 — 점선 · 값 영역 테두리 · 지금 항목 왼쪽 2px": forced(
        async (t) => {
          await t.open({ cat: "box" })
          t.eq(await t.css(pick("p-set"), "border-top-style"), "dashed", "점선")
          t.eq(
            await t.css(value("p-set"), "border-top-width"),
            "1px",
            "값 영역"
          )
          const cur = '[data-testid="panel"] a[aria-current="true"]'
          t.eq(await t.css(cur, "border-left-width"), "2px", "지금 항목")
          const other = '[data-testid="panel"] a:not([aria-current]) >> nth=0'
          t.eq(
            (await t.rect(cur)).x,
            (await t.rect(other)).x,
            "항목 위치 그대로"
          )
        }
      ),
      "UC-36-14 동작 줄이기 — 패널과 드로어가 모션 없이": reduced(async (t) => {
        await t.open()
        await hydrated(t, pick("p-none"))
        await t.$(pick("p-none")).click()
        await t.page.locator(PANEL).waitFor()
        const anim = await t.page
          .locator('[data-slot="filter-pick-panel"]')
          .evaluate((e) =>
            e.getAnimations().map((a) => a.effect?.getTiming().duration)
          )
        t.ok(
          anim.every((d) => Number(d) < 1),
          `패널 모션 ${JSON.stringify(anim)}`
        )
        await t.page.keyboard.press("Escape")
        await closed(t)
        await t.$(pick("dr")).click()
        await t.page.locator(DLG).waitFor()
        t.ok(
          parseFloat(
            await t.css('[data-slot="drawer"]', "transition-duration")
          ) < 0.001,
          "드로어"
        )
        t.eq(
          await t.page.locator(DLG).evaluate(
            (e) =>
              e
                .closest(".kui-backdrop")
                ?.getAnimations({ subtree: true })
                .filter((a) => Number(a.effect?.getTiming().duration) > 1)
                .length ?? 0
          ),
          0,
          "드로어 모션"
        )
      }),
      "열린 패널 axe 0 — 네 테마(값 · 해제 항목)": openAxe((t) =>
        openPick(t, "p-set")
      ),
      "빈 패널 axe 0 — 네 테마": openAxe((t) => openPick(t, "p-empty")),
      "열린 드로어 axe 0 — 네 테마(걸린 조건 · 처리 중 없음)": openAxe(
        async (t) => {
          await openDrawer(t, "dr")
          await t.page
            .locator(DLG)
            .getByText("재고 있음만", { exact: true })
            .click()
          await waitText(t, "dr-total", "20")
        }
      ),
      "열린 링크 드로어(왼쪽 패널이 안에) axe 0 — 네 테마": openAxe((t) =>
        openDrawer(t, "dr-link")
      ),
      "열린 bottom sheet axe 0 — 네 테마": openAxe((t) =>
        openDrawer(t, "dr-bottom")
      ),
      "인쇄 — 필터 바 · 드로어 버튼 숨김": async (t) => {
        await t.open()
        await t.page.emulateMedia({ media: "print" })
        t.eq(await t.css("@bar", "display"), "none", "필터 바")
        t.eq(await t.css(pick("dr"), "display"), "none", "드로어 버튼")
      },
      "다크 — 점선 · 값 영역 · 지금 항목의 색은 역할 그대로": async (t) => {
        await t.open({ theme: "admin", mode: "dark", cat: "box" })
        const b = pick("p-set")
        t.eq(
          await t.css(b, "border-top-color"),
          await t.token(b, "control-line"),
          "점선"
        )
        t.eq(
          await t.css(value("p-set"), "background-color"),
          await t.token(b, "surface-secondary"),
          "값 영역"
        )
        const cur = '[data-testid="panel"] a[aria-current="true"]'
        t.eq(
          await t.css(cur, "color"),
          await t.token(cur, "foreground"),
          "지금 항목"
        )
      },
    },
  },
]
