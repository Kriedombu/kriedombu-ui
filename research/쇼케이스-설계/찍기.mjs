// 시안 찍기 v2(결정 211) — ① 예제 페이지 썸네일(공개 미리보기 서버 · SKIP_EX=1이면 건너뜀) ② 시안 HTML 1440 · 390 · 다크 · 열린 상태
// ③ 레퍼런스(결정 208 캡처 · 390 · 검색은 캡처/390)와 나란히 비교 그림
// 레포 루트에서: node research/쇼케이스-설계/찍기.mjs   (BASE=… 서버 · 결과는 research/쇼케이스-설계/캡처/ — git 무시)
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { chromium } from "playwright"

const BASE = process.env.BASE ?? "http://localhost:3220"
const ROOT = path.resolve("research/쇼케이스-설계")
const OUT = `${ROOT}/캡처`
const REF = path.resolve("research/쇼케이스-레퍼런스/캡처")
const R390 = `${REF}/390`
fs.mkdirSync(`${OUT}/조각`, { recursive: true })
const url = (f, q = "") => pathToFileURL(`${ROOT}/시안/${f}`).href + q

const browser = await chromium.launch()
const fails = []

// ① 예제 페이지 썸네일
if (!process.env.SKIP_EX) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await ctx.newPage()
  for (const e of JSON.parse(fs.readFileSync("examples/examples.json", "utf8")).pages) {
    try {
      await page.goto(`${BASE}/examples/${e.slug}`, { waitUntil: "load" })
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: `${OUT}/조각/ex-${e.slug}.png` })
    } catch (err) {
      fails.push(`ex-${e.slug} — ${String(err.message).split("\n")[0]}`)
    }
  }
  await ctx.close()
}

// ② 시안 — [파일 이름, html, 너비, 쿼리, 전체 페이지도]
const SHOTS = [
  ["home", "home.html", 1440, "", true],
  ["home-dark", "home.html", 1440, "?dark", false],
  ["home", "home.html", 390, "", true],
  ["home-dark", "home.html", 390, "?dark", false],
  ["components", "components.html", 1440, "", true],
  ["components-dark", "components.html", 1440, "?dark", false],
  ["components", "components.html", 390, "", true],
  ["button", "button.html", 1440, "", true],
  ["button-dark", "button.html", 1440, "?dark", true],
  ["button", "button.html", 390, "", true],
  ["button-dark", "button.html", 390, "?dark", false],
  ["menu", "button.html", 1440, "?menu", false],
  ["menu-dark", "button.html", 1440, "?menu&dark", false],
  ["drawer", "button.html", 390, "?drawer", false],
  ["typed", "button.html", 1440, "?typed=dial", false],
  ["typed-arrow", "button.html", 1440, "?typed=dial&arrow", false],
  ["typed-alias", "button.html", 1440, "?typed=modal", false],
  ["typed-none", "button.html", 1440, "?typed=zzqx", false],
  ["typed", "button.html", 390, "?typed=dial", false],
  ["search", "search.html", 1440, "?q=dialog", true],
  ["search-alias", "search.html", 1440, "?q=modal", false],
  ["search-empty", "search.html", 1440, "?q=zzqx", false],
  ["search", "search.html", 390, "?q=dialog", false],
  ["search-dark", "search.html", 1440, "?q=dialog&dark", false],
]
for (const [name, file, w, q, full] of SHOTS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  try {
    await page.goto(url(file, q), { waitUntil: "load" })
    await page.waitForFunction(() => window.__ready === true)
    await page.evaluate(() => document.fonts.ready)
    // 화면 밖 lazy 그림은 load가 오지 않는다 — 찍기 전에 eager로 바꾸고 decode를 기다린다(그림마다 5초 상한)
    await page.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = "eager"; return Promise.race([i.decode().catch(() => 0), new Promise((r) => setTimeout(r, 5000))]) })))
    const tag = `${name}-${w}`
    await page.screenshot({ path: `${OUT}/${tag}.png` })
    if (full) await page.screenshot({ path: `${OUT}/${tag}-full.png`, fullPage: true })
  } catch (err) {
    fails.push(`${name} ${w}${q} — ${String(err.message).split("\n")[0]}`)
  }
  await ctx.close()
}

// ③ 나란히 비교 — wide: 1440 첫 화면을 반으로 · narrow: 390 첫 화면
const COMPARE = {
  home: ["wide", [["Primer", `${REF}/primer-home.png`], ["Atlassian", `${REF}/atlassian-home.png`], ["shadcn/ui", `${REF}/shadcn-home.png`], ["kriedombu-ui 지금", `${REF}/kui-home.png`], ["시안 v2", `${OUT}/home-1440.png`], ["시안 v2 다크", `${OUT}/home-dark-1440.png`]]],
  components: ["wide", [["Primer", `${REF}/primer-components.png`], ["Atlassian", `${REF}/atlassian-components.png`], ["kriedombu-ui 지금", `${REF}/kui-components.png`], ["시안 v2", `${OUT}/components-1440.png`]]],
  button: ["wide", [["Primer", `${REF}/primer-button.png`], ["Carbon", `${REF}/carbon-button.png`], ["shadcn/ui", `${REF}/shadcn-button.png`], ["Atlassian", `${REF}/atlassian-button.png`], ["kriedombu-ui 지금", `${REF}/kui-button.png`], ["시안 v2", `${OUT}/button-1440.png`]]],
  header: ["wide", [["Primer(다크 토글 누른 뒤)", `${REF}/primer-theme-click2.png`], ["shadcn/ui", `${REF}/shadcn-home.png`], ["시안 v2 — 미리보기 설정 열림", `${OUT}/menu-1440.png`], ["시안 v2 — 다크", `${OUT}/menu-dark-1440.png`]]],
  search: ["wide", [["Primer — 입력 중", `${R390}/primer-search-typed.png`], ["Atlassian — 입력 중", `${R390}/atlassian-search-typed.png`], ["shadcn/ui — 입력 중", `${R390}/shadcn-search-typed.png`], ["Carbon — 결과 페이지", `${R390}/carbon-search-page.png`], ["시안 v2 — 헤더 결과(화살표)", `${OUT}/typed-arrow-1440.png`], ["시안 v2 — 결과 페이지", `${OUT}/search-1440.png`]]],
  "search-empty": ["wide", [["Primer", `${R390}/primer-search-empty.png`], ["Atlassian", `${R390}/atlassian-search-empty.png`], ["시안 v2 — 헤더", `${OUT}/typed-none-1440.png`], ["시안 v2 — 결과 페이지", `${OUT}/search-empty-1440.png`]]],
  "mobile-button": ["narrow", [["Primer", `${R390}/primer-button-390.png`], ["Carbon", `${R390}/carbon-button-390.png`], ["shadcn/ui", `${R390}/shadcn-button-390.png`], ["Atlassian", `${R390}/atlassian-button-390.png`], ["시안 v2", `${OUT}/button-390.png`]]],
  "mobile-nav": ["narrow", [["Primer — 메뉴", `${R390}/primer-button-390-nav.png`], ["Carbon — 메뉴", `${R390}/carbon-button-390-nav.png`], ["Carbon — 목차", `${R390}/carbon-button-390-toc.png`], ["shadcn/ui — 메뉴", `${R390}/shadcn-button-390-nav.png`], ["시안 v2 — 메뉴", `${OUT}/drawer-390.png`], ["시안 v2 — 검색", `${OUT}/typed-390.png`]]],
  "mobile-list": ["narrow", [["Primer", `${R390}/primer-components-390.png`], ["Carbon", `${R390}/carbon-components-390.png`], ["shadcn/ui", `${R390}/shadcn-components-390.png`], ["Atlassian", `${R390}/atlassian-components-390.png`], ["시안 v2", `${OUT}/components-390.png`]]],
}
for (const [name, [kind, cells]] of Object.entries(COMPARE)) {
  const narrow = kind === "narrow"
  const [cw, ch, cols] = narrow ? [300, 650, 6] : [720, 450, 2]
  const have = cells.filter(([, f]) => fs.existsSync(f))
  for (const [t, f] of cells) if (!fs.existsSync(f)) fails.push(`비교-${name} — 그림 없음 ${t}: ${path.relative(process.cwd(), f)}`)
  const html = `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;padding:16px;background:#e9e9e9;font:600 14px system-ui;display:grid;grid-template-columns:repeat(${Math.min(cols, have.length)},${cw}px);gap:16px}
    figure{margin:0;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px #0002}
    figcaption{padding:8px 12px}img{display:block;width:${cw}px;height:${ch}px;object-fit:cover;object-position:top left}</style>
    ${have.map(([t, f]) => `<figure><figcaption>${t}</figcaption><img src="data:image/png;base64,${fs.readFileSync(f).toString("base64")}"></figure>`).join("")}`
  const ctx = await browser.newContext({ viewport: { width: 32 + Math.min(cols, have.length) * (cw + 16), height: 600 } })
  const page = await ctx.newPage()
  await page.setContent(html, { waitUntil: "load" })
  await page.screenshot({ path: `${OUT}/비교-${name}.png`, fullPage: true })
  await ctx.close()
}

await browser.close()
console.log(`시안 ${SHOTS.length} · 비교 ${Object.keys(COMPARE).length} · 실패 ${fails.length}`)
for (const f of fails) console.log("  " + f)
process.exit(fails.length ? 1 : 0)
