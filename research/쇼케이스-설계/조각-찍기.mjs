// 시안의 미리보기 칸에 넣을 실제 컴포넌트 조각 — 공개 미리보기 서버(preview:share · 기본 http://localhost:3220)의 테스트 캔버스
// /parts/<slug>(요청 헤더 x-kui-view: canvas)에서 데모 섹션을 찍는다. 섹션 제목 · 설명 줄은 감춘다(조각만).
// 목록 카드: 컴포넌트마다 첫 섹션(라이트). Button 상세: 섹션마다 라이트 · 다크.
// 레포 루트에서: node research/쇼케이스-설계/조각-찍기.mjs   (BASE=… 로 서버를 바꿈 · 결과는 캡처/조각/ — git 무시)
import fs from "node:fs"
import { chromium } from "playwright"
import { parts } from "../../scripts/lib/paths.mjs"

const BASE = process.env.BASE ?? "http://localhost:3220"
const OUT = "research/쇼케이스-설계/캡처/조각"
fs.mkdirSync(OUT, { recursive: true })

const HIDE = `section.demo-section > h2, section.demo-section > .demo-note { display: none !important }
  section.demo-section { margin: 0 !important; padding: 24px !important; }
  *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important }`
const SKIP_GROUPS = new Set(["템플릿"])
const list = parts().filter((p) => !SKIP_GROUPS.has(p.group))
const BUTTON_SECTIONS = ["variants", "sizes", "icons", "pending", "disabled", "full", "labels"]

const browser = await chromium.launch()
async function shoot(scheme, jobs) {
  const ctx = await browser.newContext({
    viewport: { width: 960, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: scheme,
    extraHTTPHeaders: { "x-kui-view": "canvas" },
  })
  const fails = []
  const run = async (job) => {
    const page = await ctx.newPage()
    try {
      await page.goto(`${BASE}/parts/${job.slug}`, { waitUntil: "load", timeout: 30000 })
      await page.addStyleTag({ content: HIDE })
      await page.evaluate(() => document.fonts.ready)
      const sec = job.section
        ? page.locator(`section.demo-section[data-demo="${job.section}"]`)
        : page.locator("section.demo-section").first()
      await sec.waitFor({ state: "visible", timeout: 10000 })
      await sec.screenshot({ path: `${OUT}/${job.file}`, animations: "disabled" })
    } catch (e) {
      fails.push(`${job.file} — ${String(e.message).split("\n")[0]}`)
    } finally {
      await page.close()
    }
  }
  // 동시 4 — 한 컨텍스트 안 페이지 여럿(백그라운드 실행 아님)
  for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(run))
  await ctx.close()
  return fails
}

const cards = list.map((p) => ({ slug: p.slug, file: `${p.slug}.png` }))
const button = (scheme) =>
  BUTTON_SECTIONS.map((s) => ({ slug: "button", section: s, file: `button-${s}${scheme === "dark" ? "-dark" : ""}.png` }))
const fails = [...(await shoot("light", [...cards, ...button("light")])), ...(await shoot("dark", button("dark")))]
await browser.close()
console.log(`찍음 ${cards.length + BUTTON_SECTIONS.length * 2 - fails.length} · 실패 ${fails.length}`)
for (const f of fails) console.log("  " + f)
process.exit(fails.length ? 1 : 0)
