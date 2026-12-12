// 미리보기(데모2)에 실제로 그려진 글자 · 경계의 명암비 — WCAG 2.2 AA(글자 4.5 · 큰 글자 3 · 입력 경계 · 포커스 3). 결과를 명암비.json으로
import { createRequire } from "node:module"; import fs from "node:fs"
const { chromium } = createRequire("/Users/clarko/Documents/외주/ddd/b2b-order/ddd-b2b-order-web/package.json")("playwright")
const base = new URL("./미리보기/데모2.html", import.meta.url).href
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), out = [], err = []
p.on("pageerror", (e) => err.push(String(e))); p.on("requestfailed", (r) => err.push("실패 " + decodeURI(r.url())))
const measure = () => {
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255] }
  const over = (a, u) => [0, 1, 2].map((i) => a[i] * a[3] + u[i] * (1 - a[3])).concat(1)
  const bgOf = (e) => { const st = []; for (let x = e; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c[3] > 0) { st.push(c); if (c[3] > 0.999) break } } let r = [255, 255, 255, 1]; for (const c of st.reverse()) r = over(c, r); return r }
  const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2] }
  const cr = (a, b) => { const x = lum(a), y = lum(b); return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100 }
  const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join(""), res = new Map()
  const put = (kind, need, fg, bg) => { const k = [kind, hex(fg), hex(bg)].join(" "); if (!res.has(k)) res.set(k, { kind, fg: hex(fg), bg: hex(bg), ratio: cr(fg, bg), need }) }
  const w = document.createTreeWalker(document.getElementById("app"), NodeFilter.SHOW_TEXT)
  while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.nodeValue.trim() || e.closest("script,style") || e.closest("button:disabled") || !e.getClientRects().length) continue
    const c = getComputedStyle(e), big = parseFloat(c.fontSize) >= 24 || (parseFloat(c.fontSize) >= 18.66 && +c.fontWeight >= 700), bg = bgOf(e), fg = over(rgb(c.color), bg)
    const cls = e.closest(".button") ? "버튼 " + [...e.closest(".button").classList].find((x) => /--(primary|secondary|outline|ghost|danger)/.test(x))?.split("--")[1] : e.closest(".chip") ? "칩 " + [...e.closest(".chip").classList].find((x) => /--(success|warning|danger|accent|default)/.test(x))?.split("--")[1] : e.closest(".err") ? "오류 글" : e.closest(".x,.description,.label,th") ? "보조 글" : "본문 · 제목"
    put(cls, big ? 3 : 4.5, fg, bg) }
  for (const e of document.querySelectorAll(".input")) { const c = getComputedStyle(e); put("입력 글", 4.5, over(rgb(c.color), bgOf(e)), bgOf(e)); const pb = bgOf(e.parentElement); put(e.dataset.invalid ? "입력 경계(오류 · 테두리 또는 테)" : "입력 경계", 3, over(rgb(e.dataset.invalid ? c.outlineColor === "rgba(0, 0, 0, 0)" ? c.borderTopColor : c.borderTopColor : c.borderTopColor), pb), pb); const pl = getComputedStyle(e, "::placeholder"); if (e.placeholder) put("자리 표시자 글", 4.5, over(rgb(pl.color), bgOf(e)), bgOf(e)) }
  const pg = bgOf(document.body), v = (n) => rgb(getComputedStyle(Object.assign(document.body.appendChild(document.createElement("i")), { style: `color:var(${n})` })).color)
  put("포커스 링(페이지)", 3, over(v("--focus"), pg), pg); put("강조 · 링크 글(페이지)", 4.5, over(v("--link"), pg), pg); put("버튼 올림", 4.5, v("--action-foreground"), over(v("--action-hover"), pg))
  return [...res.values()]
}
for (const tm of ["web-light", "web-dark", "admin-light", "admin-dark"]) { const all = new Map()
  for (const v of ["list", "form", "table", "dialog", "token"]) { await p.goto(`${base}?ref=radix&d=2&tm=${tm}&v=${v}`); await p.waitForTimeout(250); for (const r of await p.evaluate(measure)) all.set([r.kind, r.fg, r.bg].join(), { ...r, v }) }
  const rs = [...all.values()], bad = rs.filter((r) => r.ratio < r.need); out.push({ tm, n: rs.length, rows: rs.sort((a, c) => a.ratio / a.need - c.ratio / c.need) }); console.log(tm, rs.length, "미달", bad.length); bad.forEach((r) => console.log("  ", r.v, r.kind, r.fg, r.bg, r.ratio, "<", r.need)) }
fs.writeFileSync(new URL("./명암비.json", import.meta.url), JSON.stringify(out, null, 1)); console.log("오류", err.length, err[0] || ""); await b.close()
