// 동작 시험 — 머리글 검색 (backlog 11 · B3 · 50 · 75). check:flow가 scripts/flow/*.mjs를 모두 읽어 돌린다
// 보일러플레이트: 좁은 폭 돋보기 → 위 서랍 → 검색어 → Enter → 결과 주소(?q=)로 옮기고 서랍이 닫힌다 · 자바스크립트 없이 넓은 폭 머리글 폼 ·
// 메뉴 서랍 안 검색. 이 레포의 견본 셸(웹 80 · 어드민 81)은 머리글 · 메뉴 서랍에 검색을 두지 않는다(19 SearchField는 화면 안 목록 검색 — 부품 시험 search-field)
// → 대상 없음. 셸에 검색이 생기면(머리글 · 상단바 · 메뉴 서랍 안의 role=search · input[type=search]) 이 모듈을 그 셸에 맞게 다시 쓰라고 빨강을 낸다
import { screens } from "../lib/paths.mjs"

export const name = "머리글 검색"

const SEARCH = "[role=search], input[type=search], [data-slot=search-field]"

export async function run({ browser, base }) {
  const found = []
  const shells = new Set()
  for (const width of [360, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    try {
      for (const s of screens()) {
        await page.goto(base + s.path, { waitUntil: "load" })
        const r = await page.evaluate((sel) => {
          const frame = document
            .querySelector("[data-slot=shell][data-demo]")
            ?.getAttribute("data-demo")
          const header = document.querySelector(
            "[data-slot=site-header], [data-slot=top-bar]"
          )
          return { frame, has: !!header?.querySelector(sel) }
        }, SEARCH)
        if (r.frame) shells.add(r.frame)
        if (r.has) found.push(`${s.path} @${width}`)
        // 메뉴 서랍 안
        const trigger = page
          .locator(
            "[data-slot=nav-drawer] button, [data-slot=side-nav-trigger] button, button[data-slot=side-nav-trigger]"
          )
          .filter({ visible: true })
          .first()
        if (width < 768 && (await trigger.count())) {
          await trigger.click()
          const dlg = page.getByRole("dialog").first()
          await dlg.waitFor({ timeout: 5000 })
          if (await dlg.locator(SEARCH).count())
            found.push(`${s.path} @${width} 메뉴 서랍`)
          await page.keyboard.press("Escape")
        }
      }
    } finally {
      await page.close()
    }
  }
  if (!shells.size) throw new Error("셸이 있는 견본 화면이 없다 — 잴 셸이 없다")
  if (found.length)
    throw new Error(
      `셸에 검색이 생겼다(${found.slice(0, 4).join(" · ")}) — 이 모듈을 그 셸의 검색 흐름(결과 주소 · 서랍 닫힘 · 자바스크립트 없이)으로 다시 쓴다`
    )
  return `대상 없음 — 셸(${[...shells].join(" · ")}) 머리글 · 메뉴 서랍에 검색이 없다`
}
