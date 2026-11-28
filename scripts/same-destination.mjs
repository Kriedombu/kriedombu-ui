// 같은 목적지 표(C-027) — 견본 화면 · 틀마다 같은 주소로 가는 링크를 모양(data-slot)별로 모아 docs/같은-목적지.md에 쓴다(W2 검토 패키지의 원료 · 사람 판정)
// 검토 빌드 뒤에(`pnpm build:review`) — 쿠키가 없으면 그 화면의 기본 사용자로 그린다. 둘 이상의 모양으로 같은 곳에 가는 주소만 「여럿」 표시
// `--check`(pnpm check:same-destination)는 쓰지 않고 견준다 — 문서가 지금 화면과 다르면 1(2026-11-28 결정 97 뒤에도 /api 주소가 남아 있던 일)
import { readFileSync, writeFileSync } from "node:fs"
import { chromium } from "playwright"

import { startServer } from "./lib/server.mjs"

const server = await startServer("DEST_PORT")
const out = [
  "# 같은 목적지 표(C-027)",
  "",
  "견본 화면 · 틀마다 같은 주소로 가는 링크와 단추를 모양별로 모은 표다. 사람이 W2에서 「한 화면에 같은 곳으로 가는 길이 여럿이어도 되는가」를 판정한다. 만든 것: `node scripts/same-destination.mjs`(검토 빌드).",
  "",
]
try {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await page.goto(server.base)
  const screens = await page
    .locator("a[data-screen]")
    .evaluateAll((a) =>
      a.map((x) => [
        x.getAttribute("data-screen"),
        x.getAttribute("href"),
        x.textContent.trim(),
      ])
    )
  for (const [slug, href, title] of screens) {
    await page.goto(server.base + href, { waitUntil: "load" })
    await page.waitForTimeout(500)
    const map = await page.evaluate(() => {
      const m = {}
      for (const a of document.querySelectorAll("[data-demo] a[href]")) {
        const h = a.getAttribute("href")
        if (!h.startsWith("/") || a.closest("[hidden]")) continue
        const shape = a.closest("[data-slot]")?.getAttribute("data-slot") ?? "a"
        const name = (a.getAttribute("aria-label") ?? a.textContent ?? "")
          .replace(/\s+/g, " ")
          .trim()
        ;(m[h.split("#")[0]] ??= []).push(`${shape} 「${name}」`)
      }
      return m
    })
    out.push(
      `## ${title} (\`${slug}\` · \`${href}\`)`,
      "",
      "| 목적지 | 모양 「이름」 | 여럿 |",
      "| --- | --- | --- |"
    )
    for (const [h, list] of Object.entries(map).sort())
      out.push(
        `| \`${h}\` | ${[...new Set(list)].join(" · ")} | ${new Set(list).size > 1 ? "여럿" : ""} |`
      )
    out.push("")
  }
  await browser.close()
} finally {
  server.stop()
}
const FILE = "docs/같은-목적지.md"
if (process.argv.includes("--check")) {
  if (readFileSync(FILE, "utf8") !== out.join("\n")) {
    console.error(
      `같은 목적지 표 검사 실패 — ${FILE}이 지금 화면과 다름(node scripts/same-destination.mjs로 다시 쓴다)`
    )
    process.exit(1)
  }
  console.log(`같은 목적지 표 검사 통과 — ${FILE}이 지금 화면과 같음`)
} else {
  writeFileSync(FILE, out.join("\n"))
  console.log(`같은 목적지 표 — ${FILE}`)
}
