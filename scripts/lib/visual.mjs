// 스크린샷 비교(check:visual · visual:approve · visual:restore)의 공용 — 찍는 법 · 조합 · 견줌
//
// D3(2026-12-01 · 액션플랜-디자인시스템 D3 · 05 「D3 스크린샷 비교 기준 바꿈」): 기준은 승인 데모 HTML이 아니라 「마지막으로 승인한 우리 컴포넌트 페이지 그림」이다
// (Storybook · Chromatic의 기준 이미지 방식 — 바뀌면 차이를 보이고 사람이 승인하면 새 기준). 데모(컴포넌트-데모.html) · 짝 표 · 판정된 차이 목록은 제거했다
//
// 무엇을 찍나 — 컴포넌트 목차(scripts/lib/paths.mjs parts())의 페이지마다 /parts/<slug> 캔버스 보기(요청 헤더 x-kui-view: canvas — 사용법 블록 없음)를
//   조각(unit)으로 나눠 찍는다(units — 아래). 조각 = 데모 섹션(section.demo-section · 이름은 data-demo) + 섹션 밖에 보이는 덩어리(이름 「밖<n>」)
//   — 페이지 통째 한 장이면 작은 차이가 큰 넓이에 묻혀 비율 임계값(RATIO)을 넘지 못한다(측정한 페이지 높이 800-4,285)
// 조합 — 밀도 촘촘 × 테마 4(웹 · 웹 다크 · 어드민 · 어드민 다크) × 너비 2(넓게 · 휴대폰 360) × radius 2(기본 · 한 단계 둥글게) = 16
//   보통 · 넉넉은 토큰 검사(check:tokens · check:token-values) · 컴포넌트 테스트가 검사한다(액션플랜 D3). radius 둘은 05:27 사람이 정한 범위 그대로(권고 기록 D3)
//
// 기준 — research/기준-이미지/기준.sha256.json(커밋 · 요소 스크린샷마다 「바이트 너비x높이 sha256」 또는 「안 보임」). PNG는 커밋하지 않는다(05:26 사람이 정함) —
//   승인 · 검사 때 찍은 그림을 레포 밖 캐시(BASE_CACHE — sha256 이름의 PNG · 여러 worktree가 함께 씀)에 둔다. 캐시가 비면 `pnpm visual:restore`가
//   목록에 적힌 승인 버전(커밋)을 레포 밖에 풀어 다시 찍어 채운다
//
// 찍는 법 — 기준과 검사가 같다. 이 값을 바꾸면 기준이 모두 바뀌므로 차이를 본 뒤 다시 승인한다(`pnpm visual:approve`)
// - 창 1280 × 800 · 기기 배율 1 · 크로미엄(Playwright 버전은 package.json) · 언어 ko-KR · 시간대 Asia/Seoul
// - 크로미엄 인자: CPU 래스터 · 래스터 스레드 하나(launchOptions — 기본 GPU 래스터는 같은 입력에서도 귀퉁이 화소가 흔들렸다)
// - 너비 「휴대폰 360」: 창 1280 그대로, 데모 셸(.demo-page)의 max-width만 360(container query가 360을 본다)
// - 시계: 2026-11-27 10:00(+09:00)에 멈춤(page.clock) — 달력 · 남은 날처럼 오늘에 매인 그림이 날마다 달라지지 않게
// - 모션: 브라우저 「동작 줄이기」 + 모든 전환 · 애니메이션 끔(CSS) · 글자 커서 숨김(CSS)
// - 글꼴: 앱이 import하는 `pretendard` 패키지(가변 · 동적 서브셋) — 찍기 전에 모든 조각 글꼴을 받고 document.fonts.ready + 두 프레임(settle)
// - 소수점 위치의 요소는 찍는 동안만 정수 화소 위치로 옮긴다(shot)
// - 찍기: locator.screenshot과 같은 스크롤 · 정수 상자 · Page.captureScreenshot을 직접 밟고, 그 사이에 쉼(찍기 앞 스크롤이 무엇을 굴렸으면
//   SCROLL_REST_MS) + 다시 그리기(요소를 한 프레임 감췄다 되돌림)를 넣는다(capture — 60 pick-open이 굽기마다 갈리던 것 · 2026-11-29)
// - 마우스는 움직이지 않는다(올림 · 포커스 상태가 섞이지 않게)
// - 주소: /parts/<slug>?density=&theme=&mode=&radius= (Scope) + 브라우저 색 모드(colorScheme)를 같은 모드로 + 너비 CSS(위)
import { createHash } from "node:crypto"
import path from "node:path"

import { underTmp, userCache } from "./cache-dir.mjs"

export const REPO = path.resolve(import.meta.dirname, "../..")
export const BASE_DIR = path.join(REPO, "research/기준-이미지")
/** 커밋하는 sha256 목록 — 승인한 요소 스크린샷의 경로 · 바이트 수 · 너비 × 높이 · sha256 */
export const SHA_FILE = path.join(BASE_DIR, "기준.sha256.json")
/** 기준 PNG 캐시(레포 밖 · 사용자 캐시 폴더 — OS 임시 폴더는 3일 지난 파일을 지운다) — 파일 이름이 sha256이라 버전이 섞이지 않고 worktree끼리 함께 쓴다. VISUAL_BASE로 바꾼다 */
export const BASE_CACHE = path.resolve(
  process.env.VISUAL_BASE ?? userCache("visual-base")
)
/** 이번 회차의 그림 · 차이 그림 · 결과.json 위치(레포 밖 · 사용자 캐시 폴더 — 승인을 며칠 기다릴 수 있다 · worktree마다 다름 — 다른 worktree의 회차가 지우지 않게).
 *  check:visual은 시작할 때 이 폴더를 비운다 — 승인 전 회차를 남기려면 VISUAL_TMP로 다른 폴더를 준다 */
export const RUN_DIR = path.resolve(
  process.env.VISUAL_TMP ??
    userCache(
      `visual-run-${createHash("sha256").update(REPO).digest("hex").slice(0, 12)}`
    )
)
if (
  [BASE_CACHE, RUN_DIR].some((d) => d === REPO || d.startsWith(REPO + path.sep))
) {
  console.error(
    `그림 캐시 · 회차 폴더는 레포 밖에 둔다 — ${BASE_CACHE} · ${RUN_DIR}`
  )
  process.exit(2)
}
// 기본 자리가 OS 임시 폴더로 돌아가면 재시동 · 매일 청소에 승인 기준 이미지가 지워진다(scripts/lib/cache-dir.mjs) — 환경 변수로 일부러 준 것만 허용
if (
  (!process.env.VISUAL_BASE && underTmp(BASE_CACHE)) ||
  (!process.env.VISUAL_TMP && underTmp(RUN_DIR))
) {
  console.error(
    `그림 캐시 · 회차 폴더의 기본 자리는 OS 임시 폴더가 아니다(3일 지난 파일을 지움) — ${BASE_CACHE} · ${RUN_DIR}`
  )
  process.exit(2)
}

/** 밀도 — 촘촘 하나(액션플랜 D3). 보통 · 넉넉은 토큰 검사 · 컴포넌트 테스트 */
export const DENSITIES = [{ id: "1", name: "촘촘", ours: "compact" }]
/** 테마 ↔ Scope theme · mode */
export const THEMES = [
  { id: "web-light", label: "웹", theme: "web", mode: "light" },
  { id: "web-dark", label: "웹 다크", theme: "web", mode: "dark" },
  { id: "admin-light", label: "어드민", theme: "admin", mode: "light" },
  { id: "admin-dark", label: "어드민 다크", theme: "admin", mode: "dark" },
]
/** 너비 ↔ 데모 셸(.demo-page)의 max-width(없으면 그대로) */
export const WIDTHS = [
  { id: "1280", label: "넓게", max: null },
  { id: "360", label: "휴대폰 360", max: 360 },
]
/** radius ↔ Scope radius */
export const RADII = [
  { id: "base", label: "기본" },
  { id: "up", label: "한 단계 둥글게" },
]
/** 브라우저 띄우는 값 — 기준 · 검사가 같다. VISUAL_ARGS로 크로미엄 인자를 더한다(쉼표로 나눔) */
export const launchOptions = () => ({
  args: [
    ...LAUNCH_ARGS,
    ...(process.env.VISUAL_ARGS?.split(",").filter(Boolean) ?? []),
  ],
})
// CPU 래스터 · 래스터 스레드 하나 · 부분 래스터 끔 — 헤드리스 크로미엄의 기본(SwiftShader GPU 래스터)은 같은 입력에서도
// 둥근 테두리 귀퉁이 · 스피너의 안티에일리어싱이 ±1-3 흔들렸다(측정한 것 2026-11-28 — docs/게이트-기록.md)
const LAUNCH_ARGS = [
  "--disable-gpu",
  "--num-raster-threads=1",
  "--disable-partial-raster",
]
export const VIEWPORT = { width: 1280, height: 800 }
export const NOW = new Date("2026-11-27T10:00:00+09:00")
// [data-visual-mask] — 찍는 차례 · 서버 상태에 매인 값(103 데모 「서버가 그린 번호」 — 서버 프로세스의 세기라 조합 16을 동시에 찍는 차례에 따라
//   9 · 12처럼 바뀜 · 360너비 8장이 찍을 때마다 바이트가 달라 visual:restore가 승인 그림을 복원하지 못함 2026-12-03)은 글을 투명하게 찍는다(위치는 그대로).
//   근거: Playwright 스크린샷 mask — 바뀌는 값을 가리고 찍음(https://playwright.dev/docs/test-snapshots · locator.screenshot mask). check:visual이 데모의 모듈 세기에 이 표시가 있는지 본다
const FREEZE_CSS =
  "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}[data-visual-mask]{color:transparent!important}"

/** 조합 하나의 이름 — 파일 이름 끝(<조각>-<이름>.png)과 결과에 쓴다 */
export const comboKey = ({ d, t, w, r }) => `${d.name}-${t.id}-${w.id}-${r.id}`
/** 파일 이름 끝에서 조합 이름을 떼는 패턴 */
export const COMBO_RE = /-(촘촘-[a-z]+-[a-z]+-\d+-[a-z]+)\.png$/

/** 조합(16) — THEME=web-light · WIDTH=360 · RADIUS=base로 좁히거나 COMBOS=<처음>-<끝>(1부터)으로 순서 구간만 */
export function combos() {
  const pick = (name) => process.env[name]?.split(",").filter(Boolean)
  const ds = pick("DENSITY")
  const ts = pick("THEME")
  const ws = pick("WIDTH")
  const rs = pick("RADIUS")
  for (const [name, vals, known] of [
    ["DENSITY", ds, DENSITIES.map((x) => x.name)],
    ["THEME", ts, THEMES.map((x) => x.id)],
    ["WIDTH", ws, WIDTHS.map((x) => x.id)],
    ["RADIUS", rs, RADII.map((x) => x.id)],
  ])
    for (const v of vals ?? [])
      if (!known.includes(v))
        throw new Error(`${name}=${v}는 없는 값 — ${known.join(", ")}`)
  const out = []
  for (const w of WIDTHS)
    for (const r of RADII)
      for (const d of DENSITIES)
        for (const t of THEMES)
          if (
            (!ds || ds.includes(d.name)) &&
            (!ts || ts.includes(t.id)) &&
            (!ws || ws.includes(w.id)) &&
            (!rs || rs.includes(r.id))
          )
            out.push({ d, t, w, r })
  const span = process.env.COMBOS?.match(/^(\d+)-(\d+)$/)
  if (process.env.COMBOS && !span)
    throw new Error(`COMBOS=${process.env.COMBOS} — <처음>-<끝>(예: 1-4)`)
  return span ? out.slice(Number(span[1]) - 1, Number(span[2])) : out
}
/** 조합 전부의 수(좁히지 않았을 때) */
export const ALL_COMBOS =
  DENSITIES.length * THEMES.length * WIDTHS.length * RADII.length

/** 한 프로세스에서 동시에 여는 페이지 수(VISUAL_JOBS · 기본 4). 한 브라우저 안의 페이지들이 일감(조합 × 컴포넌트 페이지)을 나눠 맡는다.
 *  기본 4(D3 [권고]): 4페이지로 2회(10,976장 × 2)가 바이트까지 같았고 1페이지와 4페이지(78장)도 같았다 · 찍기 약 1,100초(1페이지는 약 2.4배 — 78장 26초 → 11초) */
export const JOBS = Math.max(1, Number(process.env.VISUAL_JOBS ?? 4) || 1)

/** 일감들을 n개 일꾼에게 차례로 나눠 돌린다(돌려받는 순서는 일감 순서) */
export async function runPool(list, n, work) {
  const out = new Array(list.length)
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(n, list.length) }, async (_, k) => {
      while (next < list.length) {
        const i = next++
        out[i] = await work(list[i], k)
      }
    })
  )
  return out
}

/** 브라우저 맥락 — 캔버스 보기(x-kui-view: canvas)로 요청한다(scripts/check-parts.mjs와 같은 헤더) */
export const contextOptions = (mode = "light") => ({
  viewport: VIEWPORT,
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
  colorScheme: mode,
  locale: "ko-KR",
  timezoneId: "Asia/Seoul",
  extraHTTPHeaders: { "x-kui-view": "canvas" },
})

/** 너비 CSS — 데모 셸을 좁힌다(넓게는 빈 글) */
export const widthCss = (w) =>
  w?.max ? `.demo-page{max-width:${w.max}px!important}` : ""

/** 시계를 멈추고 모션을 끈다(+ 붙일 CSS) — goto 전에 호출한다 */
export async function prepare(page, extraCss = "") {
  await page.clock.setFixedTime(NOW)
  await page.addInitScript((css) => {
    const put = () => {
      const s = document.createElement("style")
      s.dataset.visual = ""
      s.textContent = css
      document.head.append(s)
    }
    if (document.head) put()
    else document.addEventListener("DOMContentLoaded", put)
  }, FREEZE_CSS + extraCss)
}

/** 글꼴이 다 오고 두 프레임이 지나기를 기다린다.
 *  글꼴 조각(unicode-range 동적 서브셋)은 화면에 그 글자가 처음 그려질 때에야 받으므로, 모든 조각을 먼저 받게 한다 —
 *  안 그러면 찍는 요소 곁의 글자가 앞 일감이 어느 조각을 받아 두었는지에 따라 다르게 그려졌다(게이트 기록 2026-11-28) */
export async function settle(page) {
  await page.evaluate(async () => {
    await Promise.all(
      [...document.fonts].map((f) => f.load().catch(() => null))
    )
    await document.fonts.ready
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r))
    )
    await document.fonts.ready
  })
}

/** 컴포넌트 페이지 주소 */
export const oursUrl = (base, slug, { d, t, r }) =>
  `${base}/parts/${slug}?density=${d.ours}&theme=${t.theme}&mode=${t.mode}&radius=${r.id}`

/**
 * 페이지를 조각으로 나눈다(브라우저 안에서 호출) — 조각마다 data-visual-unit에 이름을 적고 이름 목록을 돌려준다.
 * main.demo-page부터 내려가며: h1 · 앱 공용 줄(part-entry) · 사용법 블록은 뺌 · 데모 섹션(section.demo-section)은 한 조각(이름 data-demo,
 * 같은 이름이 또 나오면 「~2」…) · 섹션을 품은 요소는 아이들로 내려감 · 섹션을 품지 않고 상자가 있는 요소는 한 조각(「밖<n>」 — 차례대로) ·
 * 상자가 없는 요소(display: contents 등)는 아이들로 내려감. 섹션 안 조각은 「안 보임」(상자 없음)도 조각으로 남는다(검사가 보임을 견줌)
 */
export const markUnits = () => {
  const out = []
  const seen = new Map()
  let k = 0
  const skip = (el) =>
    el.matches(
      "h1, [data-testid=part-entry], [data-usage], script, style, template"
    )
  const walk = (el) => {
    for (const c of el.children) {
      if (skip(c)) continue
      if (c.matches("section.demo-section")) {
        const id = (c.dataset.demo || "절").replace(/[\s/\\]+/g, "_")
        const n = (seen.get(id) ?? 0) + 1
        seen.set(id, n)
        const name = n > 1 ? `${id}~${n}` : id
        c.dataset.visualUnit = name
        out.push(name)
        continue
      }
      if (c.querySelector("section.demo-section")) {
        walk(c)
        continue
      }
      const b = c.getBoundingClientRect()
      if (b.width > 0 && b.height > 0) {
        const name = `밖${++k}`
        c.dataset.visualUnit = name
        out.push(name)
      } else walk(c)
    }
  }
  const main = document.querySelector("main.demo-page")
  if (main) walk(main)
  return out
}

/** 안쪽 스크롤 컨테이너를 모두 처음 위치로 — 앞서 찍은 요소를 보이게 하려고 굴린 컨테이너가 다음 그림에 남지 않게(찍을 때마다 호출).
 *  (예전 결함: 데모 41r · 60r의 안쪽 컨테이너가 앞 조합에서 굴린 위치로 남아 같은 입력인데 그림이 달랐다)
 *  되돌린 컨테이너가 있으면 scroll 이벤트가 처리되도록 settle까지 기다린다 — 데모 80r 헤더는 안쪽 컨테이너의 scroll 이벤트로
 *  data-scrolled(얇은 헤더)를 바꾸므로, 기다리지 않으면 앞 일감이 굴린 컨테이너의 상태로 찍히기도 했다(코드 예 나눔에 따라 달라짐 — 게이트 기록).
 *  되돌린 컨테이너 수를 돌려준다 */
export async function resetScroll(page) {
  const n = await page.evaluate(() => {
    let k = 0
    for (const el of document.querySelectorAll("*")) {
      if (el.scrollTop) {
        el.scrollTop = 0
        k++
      }
      if (el.scrollLeft) {
        el.scrollLeft = 0
        k++
      }
    }
    return k
  })
  if (n) await settle(page)
  return n
}

/** 찍기 · 스크롤 대기 제한(ms) — 다른 일로 기계가 바쁠 때 Playwright 기본 30초에 걸려 굽기가 끊겼다. 그림에는 영향 없음 */
export const SHOT_TIMEOUT = 120_000

/** 찍기 직전에 요소를 한 번 다시 그리게 한다 — 한 프레임 감췄다(visibility) 되돌리고 settle.
 *  sticky + backdrop-filter 바(60 pick-open)는 스크롤 · 위치 옮김 뒤 옛 래스터를 옮겨 그린 그림과 새로 그린 그림이 굽기마다 갈렸고,
 *  한 굽기 안에서는 4초 · 8장 내내 같은 값으로 굳었다(「연달아 두 장 같음」 대기로는 풀리지 않음 — 게이트 기록 2026-11-29).
 *  스크롤이 가라앉은 뒤(capture의 쉼) 다시 그리게 하면 새로 그린 쪽 한 값으로 모인다. 두 쪽(기준 굽기 · 우리 그림)이 같은 법.
 *  숨긴 동안 그 안의 포커스는 크롬이 저절로 푼다 — 그런데 푸는 일은 숨긴 다음 프레임 뒤에 하므로 두 프레임 안에 못 끝나면 포커스가 남아
 *  포커스 링이 든 그림이 찍혔다(53 editable-section server-error — 16조합 중 1 · 2026-12-11. 측정: 한 프레임만 숨기면 10/10 남음 · 두 프레임이면 10/10 풀림).
 *  그래서 직접 푼다 — 다시 그린 뒤에는 언제나 포커스가 없다(결정 192) */
async function repaint(locator) {
  await locator.evaluate(
    (el) =>
      new Promise((done) => {
        const was = [
          el.style.getPropertyValue("visibility"),
          el.style.getPropertyPriority("visibility"),
        ]
        const hadStyle = el.hasAttribute("style")
        el.style.setProperty("visibility", "hidden", "important")
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            // 열린 그림자 나무 · 프레임 속까지는 보지 않는다 — 숨긴 안의 포커스(겉 요소)만
            const on = document.activeElement
            if (
              on &&
              el.contains(on) &&
              getComputedStyle(on).visibility === "hidden"
            )
              on.blur()
            if (was[0]) el.style.setProperty("visibility", was[0], was[1])
            else el.style.removeProperty("visibility")
            if (!hadStyle && !el.getAttribute("style"))
              el.removeAttribute("style")
            done()
          })
        )
      })
  )
  await settle(locator.page())
}

const cdpOf = new WeakMap()

/** 찍기 앞 스크롤이 무엇을 굴렸으면 이만큼(ms) 쉰 뒤 다시 그린다 — 측정한 값(2026-11-29): 60 pick-open의 안쪽 컨테이너가 굴러간 직후
 *  100-200ms 동안은 다시 그려도 옛 그림이 나왔고(쉬지 않으면 첫 렌더 96장 중 6장), 300ms 쉬면 96장 모두 새 그림 */
export const SCROLL_REST_MS = 300

/** 요소와 그 조상들 · 창의 스크롤 위치(글) — 찍기 앞 스크롤이 무엇을 굴렸는지 보려고 */
const scrollState = (locator) =>
  locator.evaluate((el) => {
    const o = [`${scrollX},${scrollY}`]
    for (let a = el; a; a = a.parentElement)
      if (a.scrollTop || a.scrollLeft) o.push(`${a.scrollLeft},${a.scrollTop}`)
    return o.join(" ")
  })

/** 요소 그림 — Playwright locator.screenshot(크로미엄)과 같은 값으로 찍되, 그 안의 스크롤과 찍기 사이에 쉼과 다시 그리기를 넣는다.
 *  locator.screenshot은 찍기 바로 앞에 요소를 다시 스크롤해 보이게 하는데(60 pick-open은 그때마다 안쪽 컨테이너가 굴러감), 그 직후에 찍으면
 *  옛 래스터가 남은 그림과 새로 그린 그림이 굽기마다 갈렸다. 다시 그리기를 locator.screenshot 앞에 넣으면 pick-open 424장 중 1장,
 *  스크롤 직후에 넣으면 72장 중 11장, 두 프레임(settle) 뒤에 넣으면 616장 중 1장이 옛 그림이었다(게이트 기록 2026-11-29). 그래서 같은 차례를 직접 밟는다:
 *  ① 스크롤해 보이게(locator.screenshot 안의 것과 같은 Playwright 스크롤) ② 무엇이 굴렀으면 SCROLL_REST_MS 쉼 + settle
 *  ③ 다시 그리기(repaint) ④ 상자 + 창 스크롤로 문서 위치(Playwright와 같은 정수 상자 — enclosingIntRect)
 *  ⑤ Page.captureScreenshot(요소가 창 안에 다 있으면 창 밖 찍기 없음 · 배율 1 — scale "css" · 기기 배율 1). 모션 끄기 · 글자 커서 숨기기는 FREEZE_CSS가 이미 함 */
async function capture(locator) {
  const page = locator.page()
  if (page.context().browser()?.browserType().name() !== "chromium")
    throw new Error(
      "스크린샷 비교는 크로미엄에서만 찍는다(Page.captureScreenshot)"
    )
  const before = await scrollState(locator)
  await locator.scrollIntoViewIfNeeded({ timeout: SHOT_TIMEOUT })
  if ((await scrollState(locator)) !== before)
    await new Promise((r) => setTimeout(r, SCROLL_REST_MS))
  await settle(page)
  await repaint(locator)
  const box = await locator.boundingBox({ timeout: SHOT_TIMEOUT })
  if (!box || !box.width || !box.height)
    throw new Error("찍을 요소가 보이지 않거나 크기가 0이다")
  const view = page.viewportSize() ?? VIEWPORT
  // 크기만이 아니라 위치도 — 끝이 창 밖이면 창 밖 찍기. 문서 위 여백(scroll-padding-top — 데모 셸의 붙은 머리줄)이 있으면 브라우저는
  //   위 끝을 그 여백에 맞춰 굴려, 창보다 작은 요소도 아래가 창 밖에 남는다. 창 밖 찍기 없이 찍으면 그 부분(특히 iframe)이 흰 채 찍혔다
  //   (123 bottom-nav 360 — y 76 + 높이 773 > 창 800 → 아래 49px의 막대가 잘림 · 결정 239 · scripts/visual-shot.test.mjs)
  const fits =
    box.x >= 0 &&
    box.y >= 0 &&
    Math.ceil(box.x + box.width) <= view.width &&
    Math.ceil(box.y + box.height) <= view.height
  const [sx, sy] = await page.evaluate(() => [scrollX, scrollY])
  const x = Math.floor(box.x + sx + 1e-3)
  const y = Math.floor(box.y + sy + 1e-3)
  const clip = {
    x,
    y,
    width: Math.ceil(box.x + sx + box.width - 1e-3) - x,
    height: Math.ceil(box.y + sy + box.height - 1e-3) - y,
    scale: 1,
  }
  if (!cdpOf.has(page))
    cdpOf.set(page, await page.context().newCDPSession(page))
  const { data } = await cdpOf.get(page).send("Page.captureScreenshot", {
    format: "png",
    clip,
    captureBeyondViewport: !fits,
  })
  return Buffer.from(data, "base64")
}

/** 요소 하나를 찍는다 — 소수점 위치에 놓인 요소는 찍는 동안만 정수 화소 위치로 옮긴다(translate로 소수 부분만).
 *  (예전 결함: 데모 50의 카드 높이 348.8이 아래 섹션을 모두 0.8px 밀어, 자르는 상자가 바깥으로 반올림돼 높이 +1px ·
 *  가장자리 번짐이 모양 차이처럼 잡혔다 — 326짝 가운데 241). 이미 translate가 있는 요소는 옮기지 않는다.
 *  창을 굴리거나 요소를 옮겼으면 찍기 전에 settle로 프레임을 기다린다 — 기다리지 않으면 여러 페이지가 같이 돌 때(CPU 부하)
 *  덜 그려진 프레임이 찍혀 데모 80r 헤더의 투명 아래 테두리 줄이 회차마다 달랐다(8페이지 동시에 7가지 — 게이트 기록)
 */
export async function shot(locator) {
  const page = locator.page()
  const pos = () => page.evaluate(() => `${scrollX},${scrollY}`)
  const before = await pos()
  await locator.scrollIntoViewIfNeeded({ timeout: SHOT_TIMEOUT })
  if ((await pos()) !== before) await settle(page)
  // sticky 요소는 합성 레이어라 소수 translate를 합성기가 옛 래스터를 옮겨 그리기도 해(번짐) 부하 아래에서 그림이 흔들렸다
  // (옛 데모 80r 헤더 — 8페이지 동시에 1-3/8 다름). 그래서 sticky는 가장 가까운 sticky 아닌 조상을 margin으로 옮긴다
  // (위 -f · 아래 +f — 주변 배치는 그대로, 배치로 옮기므로 다시 래스터된다 → 3번 × 8페이지 모두 같음)
  const moved = await locator.evaluate((el) => {
    if (getComputedStyle(el).translate !== "none") return null
    const frac = () => {
      const r = el.getBoundingClientRect()
      return [r.x - Math.round(r.x), r.y - Math.round(r.y)]
    }
    const [fx, fy] = frac()
    if (Math.abs(fx) < 0.01 && Math.abs(fy) < 0.01) return null
    if (getComputedStyle(el).position === "sticky") {
      let a = el.parentElement
      while (
        a &&
        (getComputedStyle(a).position === "sticky" ||
          getComputedStyle(a).display.startsWith("inline"))
      )
        a = a.parentElement
      if (a) {
        const s = getComputedStyle(a)
        a.dataset.visualSnap = a.getAttribute("style") ?? ""
        a.style.marginTop = `calc(${s.marginTop} - ${fy}px)`
        a.style.marginBottom = `calc(${s.marginBottom} + ${fy}px)`
        a.style.marginLeft = `calc(${s.marginLeft} - ${fx}px)`
        a.style.marginRight = `calc(${s.marginRight} + ${fx}px)`
        const [gx, gy] = frac()
        if (Math.abs(gx) < 0.01 && Math.abs(gy) < 0.01) return "margin"
        const was = a.dataset.visualSnap
        if (was) a.setAttribute("style", was)
        else a.removeAttribute("style")
        delete a.dataset.visualSnap
      }
    }
    el.style.translate = `${-fx}px ${-fy}px`
    return "translate"
  })
  if (moved) await settle(page)
  try {
    return await capture(locator)
  } finally {
    if (moved === "translate")
      await locator.evaluate((el) => (el.style.translate = ""))
    if (moved === "margin")
      await page.evaluate(() => {
        const a = document.querySelector("[data-visual-snap]")
        if (!a) return
        const was = a.dataset.visualSnap
        if (was) a.setAttribute("style", was)
        else a.removeAttribute("style")
        delete a.dataset.visualSnap
      })
  }
}

export const folderOf = (no, slug) => `${no}-${slug}`.replace(/\s+/g, "")
export const fileOf = (unit, c) =>
  `${unit}-${comboKey(c)}.png`.replace(/\s+/g, "")
export const sha = (buf) => createHash("sha256").update(buf).digest("hex")

/**
 * 두 PNG(base64)를 브라우저 캔버스로 견준다 — 새 의존성 없이(pixelmatch를 들이지 않음)
 * - 왼쪽 위를 맞춰 두 그림을 겹친다. 넓이는 둘을 덮는 상자, 한쪽에만 있는 위치는 다른 화소
 * - 화소 차이: pixelmatch와 같은 YIQ 거리(흰 바탕에 섞은 뒤) — 임계값 t(0-1)를 넘으면 다름
 * - 차이 그림: 다른 화소 빨강 · 같은 화소는 기준(a)을 흐리게
 */
export async function comparePng(page, a, b, t) {
  return page.evaluate(
    async ({ a, b, t }) => {
      const load = (s) =>
        new Promise((res, rej) => {
          const i = new Image()
          i.onload = () => res(i)
          i.onerror = () => rej(new Error("PNG를 읽지 못함"))
          i.src = "data:image/png;base64," + s
        })
      const [ia, ib] = await Promise.all([load(a), load(b)])
      const w = Math.max(ia.width, ib.width)
      const h = Math.max(ia.height, ib.height)
      const px = (img) => {
        const c = new OffscreenCanvas(w, h)
        const x = c.getContext("2d", { colorSpace: "srgb" })
        x.drawImage(img, 0, 0)
        return x.getImageData(0, 0, w, h).data
      }
      const A = px(ia)
      const B = px(ib)
      const out = new ImageData(w, h)
      const O = out.data
      const max = 35215 * t * t
      const blend = (c, al) => 255 + ((c - 255) * al) / 255
      let n = 0
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4
          const inA = x < ia.width && y < ia.height
          const inB = x < ib.width && y < ib.height
          let diff
          if (!inA && !inB) diff = false
          else if (inA !== inB) diff = true
          else {
            const r1 = blend(A[i], A[i + 3])
            const g1 = blend(A[i + 1], A[i + 3])
            const b1 = blend(A[i + 2], A[i + 3])
            const r2 = blend(B[i], B[i + 3])
            const g2 = blend(B[i + 1], B[i + 3])
            const b2 = blend(B[i + 2], B[i + 3])
            const yy =
              (r1 - r2) * 0.29889531 +
              (g1 - g2) * 0.58662247 +
              (b1 - b2) * 0.11448223
            const ii =
              (r1 - r2) * 0.59597799 -
              (g1 - g2) * 0.2741761 -
              (b1 - b2) * 0.32180189
            const qq =
              (r1 - r2) * 0.21147017 -
              (g1 - g2) * 0.52261711 +
              (b1 - b2) * 0.31114694
            diff = 0.5053 * yy * yy + 0.299 * ii * ii + 0.1957 * qq * qq > max
          }
          if (diff) {
            n++
            O[i] = 230
            O[i + 1] = 0
            O[i + 2] = 0
            O[i + 3] = 255
          } else {
            const lum = inA
              ? blend(
                  A[i] * 0.299 + A[i + 1] * 0.587 + A[i + 2] * 0.114,
                  A[i + 3]
                )
              : 255
            const g = 255 - (255 - lum) * 0.15
            O[i] = O[i + 1] = O[i + 2] = g
            O[i + 3] = 255
          }
        }
      const c = new OffscreenCanvas(w, h)
      c.getContext("2d").putImageData(out, 0, 0)
      const blob = await c.convertToBlob({ type: "image/png" })
      const bytes = new Uint8Array(await blob.arrayBuffer())
      let s = ""
      for (let k = 0; k < bytes.length; k += 0x8000)
        s += String.fromCharCode(...bytes.subarray(k, k + 0x8000))
      return {
        a: [ia.width, ia.height],
        b: [ib.width, ib.height],
        diff: n,
        ratio: n / (w * h),
        png: btoa(s),
      }
    },
    { a, b, t }
  )
}
