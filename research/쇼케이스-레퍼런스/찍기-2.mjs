// 레퍼런스 3차 — ① 홈 아래쪽(키 큰 창 1440×2700) ② 컴포넌트 상세의 다른 탭 · props 표 위치 ③ Material 레이아웃 페이지 ④ Primer 테마 버튼
import fs from "node:fs"
import { chromium } from "playwright"

const OUT = process.env.OUT
const go = async (p, url) => {
  const r = await p.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 })
  await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
  await p.waitForTimeout(2000)
  return r?.status()
}
const headingsOf = (p) =>
  p.evaluate(() =>
    [...document.querySelectorAll("h1, h2, h3")]
      .filter((h) => h.getBoundingClientRect().height > 0)
      .map((h) => `${h.tagName[1]} ${h.textContent.trim().replace(/\s+/g, " ").slice(0, 70)}`)
      .slice(0, 80)
  )
const res = {}
const b = await chromium.launch()

// ① 홈 아래쪽
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 2700 }, locale: "en-US" })
  for (const [k, url] of [
    ["primer", "https://primer.style/"],
    ["atlassian", "https://atlassian.design/design-system"],
    ["carbon", "https://carbondesignsystem.com/"],
    ["shadcn", "https://ui.shadcn.com/"],
    ["material", "https://m3.material.io/"],
  ]) {
    const p = await ctx.newPage()
    try {
      const s = await go(p, url)
      await p.screenshot({ path: `${OUT}/${k}-home-tall.png` })
      res[`${k}-home-tall`] = { status: s, headings: await headingsOf(p) }
    } catch (e) {
      res[`${k}-home-tall`] = { error: String(e).slice(0, 200) }
    }
    await p.close()
    console.log(k, "home-tall", JSON.stringify(res[`${k}-home-tall`]).slice(0, 160))
  }
  await ctx.close()
}

// ② 다른 탭 · props 표 · ③ Material 레이아웃
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: "en-US" })
  const pages = [
    ["primer-button-guidelines", "https://primer.style/product/components/button/guidelines/"],
    ["primer-button-a11y", "https://primer.style/product/components/button/accessibility/"],
    ["primer-button-props", "https://primer.style/product/components/button/", /^Props$/],
    ["atlassian-button-usage", "https://atlassian.design/components/button/usage"],
    ["atlassian-button-code", "https://atlassian.design/components/button/code"],
    ["carbon-button-a11y", "https://carbondesignsystem.com/building-blocks/core/components/button/accessibility/"],
    ["carbon-button-code", "https://carbondesignsystem.com/building-blocks/core/components/button/code/"],
    ["carbon-button-anatomy", "https://carbondesignsystem.com/building-blocks/core/components/button/guidelines/", /^(Anatomy|Formatting)$/],
    ["shadcn-button-api", "https://ui.shadcn.com/docs/components/base/button", /^(API Reference|API)$/],
    ["shadcn-button-examples", "https://ui.shadcn.com/docs/components/base/button", /^Outline$/],
    ["material-button-guidelines", "https://m3.material.io/components/buttons/guidelines"],
    ["material-button-a11y", "https://m3.material.io/components/buttons/accessibility"],
    ["material-layout", "https://m3.material.io/foundations/layout/understanding-layout/overview"],
    ["material-adaptive", "https://m3.material.io/foundations/adaptive-design/overview"],
  ]
  for (const [k, url, heading] of pages) {
    const p = await ctx.newPage()
    try {
      const s = await go(p, url)
      let found = null
      if (heading) {
        const h = p.locator("h2, h3").filter({ hasText: heading }).first()
        if (await h.count()) {
          await h.scrollIntoViewIfNeeded()
          await p.evaluate(() => scrollBy(0, -80))
          await p.waitForTimeout(800)
          found = await h.innerText()
        }
      }
      await p.screenshot({ path: `${OUT}/${k}.png` })
      res[k] = { status: s, url: p.url(), found, headings: await headingsOf(p) }
    } catch (e) {
      res[k] = { error: String(e).slice(0, 200) }
    }
    await p.close()
    console.log(k, res[k].error ?? `${res[k].status} ${res[k].url} found=${res[k].found}`)
  }
  // ④ Primer 테마 버튼 — 헤더 안 아이콘 버튼을 누른 뒤
  const p = await ctx.newPage()
  await go(p, "https://primer.style/product/components/button/")
  const info = await p.evaluate(() =>
    [...document.querySelectorAll("header button")].map((b) => ({ label: b.getAttribute("aria-label"), title: b.getAttribute("title"), text: b.textContent.trim(), haspopup: b.getAttribute("aria-haspopup") }))
  )
  res.primerThemeButtons = info
  const btn = p.locator("header button").filter({ hasNot: p.locator("text=Give feedback") }).last()
  await btn.click().catch(() => {})
  await p.waitForTimeout(1000)
  await p.screenshot({ path: `${OUT}/primer-theme-click1.png` })
  const menu = await p.evaluate(() => [...document.querySelectorAll("[role=menu] *, [role=dialog] *, [role=listbox] *")].map((e) => e.textContent.trim()).filter(Boolean).slice(0, 10))
  res.primerThemeMenu = menu
  res.primerAfterClick = await p.evaluate(() => ({ mode: document.documentElement.getAttribute("data-color-mode"), bg: getComputedStyle(document.body).backgroundColor }))
  await p.close()
  console.log("primer theme", JSON.stringify(info), JSON.stringify(menu), JSON.stringify(res.primerAfterClick))
  await ctx.close()
}
await b.close()
fs.writeFileSync(`${OUT}/pass3.json`, JSON.stringify(res, null, 1))
