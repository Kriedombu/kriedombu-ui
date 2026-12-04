// 접근성 게이트 — axe-core로 WCAG 2.2 AA 규칙 위반을 센다 (backlog 8 · B1 · 검수 기준: 자동 검사 위반 0)
// 폭 360 · 1280 두 번 잰다(좁은 폭에서만 보이는 메뉴 단추 등). 상태 경로(?state=…)도 경로 목록에 넣는다
// 모드마다 잰다(backlog 38 · D55-③): 브라우저의 기기 설정(colorScheme)을 라이트 · 다크로 — 머리 스크립트가 저장값이 없으면 그것을 따른다
//   MODES=dark 처럼 좁힐 수 있다
// 「<경로>#bottom」은 맨 아래까지 내린 뒤 잰다(맨 위로 단추 · 얇아진 머리글 — scripts/lib/paths.mjs가 견본 화면 · 틀마다와 맨 위로 단추 견본 쪽에 붙인다)
// 경로 × 폭 × 모드를 A11Y_CONCURRENCY(기본 4)개씩 함께 연다 — 화면을 바꾸지 않고 보기만 하므로 서로 걸리지 않는다. 결과는 경로 순서로 적는다
// 경로(scripts/lib/paths.mjs): 목차 첫 화면(/) + 견본 화면 대장의 화면 · 틀(상태 전부 · 맨 아래) + 부품 목차의 부품 쪽 · A11Y_PATHS · 인수로 주면 그것만
//   SCREENS · PARTS로 대장을 좁히고, A11Y_PART=k/n이면 경로를 n몫으로 나눈 k번째만 잰다(한 번에 길 때 — 모든 몫이 0이어야 통과)
// 사용: pnpm build:review 뒤 `pnpm check:a11y`(상태 경로는 검토 빌드에서만 그 상태를 그린다)
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { chromium } from "playwright"

import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { a11yPaths, share } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"
import { openReady } from "../tests/lib.mjs"

const require = createRequire(import.meta.url)
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8")
const argPaths = process.argv.slice(2).filter((a) => a.startsWith("/"))
const PATHS = share(argPaths.length ? argPaths : a11yPaths(), "A11Y_PART")
if (!PATHS.length) {
  console.error("접근성 게이트 실패 — 잴 경로가 없다")
  process.exit(1)
}
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
const WIDTHS = [360, 1280]
const MODES = (process.env.MODES ?? "light,dark").split(",").filter(Boolean)
const CONCURRENCY = Number(process.env.A11Y_CONCURRENCY ?? 4)
// 시간 제한 단위 = 한 장(경로 · 폭 · 모드). 상한 = 60초 — 2026-12-01 잰 가장 긴 장 1.7초(/screens/products @ 360px · 동시 4)의 약 35배. 상태 경로의 기다림(0.9초 + 다시 옮김 최대 5초)을 넣어도 열 배 넘게 남음 · LINE_TIMEOUT_MS로 덮음
const LIMIT = unitLimit(60_000)
const atOf = ([path, width, mode]) =>
  `${path} @ ${width}px · ${mode === "dark" ? "다크" : "라이트"}`

/** 한 장 — [경로, 폭, 모드]를 재서 { count, lines }(위반 수 · 적을 줄) */
async function measure(own, browser, base, [path, width, mode]) {
  const at = atOf([path, width, mode])
  const lines = []
  let count = 0
  // 로그인하지 않고 잰다(시험 로그인은 결정 97로 뺐다) — 손님 · 권한 없음은 ?state=guest · forbidden 장이 맡는다
  const ctx = own(
    await browser.newContext({
      viewport: { width, height: 900 },
      locale: "ko-KR",
      colorScheme: mode,
    })
  )
  try {
    const page = await ctx.newPage()
    // 화면이 죽어도(Next 오류 화면) axe는 통과할 수 있다 — 불러오며 생긴 브라우저 오류도 위반으로 센다
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]))
    let lastNav = Date.now()
    page.on("framenavigated", (f) => {
      if (f === page.mainFrame()) lastNav = Date.now()
    })
    // 앱이 부른 요청(자동 제출의 POST · 새로 받기 router.refresh의 RSC — 주소가 그대로라 framenavigated가 늦거나 없음)도 옮김으로 센다.
    // 부하에서 새로 받기가 늦게 시작해 조용함 600ms가 그 전에 끝나, 머리를 다시 그리는 동안 <title>이 빈 문서를 쟀다
    // (2026-12-03 /screens/admin/review/1?state=warn 360 다크 — 두 몫 동시. Next의 시험 도구 router act도 라우터 요청이 다 끝나기를 기다림)
    let inflight = 0
    const app = (r) =>
      ["fetch", "xhr", "document"].includes(r.resourceType()) &&
      r.frame() === page.mainFrame()
    page.on("request", (r) => {
      if (!app(r)) return
      inflight++
      lastNav = Date.now()
    })
    for (const ev of ["requestfinished", "requestfailed"])
      page.on(ev, (r) => {
        if (!app(r)) return
        inflight = Math.max(0, inflight - 1)
        lastNav = Date.now()
      })
    const res = await openReady(page, `${base}${path}`)
    // 없는 경로(404)는 셸만 그려져 axe를 통과한다 — 대장 · 경로 파일의 틀린 경로를 위반으로 센다(경로마다 한 번)
    if (
      width === WIDTHS[0] &&
      mode === MODES[0] &&
      (!res || res.status() >= 400)
    ) {
      count++
      lines.push(
        `✗ ${path} — 응답 ${res?.status() ?? "없음"}(${(res?.status() ?? 0) >= 500 ? "서버 오류" : "없는 경로"})`
      )
    }
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(path.includes("state=") ? 900 : 400)
    // 화면이 저절로 다시 옮겨 가는 동안(강제 결과의 자동 제출 뒤 같은 주소로 다시 읽기 — 견본 화면 1B 등)은 재지 않는다 —
    // 옮겨 가는 도중의 문서(머리 <title>이 잠깐 빈 때)를 재면 axe document-title이 흔들린다. 마지막 옮김 · 앱 요청 뒤 600ms 조용하고
    // 걸린 앱 요청이 없을 때까지(최대 5초)
    for (let i = 0; i < 25 && (Date.now() - lastNav < 600 || inflight > 0); i++)
      await page.waitForTimeout(200)
    // 「#bottom」 경로 — 맨 아래까지 내린 화면(맨 위로 떠 있는 단추 · 얇아진 고정 머리글이 보이는 상태 · backlog 36 · 37)
    //   맨 위로 단추가 나올 만큼 긴 화면만(한 화면의 1.25배 넘게 더 내릴 곳) — 짧은 화면은 조금만 내려가 고정 머리글이 위 칸을 반쯤 덮은
    //   자리에서 재게 된다(axe target-size가 「가려진 단추」로 센다 — 스크롤 한 자리의 우연)
    if (path.endsWith("#bottom")) {
      const scrolled = await page.evaluate(() => {
        const room = document.documentElement.scrollHeight - window.innerHeight
        if (room < window.innerHeight * 1.25) return false
        window.scrollTo(0, room)
        return true
      })
      if (scrolled) await page.waitForTimeout(500)
    }
    // 모드가 기기 설정을 따랐는가 — 머리 스크립트가 빠지면 다크 장이 라이트를 잰다
    const theme = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme")
    )
    if (theme !== mode) {
      count++
      lines.push(
        `✗ ${at} — 모드가 기기 설정을 따르지 않았다(<html data-theme="${theme}">)`
      )
    }
    await page.addScriptTag({ content: axeSource })
    const result = await page.evaluate(
      (tags) =>
        window.axe.run(document, { runOnly: { type: "tag", values: tags } }),
      TAGS
    )
    for (const e of errors) {
      count++
      lines.push(`✗ ${at} — 브라우저 오류: ${e}`)
    }
    for (const v of result.violations) {
      count += v.nodes.length
      lines.push(`✗ ${at} — ${v.id} (${v.impact}) ${v.help}`)
      for (const n of v.nodes.slice(0, 3))
        lines.push(
          `    ${n.target.join(" ")} — ${n.failureSummary?.split("\n")[1]?.trim() ?? ""}`
        )
    }
  } catch (e) {
    count++
    lines.push(`✗ ${at} — 실행 오류: ${e.message.split("\n")[0]}`)
  }
  return { count, lines }
}

let violations = 0
const tasks = PATHS.flatMap((p) =>
  WIDTHS.flatMap((w) => MODES.map((m) => [p, w, m]))
)
const server = await startServer("A11Y_PORT")
try {
  const browser = await chromium.launch()
  const results = new Array(tasks.length)
  let next = 0
  await Promise.all(
    Array.from({ length: Math.max(1, CONCURRENCY) }, async () => {
      while (next < tasks.length) {
        const i = next++
        // 한 장이 시간 제한 단위(scripts/lib/line-timeout.mjs) — 멈추면 그 장 이름으로 위반 하나
        results[i] = await runUnit(atOf(tasks[i]), LIMIT, (own) =>
          measure(own, browser, server.base, tasks[i])
        ).catch((e) => ({
          count: 1,
          lines: [`✗ ${failLine(atOf(tasks[i]), e)}`],
        }))
      }
    })
  )
  for (const r of results) {
    violations += r.count
    for (const line of r.lines) console.error(line)
  }
  await closeWithin(browser)
} finally {
  server.stop()
}
if (violations) {
  console.error(`접근성 게이트 실패 — 위반 ${violations}건`)
  process.exit(1)
}
console.log(
  `접근성 게이트 통과${process.env.A11Y_PART ? `(몫 ${process.env.A11Y_PART})` : ""} — ${PATHS.length}개 경로 × ${WIDTHS.join("/")}px × 모드 ${MODES.join(" · ")} = ${tasks.length}장 (axe ${TAGS.join(" · ")} · 동시 ${CONCURRENCY})`
)
