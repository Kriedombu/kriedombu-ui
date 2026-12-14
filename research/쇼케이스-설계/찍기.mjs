// 시안 찍기 — ① 예제 페이지 썸네일(공개 미리보기 서버) ② 시안 HTML 1440 · 390 · 다크 ③ 레퍼런스(결정 208 캡처)와 나란히 비교 그림
// 레포 루트에서: node research/쇼케이스-설계/찍기.mjs   (BASE=… 서버 · 결과는 research/쇼케이스-설계/캡처/ — git 무시)
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { chromium } from "playwright"

const BASE = process.env.BASE ?? "http://localhost:3220"
const ROOT = path.resolve("research/쇼케이스-설계")
const OUT = `${ROOT}/캡처`
const REF = path.resolve("research/쇼케이스-레퍼런스/캡처")
fs.mkdirSync(`${OUT}/조각`, { recursive: true })
const url = (f, q = "") => pathToFileURL(`${ROOT}/시안/${f}`).href + q

const browser = await chromium.launch()
const fails = []

// ① 예제 페이지 썸네일
{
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

// ② 시안
const SHOTS = [
  ["home", "home.html", 1440, ""],
  ["home", "home.html", 390, ""],
  ["home", "home.html", 1440, "?dark"],
  ["components", "components.html", 1440, ""],
  ["components", "components.html", 390, ""],
  ["button", "button.html", 1440, ""],
  ["button", "button.html", 390, ""],
  ["button", "button.html", 1440, "?dark"],
  ["header-menu", "header-menu.html", 1440, ""],
  ["header-menu", "header-menu.html", 390, "?drawer"],
  ["search", "search.html", 1440, ""],
]
for (const [name, file, w, q] of SHOTS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  try {
    await page.goto(url(file, q), { waitUntil: "load" })
    await page.evaluate(() => document.fonts.ready)
    const tag = `${name}-${w}${q === "?dark" ? "-dark" : ""}`
    await page.screenshot({ path: `${OUT}/${tag}.png` })
    if (!q && name !== "header-menu") await page.screenshot({ path: `${OUT}/${tag}-full.png`, fullPage: true })
  } catch (err) {
    fails.push(`${name} ${w}${q} — ${String(err.message).split("\n")[0]}`)
  }
  await ctx.close()
}

// ③ 나란히 비교 — 칸마다 이름 + 그림(1440 첫 화면을 반으로 줄임)
const COMPARE = {
  home: [["Primer", `${REF}/primer-home.png`], ["Atlassian", `${REF}/atlassian-home.png`], ["shadcn/ui", `${REF}/shadcn-home.png`], ["kriedombu-ui 지금", `${REF}/kui-home.png`], ["시안", `${OUT}/home-1440.png`], ["시안 다크", `${OUT}/home-1440-dark.png`]],
  components: [["Primer", `${REF}/primer-components.png`], ["Atlassian", `${REF}/atlassian-components.png`], ["kriedombu-ui 지금", `${REF}/kui-components.png`], ["시안", `${OUT}/components-1440.png`]],
  button: [["Primer", `${REF}/primer-button.png`], ["Carbon", `${REF}/carbon-button.png`], ["shadcn/ui", `${REF}/shadcn-button.png`], ["Atlassian", `${REF}/atlassian-button.png`], ["kriedombu-ui 지금", `${REF}/kui-button.png`], ["시안", `${OUT}/button-1440.png`]],
  header: [["Primer(다크 토글 누른 뒤)", `${REF}/primer-theme-click2.png`], ["shadcn/ui", `${REF}/shadcn-home.png`], ["Atlassian", `${REF}/atlassian-home.png`], ["시안 — 미리보기 설정 열림", `${OUT}/header-menu-1440.png`]],
}
for (const [name, cells] of Object.entries(COMPARE)) {
  const html = `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;padding:16px;background:#e9e9e9;font:600 15px system-ui;display:grid;grid-template-columns:repeat(2,720px);gap:16px}
    figure{margin:0;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px #0002}
    figcaption{padding:8px 12px}img{display:block;width:720px;height:450px;object-fit:cover;object-position:top left}</style>
    ${cells.filter(([, f]) => fs.existsSync(f)).map(([t, f]) => `<figure><figcaption>${t}</figcaption><img src="${pathToFileURL(f).href}"></figure>`).join("")}`
  const tmp = `${OUT}/.비교-${name}.html`
  fs.writeFileSync(tmp, html)
  const ctx = await browser.newContext({ viewport: { width: 1488, height: 600 } })
  const page = await ctx.newPage()
  await page.goto(pathToFileURL(tmp).href, { waitUntil: "load" })
  await page.screenshot({ path: `${OUT}/비교-${name}.png`, fullPage: true })
  await ctx.close()
  fs.rmSync(tmp)
}

await browser.close()
console.log(`시안 ${SHOTS.length} · 비교 ${Object.keys(COMPARE).length} · 실패 ${fails.length}`)
for (const f of fails) console.log("  " + f)
process.exit(fails.length ? 1 : 0)
