// 접근성 게이트 — axe-core로 WCAG 2.2 AA 규칙 위반을 센다 (backlog 8 · B1 · 검수 기준: 자동 검사 위반 0)
// 너비 360 · 1280 두 번 검사한다(좁은 너비에서만 보이는 메뉴 버튼 등). 상태 경로(?state=…)도 경로 목록에 넣는다
// 모드마다 검사한다(backlog 38 · D55-③): 브라우저의 기기 설정(colorScheme)을 라이트 · 다크로 — 머리 스크립트가 저장값이 없으면 그것을 따른다
//   MODES=dark 처럼 좁힐 수 있다
// 「<경로>#bottom」은 맨 아래까지 내린 뒤 검사한다(맨 위로 버튼 · 얇아진 헤더 — scripts/lib/paths.mjs가 샘플 화면 · 템플릿마다와 맨 위로 버튼 데모 페이지에 붙인다)
// 경로 × 너비 × 모드를 A11Y_CONCURRENCY(기본 4)개씩 함께 연다 — 화면을 바꾸지 않고 보기만 하므로 서로 걸리지 않는다. 결과는 경로 순서로 적는다
// 경로(scripts/lib/paths.mjs): 목차 첫 화면(/) + 샘플 화면 레지스트리의 화면 · 템플릿(상태 전부 · 맨 아래) + 컴포넌트 목록의 컴포넌트 페이지 · A11Y_PATHS · 인수로 주면 그것만
//   SCREENS · PARTS로 레지스트리를 좁히고, A11Y_PART=k/n이면 경로를 n샤드로 나눈 k번째만 검사한다(한 번에 길 때 — 모든 샤드가 0이어야 통과)
// 낭독 경계(결정 174 A): 장마다 tests/sr-gaps.mjs — NVDA가 붙여 읽는 글 조각(주석 사이 공백 · 이름 안 상자 경계)도 위반으로 센다
// 이어 읽힘(결정 194): 장마다 tests/sr-joins.mjs — 크롬이 트리에서 뺀 flex · grid 셀의 글이 공백 없이 이웃함(NVDA 「재고 있음신상품」)
// 빈줄(결정 183 N2): 장마다 tests/sr-blanks.mjs — 숨긴 블록 싸개 · 블록 사이 빈 숨긴 요소(NVDA 「빈줄」)
// 읽기 전용 이름(결정 184): 장마다 tests/sr-readonly.mjs — 편집창 · 체크박스 · 스위치 밖 역할의 읽기 전용은 이름에 「읽기 전용」
// 크기 0 스켈레톤(2026-12-19): 장마다 tests/skeleton-size.mjs — 불러오는 중 자리가 접혀 그려지지 않음
// 사용: pnpm build:review 뒤 `pnpm check:a11y`(상태 경로는 검토 빌드에서만 그 상태를 그린다)
import { chromium } from "playwright"

import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { a11yPaths, share } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"
import {
  AXE_EXTRA_RULES,
  AXE_TAGS as TAGS,
  axeViolations,
} from "../tests/axe.mjs"
import { srGaps } from "../tests/sr-gaps.mjs"
import { srJoins } from "../tests/sr-joins.mjs"
import { srBlanks } from "../tests/sr-blanks.mjs"
import { srReadOnly } from "../tests/sr-readonly.mjs"
import { flatSkeletons } from "../tests/skeleton-size.mjs"
import { appQuiet, openReady, trackApp } from "../tests/lib.mjs"

const argPaths = process.argv.slice(2).filter((a) => a.startsWith("/"))
const PATHS = share(argPaths.length ? argPaths : a11yPaths(), "A11Y_PART")
if (!PATHS.length) {
  console.error("접근성 게이트 실패 — 잴 경로가 없다")
  process.exit(1)
}
const WIDTHS = [360, 1280]
const MODES = (process.env.MODES ?? "light,dark").split(",").filter(Boolean)
const CONCURRENCY = Number(process.env.A11Y_CONCURRENCY ?? 4)
// 시간 제한 단위 = 한 장(경로 · 너비 · 모드). 상한 = 60초 — 2026-12-01 측정한 가장 긴 장 1.7초(/screens/products @ 360px · 동시 4)의 약 35배. 상태 경로의 기다림(0.9초 + 다시 옮김 최대 5초)을 넣어도 열 배 넘게 남음 · LINE_TIMEOUT_MS로 오버라이드
const LIMIT = unitLimit(60_000)
const atOf = ([path, width, mode]) =>
  `${path} @ ${width}px · ${mode === "dark" ? "다크" : "라이트"}`

/** 한 장 — [경로, 너비, 모드]를 검사해 { count, lines }(위반 수 · 적을 줄) */
async function measure(own, browser, base, [path, width, mode]) {
  const at = atOf([path, width, mode])
  const lines = []
  let count = 0
  // 로그인하지 않고 검사한다(테스트 로그인은 결정 97로 뺐다) — 손님 · 권한 없음은 ?state=guest · forbidden 장이 맡는다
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
    // 앱 요청 · 옮김 기록(자동 제출 · 새로고침 router.refresh의 RSC) — 검사 전 조용함(appQuiet)이 읽는다.
    // 부하에서 새로고침이 늦게 시작해, 머리를 다시 그리는 동안 <title>이 빈 문서를 검사했다(2026-12-03 /screens/admin/review/1?state=warn 360 다크)
    trackApp(page)
    const res = await openReady(page, `${base}${path}`)
    // 없는 경로(404)는 셸만 그려져 axe를 통과한다 — 레지스트리 · 경로 파일의 틀린 경로를 위반으로 센다(경로마다 한 번)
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
    // 화면이 저절로 다시 옮겨 가는 동안(강제 결과의 자동 제출 뒤 같은 주소로 다시 읽기 — 샘플 화면 1B 등)은 검사하지 않는다 —
    // 옮겨 가는 도중의 문서(머리 <title>이 잠깐 빈 때)를 검사하면 axe document-title이 흔들린다(tests/lib.mjs appQuiet)
    await appQuiet(page)
    // 「#bottom」 경로 — 맨 아래까지 내린 화면(맨 위로 떠 있는 버튼 · 얇아진 고정 헤더가 보이는 상태 · backlog 36 · 37)
    //   맨 위로 버튼이 나올 만큼 긴 화면만(한 화면의 1.25배 넘게 더 내릴 곳) — 짧은 화면은 조금만 내려가 고정 헤더가 위 칸을 반쯤 덮은
    //   위치에서 검사하게 된다(axe target-size가 「가려진 버튼」로 센다 — 스크롤 한 위치의 우연)
    if (path.endsWith("#bottom")) {
      const scrolled = await page.evaluate(() => {
        const room = document.documentElement.scrollHeight - window.innerHeight
        if (room < window.innerHeight * 1.25) return false
        window.scrollTo(0, room)
        return true
      })
      if (scrolled) await page.waitForTimeout(500)
    }
    // 모드가 기기 설정을 따랐는가 — 머리 스크립트가 빠지면 다크 장이 라이트를 검사한다
    const theme = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme")
    )
    if (theme !== mode) {
      count++
      lines.push(
        `✗ ${at} — 모드가 기기 설정을 따르지 않았다(<html data-theme="${theme}">)`
      )
    }
    const result = await axeViolations(page)
    for (const e of errors) {
      count++
      lines.push(`✗ ${at} — 브라우저 오류: ${e}`)
    }
    // 낭독 경계(결정 174 A — tests/sr-gaps.mjs): NVDA가 붙여 읽는 글 조각. 너비마다 첫 모드에서만(모드는 상자를 바꾸지 않는다)
    if (mode === MODES[0])
      for (const g of await srGaps(page)) {
        count++
        lines.push(
          `✗ ${at} — 낭독 경계(${g.kind === "comment" ? "주석 사이 공백" : "상자 경계"}) ${g.where} 「${g.text}」 — SrGap(components/core/sr-gap.tsx) · 글 마디 하나로`
        )
      }
    // 이어 읽힘(결정 194 — tests/sr-joins.mjs): 한 줄로 붙여 읽는 이웃 글. 너비마다 첫 모드에서만
    if (mode === MODES[0])
      for (const j of await srJoins(page)) {
        count++
        lines.push(
          `✗ ${at} — 이어 읽힘 ${j.where} 「${j.text}」 — 조각 사이 SrGap(components/core/sr-gap.tsx) · flex <p>는 role="paragraph"`
        )
      }
    // 읽기 전용 이름(결정 184 — tests/sr-readonly.mjs): NVDA가 말하지 않는 역할의 읽기 전용. 너비마다 첫 모드에서만
    if (mode === MODES[0])
      for (const r of await srReadOnly(page)) {
        count++
        lines.push(
          `✗ ${at} — 읽기 전용을 말하지 않음 ${r.where} ${r.role} 「${r.name}」 — 이름에 「읽기 전용」(SaidLabel · copy select.readOnly)`
        )
      }
    // 빈줄(결정 183 N2 — tests/sr-blanks.mjs): NVDA 브라우즈 모드가 「빈줄」로 읽는 시각적으로 숨긴 텍스트 위치. 너비마다 첫 모드에서만
    if (mode === MODES[0])
      for (const b of await srBlanks(page)) {
        count++
        lines.push(
          b.kind === "wrap"
            ? `✗ ${at} — 빈줄(감춘 블록 싸개 · 안에 ${b.inner}) ${b.where} — .kui-sr-only 대신 .kui-sr-block`
            : b.kind === "focus"
              ? `✗ ${at} — 빈줄(빈 포커스 자리) ${b.where} — 비었을 때는 tabindex를 떼고 포커스를 옮길 때만 붙임`
              : `✗ ${at} — 빈줄(블록 사이 빈 숨긴 요소) ${b.where} — 지우거나 뒤 블록의 글 첫머리로`
        )
      }
    // 크기 0 스켈레톤(tests/skeleton-size.mjs) — 상태 경로(?state=loading)의 불러오는 중 자리가 그려지는지. 너비마다 첫 모드에서만
    if (mode === MODES[0])
      for (const f of await flatSkeletons(page)) {
        count++
        lines.push(
          `✗ ${at} — 크기 0 스켈레톤 ${f.where} — %(너비 · 네모 높이)가 내용 맞춤 부모 안에서 접힘 · 네모는 높이 있는 래퍼 안에`
        )
      }
    for (const v of result) {
      count += v.n
      lines.push(`✗ ${at} — ${v.id} (${v.impact}) ${v.help}`)
      for (const n of v.nodes) lines.push(`    ${n.target} — ${n.why}`)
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
  `접근성 게이트 통과${process.env.A11Y_PART ? `(몫 ${process.env.A11Y_PART})` : ""} — ${PATHS.length}개 경로 × ${WIDTHS.join("/")}px × 모드 ${MODES.join(" · ")} = ${tasks.length}장 (axe ${TAGS.join(" · ")} + ${AXE_EXTRA_RULES.join(" · ")} · 동시 ${CONCURRENCY})`
)
