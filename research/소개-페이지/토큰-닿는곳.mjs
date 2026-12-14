#!/usr/bin/env node
// 파운데이션 장부에 올릴 토큰 고르기 — 실물 영역(.in-fd-live)에서 변수 하나를 바꿨을 때 계산된 스타일이 달라지는 요소 수를 센다(0이면 장부에서 뺀다)
import { chromium } from "playwright"
const BASE = process.env.KUI_BASE ?? "http://localhost:3240"
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(BASE + "/")
await page.waitForSelector("html[data-kui-hydrated]")
const out = await page.evaluate(() => {
  const root = document.querySelector(".in-fd-live")
  const scope = root.parentElement
  const names = new Set()
  for (const sheet of document.styleSheets)
    try {
      const walk = (rules) => {
        for (const r of rules) {
          if (r.cssRules) walk(r.cssRules)
          if (r.style) for (const p of r.style) if (p.startsWith("--")) names.add(p)
        }
      }
      walk(sheet.cssRules)
    } catch {}
  const els = [root, ...root.querySelectorAll("*")]
  const PROPS = ["color","backgroundColor","borderTopColor","outlineColor","fill","stroke","boxShadow","fontSize","lineHeight","height","paddingLeft","paddingTop","borderTopLeftRadius","rowGap","columnGap","minHeight","width"]
  const read = () => els.flatMap((el) => { const a = getComputedStyle(el), b = getComputedStyle(el, "::before"), c = getComputedStyle(el, "::after"); return PROPS.map((p) => a[p] + "|" + b[p] + "|" + c[p]) })
  root.setAttribute("data-probing", "")
  const base = read()
  const res = {}
  const cs = getComputedStyle(scope)
  for (const n of names) {
    const v = cs.getPropertyValue(n).trim()
    if (!v) continue
    const isLen = /^-?[\d.]+px$/.test(v)
    const isColor = /^(#|rgb|oklch|hsl|color)/.test(v)
    if (!isLen && !isColor) continue
    root.style.setProperty(n, isLen ? `calc(${v} + 3px)` : "#ff00ff")
    const now = read()
    root.style.removeProperty(n)
    let hits = 0
    for (let i = 0; i < els.length; i++) {
      let d = false
      for (let k = 0; k < PROPS.length; k++) if (base[i * PROPS.length + k] !== now[i * PROPS.length + k]) d = true
      if (d) hits++
    }
    if (hits) res[n] = `${v} → ${hits}`
  }
  return res
})
console.log(JSON.stringify(out, null, 1))
await browser.close()
