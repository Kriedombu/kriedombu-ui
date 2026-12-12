// 황금 오류 화면(결정 198 ④ E2) — check:golden-app이 홀로 선 앱(일반 빌드)을 띄워 없는 주소 · 던지는 경로를 열어 잰다
//  - 없는 주소 → 응답 404 · ErrorState 하나 · h1 「오류 404 — …」 하나 · main 하나 · 초점이 제목(focusTitle)
//  - 던지는 경로(THROW_ROUTE — 요청마다 그리며 서버에서 던짐) → error.tsx: ErrorState 500 · 다시 시도 · 초점이 제목 · 오류 글이 화면에 없음
//  global-error는 뿌리 레이아웃이 던져야 떠서 여기서는 재지 않는다(빌드 · 글 대조 — 실행은 견본 앱 시험 tests/screens/screen-fail.mjs)
import { chromium } from "playwright"

import { runUnit, unitLimit } from "./line-timeout.mjs"
import { startServer } from "./server.mjs"

/** 그리다 던지는 경로 — 빌드 때 미리 그리지 않게 요청마다(force-dynamic) */
export const THROW_ROUTE = "/kui-throw"
export const THROW_MESSAGE = "kui-golden-throw"
export const THROW_PAGE = `export const dynamic = "force-dynamic"

export default function Page() {
  throw new Error("${THROW_MESSAGE}")
}
`
/** 판 하나가 던지는 경로(E5) — 판 경계(golden/panel-boundary.tsx) 안의 서버 부품이 던진다. 페이지 머리 · 다른 판은 그대로여야 */
export const PANEL_ROUTE = "/kui-panel-throw"
export const PANEL_MESSAGE = "kui-golden-panel-throw"
export const panelThrowPage = (
  from
) => `import { OverviewPage, Panel, Columns } from "kriedombu-ui"

import PanelBoundary from "${from}"

export const dynamic = "force-dynamic"

function Broken(): never {
  throw new Error("${PANEL_MESSAGE}")
}

export default function Page() {
  return (
    <OverviewPage header={{ title: "판 경계" }}>
      <Columns>
        <Panel title="깨진 판" headingLevel={2}>
          <PanelBoundary>
            <Broken />
          </PanelBoundary>
        </Panel>
        <Panel title="멀쩡한 판" headingLevel={2}>
          <p data-testid="ok-panel">그대로입니다</p>
        </Panel>
      </Columns>
    </OverviewPage>
  )
}
`
const MISSING = "/kui-missing-route"
const LIMIT = unitLimit(60_000)
// 제목 초점 기다림 — 줄 한도 안에서 끝나야 「초점 없음」 글이 남는다(줄 멈춤으로 덮이지 않게)
const FOCUS_MS = Math.min(15_000, Math.floor(LIMIT / 3))

/** cwd의 next start를 띄워 오류 화면 둘을 잰다 — 돌려줌: 빨강 글 목록 */
export async function goldenErrors(cwd) {
  const fails = []
  const server = await startServer("GOLDEN_ERR_PORT", { cwd })
  const browser = await chromium.launch()
  const look = (page) =>
    page.evaluate(() => ({
      err: document.querySelectorAll('[data-slot="error-state"]').length,
      mains: document.querySelectorAll("main").length,
      h1: [...document.querySelectorAll("h1")].map((h) => h.textContent),
      retry: document.querySelectorAll("[data-error-retry]").length,
      body: document.body.innerText,
    }))
  const focused = (page) =>
    page
      .waitForFunction(
        () => document.activeElement?.matches("h1.kui-error-title"),
        null,
        { timeout: FOCUS_MS }
      )
      .then(
        () => true,
        () => false
      )
  // 줄마다 따로 잡는다 — 한 줄이 멈춰도 다른 줄을 잰다
  const unit = (name, fn) =>
    runUnit(name, LIMIT, fn).catch((x) =>
      fails.push(`${name} 재기 — ${x.message.split("\n")[0]}`)
    )
  try {
    await unit("황금 not-found", async (own) => {
      const ctx = own(await browser.newContext({ locale: "ko-KR" }))
      const page = await ctx.newPage()
      // 붙기 전: 응답 코드를 먼저 읽고, 붙은 뒤의 제목 초점은 아래 focused가 기다린다
      const res = await page.goto(server.base + MISSING)
      if (res?.status() !== 404)
        fails.push(
          `황금 not-found — 없는 주소의 응답 ${res?.status()}(404여야)`
        )
      const ok = await focused(page)
      const v = await look(page)
      if (
        v.err !== 1 ||
        v.mains !== 1 ||
        v.h1.length !== 1 ||
        !/^오류 404 — /.test(v.h1[0] ?? "")
      )
        fails.push(
          `황금 not-found — ErrorState ${v.err} · main ${v.mains} · h1 ${JSON.stringify(v.h1)}`
        )
      if (!ok)
        fails.push("황금 not-found — 제목에 초점이 가지 않는다(focusTitle)")
    })
    await unit("황금 error", async (own) => {
      const ctx = own(await browser.newContext({ locale: "ko-KR" }))
      const page = await ctx.newPage()
      // 붙기 전: 서버에서 던진 경로 — 오류 화면은 붙은 뒤 제목 초점까지 아래 focused가 기다린다
      await page.goto(server.base + THROW_ROUTE)
      const ok = await focused(page)
      const v = await look(page)
      if (
        v.err !== 1 ||
        v.mains !== 1 ||
        v.h1.length !== 1 ||
        !/^오류 500 — /.test(v.h1[0] ?? "")
      )
        fails.push(
          `황금 error — ErrorState ${v.err} · main ${v.mains} · h1 ${JSON.stringify(v.h1)}`
        )
      if (v.retry !== 1)
        fails.push(`황금 error — 다시 시도 ${v.retry}(하나여야)`)
      if (v.body.includes(THROW_MESSAGE))
        fails.push(
          "황금 error — 오류 글이 화면에 보인다(ErrorState는 메시지를 보이지 않는다)"
        )
      if (!ok) fails.push("황금 error — 제목에 초점이 가지 않는다(focusTitle)")
    })
    await unit("황금 판 경계", async (own) => {
      const ctx = own(await browser.newContext({ locale: "ko-KR" }))
      const page = await ctx.newPage()
      // 붙기 전: 응답 코드를 먼저 읽고, 판 안 오류 칸은 아래 waitForFunction이 기다린다
      const res = await page.goto(server.base + PANEL_ROUTE)
      if (res?.status() !== 200)
        fails.push(
          `황금 판 경계 — 판 하나가 던진 페이지의 응답 ${res?.status()}(200이어야 — 페이지 전체가 오류가 됨)`
        )
      const shown = await page
        .waitForFunction(
          () =>
            document.querySelectorAll(
              '[data-slot="panel"] [data-slot="error-state"][data-variant="block"]'
            ).length === 1,
          null,
          { timeout: FOCUS_MS }
        )
        .then(
          () => true,
          () => false
        )
      const v = await page.evaluate(() => ({
        h1: [...document.querySelectorAll("h1")].map((h) => h.textContent),
        h3: [...document.querySelectorAll('[data-slot="error-state"] h3')].map(
          (h) => h.textContent
        ),
        retry: document.querySelectorAll(
          '[data-slot="error-state"] [data-error-retry]'
        ).length,
        ok: document.querySelectorAll('[data-testid="ok-panel"]').length,
        page: document.querySelectorAll('[data-variant="page"]').length,
        body: document.body.innerText,
      }))
      if (!shown)
        fails.push(
          `황금 판 경계 — 던진 판 안에 ErrorState block이 없다(h1 ${JSON.stringify(v.h1)} · 오류 한 장 ${v.page})`
        )
      if (JSON.stringify(v.h1) !== JSON.stringify(["판 경계"]) || v.ok !== 1)
        fails.push(
          `황금 판 경계 — 페이지 머리 · 다른 판이 그대로가 아니다(h1 ${JSON.stringify(v.h1)} · 멀쩡한 판 ${v.ok})`
        )
      if (shown && (v.h3.length !== 1 || v.retry !== 1))
        fails.push(
          `황금 판 경계 — 오류 제목 h3 ${v.h3.length} · 다시 시도 ${v.retry}(하나씩이어야)`
        )
      if (v.body.includes(PANEL_MESSAGE))
        fails.push("황금 판 경계 — 오류 글이 화면에 보인다")
    })
  } finally {
    await browser.close()
    server.stop()
  }
  return fails
}
