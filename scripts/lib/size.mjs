// 앱이 처음 열 때 받는 JS · CSS 크기(결정 198 · D18 성능 예산) — check:examples-app ⑥이 독립 실행 앱(패키지 설치 · 일반 빌드)에서 측정한다
//  - 측정값 = 브라우저 Resource Timing의 encodedBodySize(next start가 gzip으로 보낸 바이트) 합 · 같은 주소는 한 번 · KB = 1024바이트
//  - 기다림 = load 사건까지 — Next가 HTML에 적은 스크립트(async)는 load 전에 받는다. 하이드레이션 후 늦게 import하는 조각(dynamic import)은 첫 로드가 아니다
//  - 한도 = docs/명세/번들-크기-예산.json(측정값 + 10% · 10KB 단위 올림 — 늘리려면 사용자 판정)
//  - 데모 앱은 측정하지 않는다 — 레지스트리가 모든 컴포넌트를 import해 앱의 실제 무게를 대표하지 않는다(docs/D18-성능.md 1절)
import { readFileSync } from "node:fs"
import path from "node:path"

import { chromium } from "playwright"

import { runUnit, unitLimit } from "./line-timeout.mjs"
import { startServer } from "./server.mjs"

export const BUDGET_FILE = "docs/명세/번들-크기-예산.json"
/** 루트 레이아웃만 그리는 빈 페이지 — 패키지가 모든 앱 바닥에 더하는 크기를 측정한다 */
export const EMPTY_ROUTE = "/kui-size-empty"
export const EMPTY_PAGE = "export default function Page() {\n  return null\n}\n"

/** 경로 하나를 측정하는 상한 — 안쪽 기다림(goto · evaluate)이 멈추면 그 경로 이름으로 실패(check:test-waits ⑦) */
const LIMIT = unitLimit(60_000)

const kb = (b) => Math.round((b / 1024) * 10) / 10

/** cwd의 next start(빌드가 끝난 앱)를 빈 포트에 띄워 경로마다 첫 로드 JS · CSS(KB) */
export async function firstLoad(cwd, routes) {
  const server = await startServer("SIZE_PORT", { cwd })
  const browser = await chromium.launch()
  const out = []
  try {
    for (const route of routes)
      await runUnit(`크기 ${route}`, LIMIT, async (own) => {
        const ctx = own(await browser.newContext({ locale: "ko-KR" }))
        const page = await ctx.newPage()
        // 하이드레이션 전: 하이드레이션을 기다리지 않는다 — load까지 받은 바이트(첫 로드)만 측정한다
        const res = await page.goto(server.base + route, { waitUntil: "load" })
        const entries = await page.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .map((e) => ({ name: e.name, size: e.encodedBodySize }))
        )
        const seen = new Map()
        for (const e of entries) {
          const p = new URL(e.name).pathname
          if (/\.(js|css)$/.test(p)) seen.set(p, e.size)
        }
        const sum = (ext) =>
          [...seen]
            .filter(([p]) => p.endsWith(ext))
            .reduce((a, [, s]) => a + s, 0)
        out.push({
          route,
          status: res?.status() ?? 0,
          js: kb(sum(".js")),
          css: kb(sum(".css")),
        })
      })
  } finally {
    await browser.close()
    server.stop()
  }
  return out
}

/** 측정값과 한도를 견줌 → { values, fails } — values는 한도 셋과 같은 이름 */
export function judgeSize(repo, rows) {
  const budget = JSON.parse(readFileSync(path.join(repo, BUDGET_FILE), "utf8"))
  const fails = []
  for (const r of rows)
    if (r.status !== 200) fails.push(`크기 재기 — ${r.route} 응답 ${r.status}`)
  const empty = rows.find((r) => r.route === EMPTY_ROUTE)
  const examples = rows.filter((r) => r.route !== EMPTY_ROUTE)
  const heaviest = examples.reduce((a, r) => (r.js > a.js ? r : a), examples[0])
  const values = {
    emptyPageJs: empty?.js ?? NaN,
    examplePageJsMax: heaviest?.js ?? NaN,
    css: Math.max(...rows.map((r) => r.css)),
  }
  const names = {
    emptyPageJs: `빈 페이지 JS(${EMPTY_ROUTE} — 패키지 바닥)`,
    examplePageJsMax: `가장 무거운 예제 페이지 JS(${heaviest?.route})`,
    css: "CSS",
  }
  for (const k of Object.keys(values)) {
    const limit = budget[k]
    if (typeof limit !== "number")
      fails.push(`${BUDGET_FILE}에 ${k} 한도가 없다`)
    else if (!(values[k] <= limit))
      fails.push(
        `번들 크기 예산 넘음 — ${names[k]} ${values[k]}KB > 한도 ${limit}KB(${BUDGET_FILE} · 늘리려면 사용자 판정 — 결정 198)`
      )
  }
  return { values, budget, fails }
}
