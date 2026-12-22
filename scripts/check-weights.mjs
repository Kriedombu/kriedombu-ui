// 시스템 검사 3 — 굵은 글(W1-첫일 3절 11 · 00-공통 3 「600 이상은 제목 · 묶음 제목 · 가격 · 합계 · 표의 열쇠 값 · 표 헤더 · 글 링크(긴 글 속은 아님) ·
//   남은 날의 오늘과 지남만. 긴 글은 굵게 하지 않는다」 · 05 60-1 · 50-3 · 50-10 · 「62」 · 10-27 · 10-28 · 30-30 · 30-31)
// 두 쪽을 본다(이유: CSS만 보면 브라우저 기본(h · th · b · strong)과 HeroUI · 앱 Tailwind가 굵게 만든 글을 놓치고, 그려진 쪽만 보면 올림 · 선택처럼
//   데모가 그 상태로 띄우지 않은 규칙을 놓친다).
//   ① CSS — components/styles/*.css에서 font-weight 600 이상(수 · bold · bolder · var(--kui-weight-title|strong))인 규칙의 선택자가 PLACES에 있는가
//   ② 그려진 쪽 — pnpm build:review 뒤 데모 앱의 컴포넌트 페이지마다(1280 · 라이트 · web · 촘촘) 글이 있는 요소 가운데 계산된 굵기 600 이상이
//      PLACES의 선택자 안이거나 제목(h1-h6 · role=heading) · 표 헤더(th · role=columnheader) 안인가
// PLACES의 항목마다 근거. tier "공통"은 00-공통 3 · 05가 근거, "컴포넌트 명세"는 컴포넌트 명세 줄만, "데모"은 데모(05 머리 「데모 전체 승인」)만 근거라
//   05에 예외 줄이 필요한 것(보고에 적는다). app: true는 패키지 CSS가 아니라 앱 글의 위치 — ②에서만 본다(①의 위치 · 쓰이지 않은 위치에 넣지 않음).
// 환경: WEIGHTS_STATIC=1(①만) · ONLY=slug,… · STYLES_DIR · KUI_BASE
import { chromium } from "playwright"

import { declarations, read, walk } from "./lib/css-walk.mjs"
import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { startServer } from "./lib/server.mjs"
import { openReady } from "../tests/lib.mjs"

const PLACES = [
  {
    place: "제목 · 그룹 제목",
    tier: "공통",
    basis:
      "00-공통 3 · 40:71 · 40:97 · 50:387 · 50:472 · 60:266 · 60:418 · 30:200 42-2 저장 실패 「제목 + 글」(데모 복원-A.jsx:297 `<b>`) · 40:160 51 divided 펼침 그룹의 헤더 글 --b 600(W2 판정 2-2 · 2026-11-30 「p0001봤는데 괜찮네.」 — 화면3 상품정보 · 반송반품 · 문의 그룹 제목) · 40 89 표지 글의 제목 700(D9 결정 115 — 색 자리 표시자 위 책 · 자료 표지 이름) · 디스플레이 스케일 제목 700(결정 161 G5 · G4-9 — 첫 화면 밴드 제목 · PageHead display) · 푸터 열 제목 h2 600(결정 161 G1-5 다 — GOV.UK footer navigation)",
    sel: [
      ".kui-page-title",
      // DocumentPage 위 줄 제목(h1 — D10 ④ · 1B · 2A 검토 화면의 문서 제목)
      ".kui-doc-title",
      '.kui-faq[data-variant="divided"] .kui-faq-title',
      ".kui-section-title",
      ".kui-panel-title",
      ".kui-banner-title",
      ".kui-link-card-title",
      ".kui-latest-title",
      ".kui-chart-title",
      ".kui-choice-card-title",
      ".kui-filter-title",
      ".kui-form-title",
      ".kui-alert-title",
      ".kui-empty-title",
      ".kui-error-title",
      ".kui-popover-title",
      ".kui-dialog-title",
      ".kui-rail-title",
      ".kui-prose h2",
      ".kui-prose h3",
      ".kui-line-error-title",
      ".kui-cover-title",
      // 디스플레이 스케일(결정 161 G5 · 규칙 4.8 — Radix 7 · 8 · 9 · 굵기 700): 첫 화면 밴드 제목(G4-9 — OverviewPage hero) · 큰 제목 PageHead size="display"
      ".kui-display-hero",
      ".kui-display-head",
      // 푸터 열 제목(h2 — 결정 161 G1-5 다 · GOV.UK footer navigation 열 제목) — 그룹 제목
      ".kui-site-frame-group-title",
    ],
  },
  {
    place: "가격 · 합계 · 열쇠 값",
    tier: "공통",
    basis:
      "00-공통 3 · 40:189 · 40:620 · 30:175 · 30:282 · 50:222 · 50:495 · 60:291 · 60:332 · 05 30-31",
    sel: [
      ".kui-price-value",
      ".kui-line-amount",
      ".kui-totals-row[data-total] > .kui-totals-name",
      ".kui-totals-row[data-total] > .kui-totals-value",
      ".kui-sticky-value",
      ".kui-stat-value",
      ".kui-num[data-strong]",
      ".kui-rows-meta[data-strong]",
      ".kui-compare-table td[data-strong]",
      ".kui-compare-list [data-strong]",
      ".kui-chart-center",
      '.kui-error[data-variant="page"] .kui-error-code',
    ],
  },
  {
    place: "표 헤더",
    tier: "공통",
    basis: "00-공통 3 · 05 30-30 · 30:75",
    sel: [".kui-table-th.kui-table-th", ".kui-prose-table th"],
  },
  {
    place: "글 링크",
    tier: "공통",
    basis: "05 60-1 · 60:43 · 20:126 · 50:354 · 10 9+",
    sel: [
      '.kui-text-link[data-variant="text"]',
      ".kui-field-note-text a",
      ".kui-latest-more",
      ".kui-toast-link",
      ".kui-back-link",
    ],
  },
  {
    place: "남은 날 오늘 · 지남",
    tier: "공통",
    basis: "00-공통 3 · 05 50-3",
    sel: ['.kui-due[data-tone="today"]', '.kui-due[data-tone="over"]'],
  },
  {
    place: "메뉴 고른 항목 · 이름 줄",
    tier: "공통",
    basis:
      "05 50-10 · 05 「62」 「이름 줄 600」 · 60 81 접힘 하위 패널 헤더(우리 Menu 패널의 이름 줄 형태 — W2 판정 11)",
    sel: [
      '.kui-menu-item[data-selected="true"] .kui-menu-label',
      ".kui-menu-header",
      ".kui-side-fly-head",
    ],
  },
  {
    place: "선택한 칩 형태 · 필터 지금 것",
    tier: "공통",
    // 37 적용된 필터 칩(.kui-chip[data-on])은 500으로 바뀌어 뺌 — W2 판정 1(docs/W2-판정.md:11 · 10:723)
    basis: "05 10-27(10:803 sel + sel-border + 600) · 05 10-28",
    sel: [
      '.kui-chip[aria-current="page"]',
      ".kui-chip-keep::after",
      '.kui-filter-line[aria-current="true"]',
    ],
  },
  {
    place: "선택 · 지금 위치 표시",
    tier: "컴포넌트 명세",
    basis:
      "10:658 점수 선택 · 20:239 달력 선택한 날 · 20:298 범위 달력 시작 · 끝 날 · 30:147 지금 페이지 · 60:17-21 헤더 · 드로어 · 단계 · 60:67 위치 줄 지금 · 60:135 단계 now · 60 123 아래 내비게이션 바 지금 항목 — 00-공통 3에 없음",
    sel: [
      '.kui-seg[data-scale="score"] .kui-seg-item[data-selected="true"]',
      '.kui-calendar-cell[data-selected="true"]',
      '.kui-calendar-cell.kui-range-cell:is( [data-selection-start="true"] , [data-selection-end="true"] )',
      'a.kui-pager-link[aria-current="page"]',
      'a.kui-pager-link[aria-current="page"]:hover',
      ".kui-pager-num::after",
      '.kui-breadcrumb[data-placement="bar"] .breadcrumbs__link[data-current="true"]',
      '.kui-step[data-state="now"] .kui-step-name',
      ".kui-step[data-current] .kui-step-name",
      '.kui-nav-link[aria-current="page"]',
      ".kui-nav-label::after",
      '.kui-nav-row[aria-current="page"]',
      // 123 아래 내비게이션 바 지금 항목(명세 60 123 상태 「지금 = 필 nav-active + 글 foreground 600」)
      '.kui-bottom-nav-link[aria-current="page"]',
    ],
  },
  {
    place: "결과 수 · 차트 값(툴팁 · 범례 · 축 막대)",
    tier: "데모",
    basis:
      "데모 복원-D.css:20 `.rvd-total b` · :39 `.rvd-tipr b` · :40 `.rvd-lg b` = --fw-s 600(컴포넌트.css:397 · 416 · 417) · 축 막대는 05 40-9 · 16 「모양은 97의 값을 따름」 — 00-공통 3에 없음",
    sel: [
      ".kui-chips-result b",
      ".kui-chart-tip-row > b",
      ".kui-chart-legend-value",
      ".kui-axis-value",
    ],
  },
  {
    place: "사진 관리 대표 배지",
    tier: "사람이 정함",
    basis:
      "40 92 상태 「대표 배지 … 600」 — W2 판정 6 「어드민 그대로 — 초록 필 배지」(2026-11-30) · 00-공통 3에 없음",
    sel: [".kui-photo-cover"],
  },
  {
    place: "로고 글(셸 템플릿 — SiteFrame · AdminFrame가 그림)",
    tier: "데모",
    basis:
      "D10 ④ 셸 템플릿이 앱의 로고 행을 맡음 — 데모 데모.jsx:78 · 179 헤더 `<b>` · 복원-B.css:15 `.rvb-logo`(80r) · :49 `.rvb-lg a` 600(81r) · W2 판정 7(웹 셸 로고 14/20 · 600 — 81 로고 행과 같은 값)",
    sel: [".kui-site-brand", ".kui-admin-brand"],
  },
  {
    place: "로고 글(앱의 것 — 데모 앱은 data-slot=demo-brand로 표시)",
    tier: "데모",
    basis:
      "데모 데모.jsx:78 · 179 헤더 · 푸터 `<b>`(700) · 복원-B.css:15 `.rvb-logo` --fw-t 700(80r) · :49 `.rvb-lg a` 600(81r) — 패키지 CSS가 아니라 앱 글",
    app: true,
    sel: ['[data-slot="demo-brand"]'],
  },
  {
    place:
      "매출r 큰 값(앱이 구성한 글 — 데모 앱은 data-slot=demo-sales-figure로 표시)",
    tier: "사람이 정함",
    basis:
      "30:405 「큰 값 --t 600」 · UC-매출r-01 · 05 「사람이 정한 것」 매출r 큰 값 굵기(2026-11-27 질문 다이얼로그) — 84 · 52의 700과 따로",
    app: true,
    sel: ['[data-slot="demo-sales-figure"]'],
  },
  {
    place: "상태 배지 xl(멀리서 읽는 상태 밴드)",
    tier: "컴포넌트 명세",
    basis:
      "50:524 69 StatusBadge size 「xl … 28/36 · 600」 — 쓰는 앱 요청(사이니지 상태 이름 · Polaris Badge large-100) · 00-공통 3에 없음",
    sel: ['.kui-badge[data-size="xl"]'],
  },
  {
    place: "글 버튼 · 안 읽음 · 겹친 수 배지 · 오류 첫 문장",
    tier: "컴포넌트 명세",
    basis:
      "10:60 「text … 글 --x 600」 · 30:176 「안 읽음 … 굵게」 · 50:557 「overlap … 11/16 600」 · 20:126 「굵은 첫 문장」 — 00-공통 3에 없음",
    sel: [
      '.kui-button[data-variant="text"]',
      ".kui-rows-title[data-unread]",
      '.kui-count[data-placement="overlap"]',
      ".kui-field-note-text :is(b, strong)",
    ],
  },
]

const norm = (s) =>
  s
    .replace(/\s+/g, " ")
    .replace(/\s*([>+~,])\s*/g, " $1 ")
    .trim()
const ALL = new Map()
for (const p of PLACES) if (!p.app) for (const s of p.sel) ALL.set(norm(s), p)

const isBold = (v) => {
  v = v.trim()
  if (/var\(--kui-weight-(title|strong)\)/.test(v)) return true
  if (/^(bold|bolder)$/.test(v)) return true
  const n = Number(v)
  return Number.isFinite(n) && n >= 600
}

// ① CSS
const DIR = process.env.STYLES_DIR ?? "components/styles"
const bad = []
const used = new Set()
let rules = 0
for (const f of walk(DIR, /\.css$/))
  for (const d of declarations(read(f), f)) {
    if (d.prop !== "font-weight") continue
    if (!isBold(d.value)) continue
    rules++
    // @media print 안의 굵기 되돌림 등은 굵게 하지 않으므로 isBold가 거른다
    const parts = d.selector.split(/,(?![^(]*\))/).map(norm)
    for (const part of parts) {
      const p = ALL.get(part)
      if (p) used.add(part)
      else
        bad.push(
          `① CSS ${f}:${d.line} ${part} { font-weight: ${d.value} } — 00-공통 3 · 05의 위치가 아님`
        )
    }
  }
const unused = [...ALL.keys()].filter((k) => !used.has(k))

// 시간 제한 단위 = 한 페이지(/parts/<slug> — 굵은 글 한 번 훑기). 상한 = 30초 — 2026-12-01 측정한 가장 긴 페이지 0.7초(/parts/grid)의 약 43배 · LINE_TIMEOUT_MS로 오버라이드
const LIMIT = unitLimit(30_000)
// ② 그려진 쪽
let pages = 0
let boldSeen = 0
if (process.env.WEIGHTS_STATIC !== "1") {
  const only = process.env.ONLY?.split(",").filter(Boolean)
  const server = process.env.KUI_BASE
    ? { base: process.env.KUI_BASE, stop() {} }
    : await startServer("WEIGHTS_PORT")
  try {
    const browser = await chromium.launch()
    const all = await runUnit("목차", LIMIT, async (own) => {
      const home = own(await browser.newPage())
      // 하이드레이션 전 읽기: 목차 링크 주소만
      await home.goto(server.base)
      return home
        .locator('a[href^="/parts/"]')
        .evaluateAll((a) => a.map((x) => x.getAttribute("href").slice(7)))
    })
    const slugs = all.filter((s) => !only || only.includes(s))
    if (!slugs.length) throw new Error("데모 페이지가 없다")
    const placeSel = PLACES.map((p) => ({
      place: p.place,
      sel: p.sel
        .filter((s) => !/::/.test(s))
        .map((s) => s.replace(/:hover/g, ""))
        .join(", "),
    }))
    const seen = new Map() // 같은 위치(컴포넌트 · 요소)는 한 번만
    const one = async (own, slug) => {
      const ctx = own(
        await browser.newContext({
          viewport: { width: 1280, height: 900 },
          locale: "ko-KR",
        })
      )
      const page = await ctx.newPage()
      await openReady(page, `${server.base}/parts/${slug}`)
      await page.waitForTimeout(300)
      const found = await page.evaluate((placeSel) => {
        const out = []
        let bold = 0
        const walker = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT
        )
        const done = new Set()
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent.trim()) continue
          const el = n.parentElement
          if (!el || done.has(el)) continue
          done.add(el)
          const cs = getComputedStyle(el)
          if (Number(cs.fontWeight) < 600) continue
          const r = el.getBoundingClientRect()
          // 닫힌 <details> 안은 상자가 있어도 그려지지 않는다 — checkVisibility
          if (
            !r.width ||
            !r.height ||
            cs.visibility === "hidden" ||
            !el.checkVisibility()
          )
            continue
          if (
            el.closest(
              ".kui-sr-only, .kui-sr-block, [aria-hidden='true'] [style*='height: 0']"
            )
          )
            continue
          bold++
          if (el.closest("h1, h2, h3, h4, h5, h6, [role='heading']")) continue
          if (el.closest("th, [role='columnheader']")) continue
          if (placeSel.some((p) => p.sel && el.closest(p.sel))) continue
          const slotEl = el.closest("[data-slot]")
          out.push({
            slot: slotEl?.dataset.slot ?? "",
            tag: el.tagName.toLowerCase(),
            cls: String(el.className?.baseVal ?? el.className ?? "")
              .split(/\s+/)
              .slice(0, 3)
              .join("."),
            w: cs.fontWeight,
            text: n.textContent.trim().slice(0, 24),
          })
        }
        return { out, bold }
      }, placeSel)
      boldSeen += found.bold
      for (const f of found.out) {
        const key = `${f.slot}|${f.tag}.${f.cls}`
        if (!seen.has(key)) seen.set(key, { ...f, slugs: [] })
        if (!seen.get(key).slugs.includes(slug)) seen.get(key).slugs.push(slug)
      }
      pages++
    }
    const queue = [...slugs]
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        while (queue.length) {
          // 페이지 하나가 시간 제한 단위(scripts/lib/line-timeout.mjs) — 멈추면 그 페이지 이름으로 실패
          const slug = queue.shift()
          await runUnit(`/parts/${slug}`, LIMIT, (own) => one(own, slug)).catch(
            (e) => bad.push(failLine(`/parts/${slug}`, e))
          )
        }
      })
    )
    await closeWithin(browser)
    for (const f of seen.values())
      bad.push(
        `② 그려진 페이지 [${f.slot || "슬롯 없음"}] ${f.tag}${f.cls ? "." + f.cls : ""} ${f.w} 「${f.text}」 — ${f.slugs.slice(0, 4).join(" · ")}${f.slugs.length > 4 ? ` 외 ${f.slugs.length - 4}` : ""}`
      )
  } catch (e) {
    // 목차 단위가 넘거나 페이지가 없음 — 이름 있는 실패 한 줄로
    bad.push(failLine("② 실행 오류", e))
  } finally {
    server.stop()
  }
}

const tiers = PLACES.filter((p) => p.tier !== "공통")
  .map((p) => `${p.place}(${p.tier})`)
  .join(" · ")
const tail = `CSS 굵은 규칙 ${rules}${process.env.WEIGHTS_STATIC !== "1" ? ` · 그려진 페이지 ${pages}페이지 굵은 글 ${boldSeen}` : " · 그려진 페이지 건너뜀(WEIGHTS_STATIC=1)"} · 컴포넌트 명세 · 데모만이 근거인 위치(05에 예외 줄 필요): ${tiers}${unused.length ? ` · 쓰이지 않은 위치 ${unused.join(" · ")}` : ""}`
if (bad.length) {
  console.error(`굵은 글 검사 실패 ${bad.length}건`)
  for (const b of bad) console.error(`- ${b}`)
  console.error(tail)
  process.exit(1)
}
console.log(`굵은 글 검사 통과 — ${tail}`)
