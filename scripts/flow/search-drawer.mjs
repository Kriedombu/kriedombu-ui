// 동작 시험 — 머리글 검색 (backlog 11 · B3). check:flow가 scripts/flow/*.mjs를 모두 읽어 돌린다
// 1. 좁은 폭: 돋보기 → 위 서랍 → 검색어 → Enter → 결과 주소(?q=)로 옮기고 서랍이 닫힌다(머리글은 레이아웃이라 닫지 않으면 열린 채)
//    돋보기가 없고 머리글에 검색 칸을 펼쳐 둔 셸이면 그 칸에 검색어 → Enter → 결과 주소(backlog 75 — 예전에는 돋보기가 없으면 2 · 3까지 통째로 건너뛰었다)
// 2. 자바스크립트 없이: 넓은 폭 머리글 칸에 검색어 → Enter → GET 폼이 결과 주소(?q=)로 간다
// 3. 좁은 폭 메뉴 서랍 안 검색(셸이 메뉴 서랍에 검색 칸을 둘 때): 메뉴 → 검색어 → Enter → 결과 주소로 옮기고 메뉴 서랍이 닫힌다(backlog 50)
//    첫 화면(/)과 프리셋 견본 첫 화면마다 — 메뉴 서랍에 검색 칸이 없는 셸은 건너뛴다
// 결과 화면 주소는 머리글 폼의 action에서 읽는다(잎마다 다르다). 머리글 검색이 360 · 1280 모두 없는 사이트면 1 · 2를 건너뛴다(3은 그대로) —
// 한 폭에만 있으면 실패(다른 폭에서 검색에 닿을 길이 없다)
// 둘 다 돌려 실패를 모아 한 번에 던진다
import { presetSamples } from "../lib/paths.mjs"

export const name = "머리글 검색"

const Q = "메뉴"
// 결과 주소(action?q=Q)에 닿기를 기다린다 — 못 닿으면 지금 주소를 적어 던진다
async function arrive(page, action) {
  await page
    .waitForURL(
      (u) => u.pathname === action.pathname && u.searchParams.get("q") === Q,
      { timeout: 10000 }
    )
    .catch(() => {
      throw new Error(
        `결과 주소(${action.pathname}?q=${Q})로 가지 않았다 — 지금 ${new URL(page.url()).pathname}${new URL(page.url()).search}`
      )
    })
}

export async function run({ browser, base }) {
  const failures = []

  // 1. 좁은 폭 — 서랍(돋보기 단추) 또는 머리글에 펼쳐 둔 칸
  let narrowMode = "없음"
  const narrow = await browser.newPage({
    viewport: { width: 360, height: 900 },
  })
  try {
    await narrow.goto(base + "/", { waitUntil: "load" })
    const trigger = narrow
      .locator("header [data-slot=header-search-trigger]")
      .filter({ visible: true })
      .first()
    const open = narrow
      .locator("header form[role=search]")
      .filter({ visible: true })
      .first()
    if (await trigger.count()) {
      narrowMode = "서랍"
      await trigger.click()
      const dialog = narrow.getByRole("dialog")
      await dialog.waitFor({ state: "visible", timeout: 5000 })
      const action = new URL(
        await dialog.locator("form[role=search]").getAttribute("action"),
        base
      )
      const field = dialog.getByRole("searchbox")
      await field.fill(Q)
      await field.press("Enter")
      await arrive(narrow, action)
      const closed = await dialog
        .waitFor({ state: "hidden", timeout: 3000 })
        .then(() => true)
        .catch(() => false)
      if (!closed)
        failures.push(
          `360 서랍: 검색을 보내 ${action.pathname}?q=${Q}로 옮겼는데 서랍이 열린 채다`
        )
    } else if (await open.count()) {
      narrowMode = "펼친 칸"
      const action = new URL(await open.getAttribute("action"), base)
      const field = open.getByRole("searchbox")
      await field.fill(Q)
      await field.press("Enter")
      await arrive(narrow, action)
    }
  } catch (e) {
    failures.push(`360 ${narrowMode}: ${e.message.split("\n")[0]}`)
  } finally {
    await narrow.close()
  }

  // 2. 자바스크립트 없이 — 넓은 칸 GET 폼
  let wide = false
  const ctx = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1280, height: 900 },
  })
  try {
    const page = await ctx.newPage()
    await page.goto(base + "/", { waitUntil: "load" })
    const form = page
      .locator("header form[role=search]")
      .filter({ visible: true })
      .first()
    wide = (await form.count()) > 0
    if (!wide && narrowMode !== "없음")
      throw new Error("머리글 검색 칸이 보이지 않는다(360에는 있다)")
    if (wide && narrowMode === "없음")
      failures.push(
        "360: 머리글에 돋보기도 펼친 검색 칸도 없다(1280에는 있다) — 좁은 폭에서 검색에 닿을 길이 없다"
      )
    if (!wide) throw new Error("건너뜀")
    const action = new URL(await form.getAttribute("action"), base)
    const field = form.getByRole("searchbox")
    await field.fill(Q)
    await field.press("Enter")
    await arrive(page, action)
  } catch (e) {
    if (e.message !== "건너뜀")
      failures.push(`1280 자바스크립트 없이: ${e.message.split("\n")[0]}`)
  } finally {
    await ctx.close()
  }

  // 3. 좁은 폭 — 메뉴 서랍 안 검색
  const homes = [...new Set(["/", ...presetSamples().map((s) => s.home)])]
  let menus = 0
  for (const home of homes) {
    const page = await browser.newPage({
      viewport: { width: 360, height: 900 },
    })
    try {
      await page.goto(base + home, { waitUntil: "load" })
      const trigger = page
        .locator("[data-slot=site-nav-mobile-trigger]")
        .filter({ visible: true })
        .first()
      if (!(await trigger.count())) continue
      await trigger.click()
      const menu = page.getByRole("dialog", { name: "메뉴" })
      await menu.waitFor({ state: "visible", timeout: 5000 })
      const form = menu.locator("form[role=search]")
      if (!(await form.count())) continue
      menus++
      const action = new URL(await form.getAttribute("action"), base)
      const field = form.getByRole("searchbox")
      await field.fill(Q)
      await field.press("Enter")
      await arrive(page, action)
      const closed = await menu
        .waitFor({ state: "hidden", timeout: 3000 })
        .then(() => true)
        .catch(() => false)
      if (!closed)
        failures.push(
          `${home} 360 메뉴 서랍 안 검색: ${action.pathname}?q=${Q}로 옮겼는데 메뉴 서랍이 열린 채다`
        )
    } catch (e) {
      failures.push(
        `${home} 360 메뉴 서랍 안 검색: ${e.message.split("\n")[0]}`
      )
    } finally {
      await page.close()
    }
  }

  if (failures.length) throw new Error(failures.join(" / "))
  const header =
    narrowMode === "없음" && !wide
      ? "머리글 검색 없음 — 360 · 1280 건너뜀"
      : `360 ${narrowMode} · 1280 자바스크립트 없이`
  return `${header} · 메뉴 서랍 안 검색 ${menus}곳`
}
