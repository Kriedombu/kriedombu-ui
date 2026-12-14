// 레퍼런스 2차 — 사이트마다 여섯 종류 페이지를 열어 캡처 · 측정한다. 레포 루트에 .ref-tmp.mjs로 복사해 돌린다(playwright 해석)
import fs from "node:fs"
import { chromium } from "playwright"

const OUT = process.env.OUT
const ONLY = process.env.ONLY?.split(",")
export const PAGES = process.env.PAGES_JSON ? JSON.parse(process.env.PAGES_JSON) : {
  primer: [
    ["home", "https://primer.style/"],
    ["product", "https://primer.style/product/"],
    ["foundations", "https://primer.style/product/primitives/"],
    ["components", "https://primer.style/product/components/"],
    ["button", "https://primer.style/product/components/button/"],
    ["patterns", "https://primer.style/product/ui-patterns/"],
  ],
  atlassian: [
    ["home", "https://atlassian.design/design-system"],
    ["foundations", "https://atlassian.design/foundations"],
    ["components", "https://atlassian.design/components"],
    ["button", "https://atlassian.design/components/button"],
    ["patterns", "https://atlassian.design/amp"],
    ["getstarted", "https://atlassian.design/get-started"],
  ],
  carbon: [
    ["home", "https://carbondesignsystem.com/"],
    ["foundations", "https://carbondesignsystem.com/building-blocks/foundations/color/overview/"],
    ["components", "https://carbondesignsystem.com/building-blocks/core/components/overview/"],
    ["button", "https://carbondesignsystem.com/building-blocks/core/components/button/usage/"],
    ["patterns", "https://carbondesignsystem.com/patterns/overview/"],
    ["themes", "https://carbondesignsystem.com/building-blocks/foundations/themes/overview/"],
  ],
  shadcn: [
    ["home", "https://ui.shadcn.com/"],
    ["foundations", "https://ui.shadcn.com/docs/theming"],
    ["components", "https://ui.shadcn.com/docs/components"],
    ["button", "https://ui.shadcn.com/docs/components/button"],
    ["patterns", "https://ui.shadcn.com/blocks"],
    ["themes", "https://ui.shadcn.com/create"],
  ],
  material: [
    ["home", "https://m3.material.io/"],
    ["foundations", "https://m3.material.io/foundations"],
    ["styles", "https://m3.material.io/styles"],
    ["components", "https://m3.material.io/components"],
    ["button", "https://m3.material.io/components/buttons/overview"],
    ["patterns", "https://m3.material.io/foundations/layout/canonical-layouts/overview"],
  ],
}

async function dismiss(p) {
  for (const re of [/^(accept all|accept|agree|i agree|allow all|got it|ok, got it|required only|reject all)$/i]) {
    const btn = p.getByRole("button", { name: re }).first()
    if (await btn.isVisible().catch(() => false)) {
      await btn.click({ timeout: 3000 }).catch(() => {})
      await p.waitForTimeout(800)
    }
  }
}

function measure() {
  const vis = (e) => {
    const r = e.getBoundingClientRect()
    const cs = getComputedStyle(e)
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"
  }
  const font = (e) => {
    if (!e) return null
    const cs = getComputedStyle(e)
    return { text: e.textContent.trim().replace(/\s+/g, " ").slice(0, 60), size: cs.fontSize, weight: cs.fontWeight, lh: cs.lineHeight, family: cs.fontFamily.split(",")[0].replace(/"/g, ""), color: cs.color }
  }
  const W = innerWidth
  const header = [...document.querySelectorAll("header, [role=banner]")].filter(vis).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0]
  const hr = header?.getBoundingClientRect()
  // 왼쪽 사이드 내비 — 화면 왼쪽 절반에서 시작하고 너비 160–420 · 높이 300 이상 · 링크 8개 이상
  const sides = [...document.querySelectorAll("nav, aside, [role=navigation]")]
    .filter(vis)
    .map((e) => ({ e, r: e.getBoundingClientRect(), n: e.querySelectorAll("a").length }))
    .filter(({ r, n }) => r.left < W * 0.3 && r.width >= 160 && r.width <= 420 && r.height >= 300 && n >= 8)
  const side = sides.sort((a, b) => b.n - a.n)[0]
  // 오른쪽 목차 — 화면 오른쪽 25%에서 시작 · 링크 3개 이상
  const tocs = [...document.querySelectorAll("nav, aside, [role=navigation], [class*=toc i], [class*=on-this-page i]")]
    .filter(vis)
    .map((e) => ({ e, r: e.getBoundingClientRect(), n: e.querySelectorAll("a").length }))
    .filter(({ r, n }) => r.left > W * 0.72 && r.width < 400 && n >= 3)
  const toc = tocs[0]
  const main = document.querySelector("main") ?? document.querySelector("[role=main]") ?? document.body
  const mr = main.getBoundingClientRect()
  const ps = [...main.querySelectorAll("p")].filter(vis).filter((p) => p.textContent.trim().length > 60)
  const pw = ps.map((p) => Math.round(p.getBoundingClientRect().width)).sort((a, b) => a - b)
  const median = (a) => (a.length ? a[Math.floor(a.length / 2)] : null)
  // 본문 칸(글 덩어리들의 왼쪽 · 오른쪽 끝)
  const blocks = [...main.querySelectorAll("p, h1, h2, h3, pre, table, ul, ol")].filter(vis).filter((e) => !side || !side.e.contains(e)).filter((e) => !toc || !toc.e.contains(e))
  const lefts = blocks.map((e) => Math.round(e.getBoundingClientRect().left)).sort((a, b) => a - b)
  const rights = blocks.map((e) => Math.round(e.getBoundingClientRect().right)).sort((a, b) => a - b)
  const h1 = [...document.querySelectorAll("h1")].find(vis)
  const h2s = [...main.querySelectorAll("h2")].filter(vis)
  const h3 = [...main.querySelectorAll("h3")].find(vis)
  // 섹션 간격 — h2 윗변과 바로 앞 보이는 요소 아랫변 사이
  const gaps = h2s
    .map((h) => {
      let prev = h.previousElementSibling
      let host = h
      while (!prev && host.parentElement && host.parentElement !== main) {
        host = host.parentElement
        prev = host.previousElementSibling
      }
      return prev && vis(prev) ? Math.round(h.getBoundingClientRect().top - prev.getBoundingClientRect().bottom) : null
    })
    .filter((x) => x !== null && x >= 0 && x < 400)
    .sort((a, b) => a - b)
  // 경계선 · 배경 · 카드
  const all = [...main.querySelectorAll("*")].filter(vis)
  const bodyBg = getComputedStyle(document.body).backgroundColor
  let bordered = 0
  let tinted = 0
  let cards = 0
  let shadows = 0
  for (const e of all) {
    const cs = getComputedStyle(e)
    const r = e.getBoundingClientRect()
    const hasBorder = ["Top", "Right", "Bottom", "Left"].filter((s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none" && !cs[`border${s}Color`].endsWith(", 0)")).length
    const bg = cs.backgroundColor
    const hasBg = bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent" && bg !== bodyBg
    const sh = cs.boxShadow !== "none"
    if (r.width < 40 || r.height < 24) continue
    if (hasBorder >= 4) bordered++
    if (hasBg) tinted++
    if (sh) shadows++
    if ((hasBorder >= 4 || hasBg || sh) && parseFloat(cs.borderTopLeftRadius) >= 4 && r.width >= 150 && r.height >= 90 && r.width < W * 0.9) cards++
  }
  const headerButtons = header
    ? [...header.querySelectorAll("button, a, [role=button]")].filter(vis).map((b) => (b.getAttribute("aria-label") || b.getAttribute("title") || b.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40)).filter(Boolean)
    : []
  const headings = [...document.querySelectorAll("h1, h2, h3")].filter(vis).map((h) => `${h.tagName[1]} ${h.textContent.trim().replace(/\s+/g, " ").slice(0, 70)}`).slice(0, 60)
  return {
    url: location.href,
    title: document.title,
    docH: document.documentElement.scrollHeight,
    bodyBg,
    header: hr ? { h: Math.round(hr.height), sticky: ["sticky", "fixed"].includes(getComputedStyle(header).position), buttons: headerButtons.slice(0, 25) } : null,
    side: side ? { left: Math.round(side.r.left), w: Math.round(side.r.width), links: side.n, top: [...side.e.querySelectorAll("a, button, h2, h3, h4, [role=heading]")].filter(vis).slice(0, 40).map((a) => a.textContent.trim().replace(/\s+/g, " ").slice(0, 40)) } : null,
    toc: toc ? { left: Math.round(toc.r.left), w: Math.round(toc.r.width), links: toc.n } : null,
    main: { left: Math.round(mr.left), w: Math.round(mr.width) },
    content: { left: median(lefts.slice(0, Math.ceil(lefts.length / 2))) , right: rights.length ? rights[Math.floor(rights.length * 0.9)] : null, paraW: median(pw), paras: pw.length },
    type: { h1: font(h1), h2: font(h2s[0]), h3: font(h3), p: font(ps[0]) },
    sectionGap: { median: median(gaps), n: gaps.length, min: gaps[0] ?? null, max: gaps[gaps.length - 1] ?? null },
    surfaces: { elements: all.length, bordered, tinted, shadows, cards },
    tabs: [...document.querySelectorAll("[role=tab]")].filter(vis).map((t) => t.textContent.trim().replace(/\s+/g, " ").slice(0, 30)).slice(0, 15),
    codeBlocks: [...main.querySelectorAll("pre")].filter(vis).length,
    tables: [...main.querySelectorAll("table")].filter(vis).length,
    images: [...main.querySelectorAll("img, svg, video, iframe, canvas")].filter((e) => vis(e) && e.getBoundingClientRect().width > 120).length,
    headings,
  }
}

const b = await chromium.launch()
const res = {}
for (const scheme of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: "en-US", colorScheme: scheme })
  for (const [site, pages] of Object.entries(PAGES)) {
    if (ONLY && !ONLY.includes(site)) continue
    for (const [kind, url] of pages) {
      // 다크는 홈 · 버튼 상세만
      if (scheme === "dark" && !["home", "button"].includes(kind)) continue
      const key = `${site}-${kind}${scheme === "dark" ? "-dark" : ""}`
      const p = await ctx.newPage()
      try {
        const resp = await p.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 })
        await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
        await dismiss(p)
        await p.waitForTimeout(2000)
        const m = await p.evaluate(measure)
        m.status = resp?.status()
        res[key] = m
        await p.screenshot({ path: `${OUT}/${key}.png` })
        if (scheme === "light") await p.screenshot({ path: `${OUT}/${key}-full.png`, fullPage: true }).catch((e) => (m.fullErr = String(e).slice(0, 120)))
      } catch (e) {
        res[key] = { error: String(e).slice(0, 300), url }
      }
      await p.close()
      console.log(key, res[key].error ?? `${res[key].status} ${res[key].url} · ${res[key].title}`)
    }
  }
  await ctx.close()
}
await b.close()
const prev = fs.existsSync(`${OUT}/pass2.json`) ? JSON.parse(fs.readFileSync(`${OUT}/pass2.json`, "utf8")) : {}
fs.writeFileSync(`${OUT}/pass2.json`, JSON.stringify({ ...prev, ...res }, null, 1))
