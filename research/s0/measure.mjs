// S0 전수 점검 — 화면마다 글자 · 굵기 · 간격 · radius · 누르는 것의 높이 · 상자 수를 실제로 그려진 값으로 측정한다(읽기만)
// 사용: node measure.mjs <web|admin|sake> <출력 json> [기준 주소]
import { createRequire } from "node:module"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
const here = path.dirname(fileURLToPath(import.meta.url))
const { chromium } = createRequire("/Users/clarko/Documents/외주/ddd/b2b-order/ddd-b2b-order-web/package.json")("playwright")
const [, , app, out, base] = process.argv
const SITES = {
  web: { base: "https://b2b-demo-web.vercel.app", login: true, pages: ["/", "/products", "@/products/", "/cart", "/quote-basket", "/my/orders", "@/my/orders/", "/my/quotes", "/my/account", "/support", "/login"] },
  admin: { base: "https://b2b-demo-admin.vercel.app", login: true, pages: ["/", "/quotes", "/orders", "@/orders/", "/products", "@/products/", "/accounts", "@/accounts/", "/faqs", "/config", "/stats"] },
  // 레퍼런스 후보 — 공개 화면만(robots 확인 2026-11-25) · 로그인 없음
  radix: { base: "https://www.radix-ui.com", pages: ["/themes/playground", "/themes/docs/components/table", "/themes/docs/components/text-field", "/themes"], wait: 2500 },
  carbon: { base: "https://react.carbondesignsystem.com", pages: ["button--default", "button--danger", "button--ghost", "textinput--default", "dropdown--default", "datatable-basic--default", "datatable-pagination--default", "tile--clickable", "tile--expandable", "tag--read-only", "tabs--default", "pagination--default", "notifications-inline--default", "checkbox--default", "modal--default"].map((x) => "/iframe.html?viewMode=story&id=components-" + x), wait: 2500 },
  seed: { base: "https://www.daangn.com", pages: ["/kr/buy-sell/", "@/kr/buy-sell/"], wait: 2500 },
  sake: { base, login: false, pages: ["/", "/sake", "@/sake/", "/recommend", "@/recommend/"] },
}
const S = SITES[app]
const collect = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== "hidden" && c.display !== "none" && +c.opacity > 0.05 && !e.closest("[aria-hidden=true].sr-only,.sr-only") }
  const add = (m, k, n = 1) => (m[k] = (m[k] || 0) + n)
  const o = { size: {}, combo: {}, weight: {}, chars: 0, bold: 0, gap: {}, pad: {}, radius: {}, ctl: {}, box: 0, cards: {}, img: {} }
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (w.nextNode()) { const t = w.currentNode.nodeValue.trim(), e = w.currentNode.parentElement; if (!t || !e || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(e.tagName) || !vis(e)) continue
    const c = getComputedStyle(e), n = t.length; o.chars += n; if (+c.fontWeight >= 600) o.bold += n
    add(o.size, parseFloat(c.fontSize), n); add(o.weight, c.fontWeight, n); add(o.combo, `${parseFloat(c.fontSize)}/${Math.round(parseFloat(c.lineHeight)) || "normal"}/${c.fontWeight}`, n) }
  for (const e of document.querySelectorAll("body *")) { if (!vis(e) || e.closest("svg")) continue
    const c = getComputedStyle(e), r = e.getBoundingClientRect()
    if (/flex|grid/.test(c.display) && e.children.length > 1) for (const g of [c.rowGap, c.columnGap]) { const v = parseFloat(g); if (v) add(o.gap, v) }
    for (const p of ["paddingTop", "paddingLeft"]) { const v = parseFloat(c[p]); if (v) add(o.pad, Math.round(v * 10) / 10) }
    const br = parseFloat(c.borderTopLeftRadius); if (br) add(o.radius, br > 200 ? "둥근 끝" : Math.round(br * 10) / 10)
    if (parseFloat(c.borderTopWidth) && parseFloat(c.borderLeftWidth) && c.borderTopColor !== "rgba(0, 0, 0, 0)" && r.width > 60 && r.height > 40) o.box++
    if (e.matches("button,input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea,[role=button],a.button,[role=combobox]")) add(o.ctl, Math.round(r.height))
    if (e.matches("li,article,[data-slot*=card]") && r.width > 120 && r.width < 640 && r.height > 140 && e.querySelector("img,svg")) add(o.cards, `${Math.round(r.width)}×${Math.round(r.height)}`)
    if (e.tagName === "IMG" && r.width > 60) add(o.img, `${Math.round(r.width)}×${Math.round(r.height)}`) }
  o.over = document.documentElement.scrollWidth > innerWidth
  return o
}
const b = await chromium.launch(), res = { app, base: S.base, at: new Date().toISOString(), rows: [] }
for (const [vw, vh] of [[360, 800], [1280, 900]]) {
  const c = await b.newContext({ viewport: { width: vw, height: vh }, colorScheme: "light", locale: "ko-KR", deviceScaleFactor: 1 }), p = await c.newPage()
  if (S.login) { await p.goto(S.base + "/login", { waitUntil: "networkidle" }); await p.getByRole("button", { name: /체험/ }).first().click(); await p.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 }) }
  let last = ""
  for (const pg of S.pages) {
    let url = pg
    if (pg.startsWith("@")) { await p.waitForTimeout(300); const pre = pg.slice(1); url = await p.$$eval("a[href]", (a, pre) => a.map((x) => x.getAttribute("href").replace(location.origin, "")).find((h) => h.startsWith(pre) && h.length > pre.length && !h.includes("?") && !h.endsWith("/new") && !h.startsWith("/kr/buy-sell/s/") && !h.startsWith("/kr/buy-sell/?")), pre); if (!url) { res.rows.push({ page: pg, vw, missing: true }); continue } }
    if (pg === "/login" && S.login) await c.clearCookies()
    const r = await p.goto(S.base + url, { waitUntil: S.wait ? "load" : "networkidle", timeout: 45000 }); await p.waitForTimeout(S.wait || 700)
    if (app === "carbon" && (await p.locator("#error-message, .sb-errordisplay, .sb-nopreview").evaluateAll((e) => e.some((x) => x.getBoundingClientRect().height > 0)))) { console.log("오류 화면 — 뺌", vw, url); continue }
    const name = app === "seed" && pg[0] === "@" ? `seed-${vw}-detail` : `${app}-${vw}-${url.replace(/[^\w가-힣]+/g, "_").replace(/^_|_$/g, "") || "home"}`
    await p.screenshot({ path: path.join(here, "캡처", name + ".jpg"), type: "jpeg", quality: 70, fullPage: true })
    res.rows.push({ page: app === "seed" && pg[0] === "@" ? "/kr/buy-sell/(상세 1건)" : url, as: pg, vw, status: r.status(), shot: `캡처/${name}.jpg`, ...(await p.evaluate(collect)) }); last = url
  }
  await c.close()
}
await b.close(); fs.writeFileSync(out, JSON.stringify(res)); console.log(app, res.rows.map((r) => `${r.vw}${r.page}:${r.missing ? "없음" : r.status}`).join(" "))
