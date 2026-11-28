// 동작 시험 — 목록 상태를 주소에 (backlog 17 · B4). check:flow가 scripts/flow/*.mjs를 모두 읽어 돌린다
// 보일러플레이트 /kit/list의 짝은 견본 화면1(상품 목록 — 101 useListQuery · 35 필터 칸 · 37 칩 · 41 Pagination). 1280에서:
// 1. 필터 칸의 분류 · 재고 체크를 바꾸면 주소가 바뀌고(다른 조건은 남고 쪽 번호는 지움) 결과(칩 · 지금 고른 칸)가 따라온다
// 2. 쪽 번호(링크)가 주소를 바꾸고 aria-current가 옮겨 간다
// 3. 주소로 연 조건이 칸 · 칩에 그대로 보인다(새로고침 포함)
// 4. 자바스크립트 없이 검색 칸이 다른 조건을 지닌 채 ?q=로 간다(검색 칸이 GET 폼일 때 — 아니면 까닭을 돌려준다)
import { screens } from "../lib/paths.mjs"

export const name = "목록 상태 = 주소"

export async function run({ browser, base }) {
  const target = screens().find((s) => s.slug === "screen-1")
  if (!target) throw new Error("견본 화면 대장에 화면1(screen-1)이 없다")
  const PATH = target.path
  const q = (page, k) => new URL(page.url()).searchParams.get(k)
  const chips = (page) =>
    page
      .locator("[data-slot=filter-chips]")
      .first()
      .innerText()
      .catch(() => "")
  let note
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  try {
    // 2. 쪽 번호
    const res = await page.goto(base + PATH, { waitUntil: "load" })
    if (!res || res.status() >= 400)
      throw new Error(`${PATH} 응답 ${res?.status()}`)
    const pager = page.locator("[data-slot=pagination]").first()
    const p2 = pager.locator('a[href*="page=2"]').first()
    await p2.click()
    await page.waitForURL((u) => u.searchParams.get("page") === "2", {
      timeout: 5000,
    })
    await page.waitForTimeout(300)
    const cur = await pager
      .locator('[aria-current="page"]')
      .evaluateAll((as) => as.map((a) => a.textContent.trim()))
    if (!cur.some((t) => t.includes("2")))
      throw new Error(
        `2쪽으로 옮겼는데 aria-current가 2가 아니다(${cur.join(",")})`
      )

    // 1. 분류 — 쪽 번호를 지우고 칩이 따라온다
    const aside = page.locator("[data-slot=filter-panel]").first()
    const catLink = aside.locator('a[href*="cat="]').first()
    const cat = new URL(
      await catLink.getAttribute("href"),
      base
    ).searchParams.get("cat")
    await catLink.click()
    await page.waitForURL((u) => u.searchParams.get("cat") === cat, {
      timeout: 5000,
    })
    await page.waitForTimeout(300)
    if (q(page, "page"))
      throw new Error(
        `분류를 바꿨는데 쪽 번호(page=${q(page, "page")})가 남았다`
      )
    const c1 = await chips(page)
    if (!c1.trim()) throw new Error("분류를 걸었는데 칩이 없다")
    // 재고 체크 — 분류는 남는다
    const stockLink = aside.locator('a[href*="stock=1"]').first()
    await stockLink.click()
    await page.waitForURL((u) => u.searchParams.get("stock") === "1", {
      timeout: 5000,
    })
    if (q(page, "cat") !== cat)
      throw new Error("재고를 걸었는데 분류 조건이 사라졌다")
    await page.waitForTimeout(300)
    const c2 = await chips(page)
    if (c2 === c1) throw new Error("재고를 걸었는데 칩이 그대로다")

    // 3. 새로고침 — 같은 칩 · 지금 고른 칸
    await page.reload({ waitUntil: "load" })
    await page.waitForTimeout(300)
    if ((await chips(page)) !== c2) throw new Error("새로고침 뒤 칩이 다르다")
    const current = await aside
      .locator('[aria-current], [aria-checked="true"], [data-current]')
      .count()
    if (!current)
      throw new Error("주소로 연 조건이 필터 칸에 고른 것으로 보이지 않는다")

    // 4. 자바스크립트 없이 검색
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      javaScriptEnabled: false,
    })
    const nojs = await ctx.newPage()
    try {
      await nojs.goto(`${base}${PATH}?cat=${cat}`, { waitUntil: "load" })
      const form = nojs
        .locator("form:has(input[type=search]), form[role=search]")
        .first()
      if (!(await form.count())) {
        note =
          "자바스크립트 없이 검색 — 검색 칸이 GET 폼이 아니다(19 SearchField는 바로 검색 — 101 useInstantSearch). 4는 대상 없음"
      } else {
        await form.locator("input:not([type=hidden])").first().fill("박스")
        await form.locator("input:not([type=hidden])").first().press("Enter")
        await nojs.waitForURL((u) => u.searchParams.get("q") === "박스", {
          timeout: 5000,
        })
        if (new URL(nojs.url()).searchParams.get("cat") !== cat)
          throw new Error("자바스크립트 없이 검색했는데 분류 조건이 사라졌다")
      }
    } finally {
      await ctx.close()
    }
  } finally {
    await page.close()
  }
  return note
}
