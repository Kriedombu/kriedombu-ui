// 그림 비교(첫 일 3절 표 12 · 원문 W1 :102 「상태 캡처」)의 공용 — 기준 그림(visual-baseline.mjs)과 비교 검사(check-visual.mjs)가 같은 값으로 찍는다
//
// 기준 그림은 커밋하지 않는다(05 「그림 비교 기준 그림」 2026-11-28) — 검사 때마다 레포의 부품-견본.html에서 다시 찍고,
// 커밋한 sha256 목록(research/기준-그림/기준.sha256.json)과 바이트까지 같은지 먼저 대조한다(scripts/lib/visual-bake.mjs)
//
// 찍는 법 — 두 쪽이 같다. 이 값을 바꾸면 sha256 목록을 다시 승인한다(`VISUAL_APPROVE=1 pnpm visual:baseline`)
// - 창 1280 × 800 · 기기 배율 1(scale "css") · 크로미엄(Playwright 판은 package.json) · 언어 ko-KR · 시간대 Asia/Seoul
// - 크로미엄 인자: CPU 래스터 · 래스터 스레드 하나(launchOptions — 기본 GPU 래스터는 같은 입력에서도 귀퉁이 화소가 흔들렸다)
// - 조합: 밀도 3(촘촘 · 보통 · 넉넉) × 테마 4(웹 · 웹 다크 · 어드민 · 어드민 다크) × 폭 2(넓게 · 휴대폰 360) × 모서리 2(기본 · 한 단계 둥글게)
//   = 48(05 「그림 비교 범위」 2026-11-28). 견본의 모서리 「테마 기본」은 뿌리 data-r을 테마 기본값(웹 up · 어드민 base)으로 적을 뿐이라
//   「기본」 · 「한 단계 둥글게」 둘이 덮는다(잰 것: 같은 조합의 그림 1,040장이 바이트까지 같음 — docs/게이트-기록.md)
// - 폭 「휴대폰 360」: 견본은 창을 그대로 두고 본문 상자(.main.m360)만 max-width 360으로 좁힌다(container query가 360을 본다).
//   우리 쪽도 같게 — 창 1280 그대로, 견본 셸(.demo-page — 견본 .main과 같은 max-width · padding · container)만 360으로 좁히는 CSS를 붙인다
// - 시계: 2026-11-27 10:00(+09:00)에 멈춤(page.clock) — 달력 · 남은 날처럼 오늘에 매인 그림이 날마다 달라지지 않게
// - 움직임: 브라우저 「움직임 줄이기」 + 모든 전환 · 애니메이션 끔(CSS) · 글자 커서 감춤(CSS)
// - 글꼴: 두 쪽 모두 레포의 `pretendard` 패키지(가변 · 동적 서브셋)에서 — 견본 HTML은 글꼴을 품지 않고 「Pretendard Variable」을
//   기기에서 찾으므로, 찍을 때 같은 CSS를 붙여 기기마다 달라지지 않게 한다. 찍기 전에 document.fonts.ready + 두 프레임
// - 소수점 자리의 요소는 찍는 동안만 정수 화소 자리로 옮긴다(shot)
// - 찍기: locator.screenshot과 같은 스크롤 · 정수 상자 · Page.captureScreenshot을 손으로 밟고, 그 사이에 쉼(찍기 앞 스크롤이 무엇을 굴렸으면
//   SCROLL_REST_MS) + 다시 그리기(요소를 한 프레임 감췄다 되돌림)를 넣는다(capture — 60 pick-open 기준이 굽기마다 갈리던 것 · 2026-11-29)
// - 마우스는 움직이지 않는다(올림 · 초점 상태가 섞이지 않게). 견본의 위 막대(.bar · 고정)는 감춘다 — 찍는 요소를 덮지 않게
// - 견본의 밀도 · 테마 · 폭 · 모서리는 위 막대의 단추를 눌러 바꾼다(견본 앱이 뿌리에 data-d · data-tm · data-r을, 본문 상자에 m360을 적는다)
// - 우리 쪽은 /parts/<slug>?density=&theme=&mode=&radius= (Scope) + 브라우저 색 모드(colorScheme)를 같은 모드로 + 폭 CSS(위)
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

export const REPO = path.resolve(import.meta.dirname, "../..")
export const BASE_DIR = path.join(REPO, "research/기준-그림")
export const PAIRS_FILE = path.join(BASE_DIR, "짝.json")
/** 커밋하는 sha256 목록 — 승인한 기준 그림의 경로 · 바이트 수 · 폭 × 높이 · sha256 */
export const SHA_FILE = path.join(BASE_DIR, "기준.sha256.json")
/** 다시 찍은 기준 그림의 기본 자리(.gitignore) — `pnpm visual:baseline`이 쓴다. check:visual은 VISUAL_TMP/기준에 찍는다 */
export const BAKE_DIR = path.join(BASE_DIR, "찍음")
export const MANIFEST = "목록.json"
/** 승인한 견본 — VISUAL_SAMPLE=<파일>이면 그 사본(위반 주입: 사본을 한 글자 바꿔 「기준이 흔들림」을 재는 데만 쓴다) */
export const SAMPLE_HTML = process.env.VISUAL_SAMPLE
  ? path.resolve(process.env.VISUAL_SAMPLE)
  : path.join(REPO, "부품-견본.html")
const FONT_CSS = path.join(
  REPO,
  "node_modules/pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
)

/** 견본의 밀도 단추(값 · 글) ↔ 우리 Scope density */
export const DENSITIES = [
  { id: "1", name: "촘촘", ours: "compact" },
  { id: "2", name: "보통", ours: "regular" },
  { id: "3", name: "넉넉", ours: "roomy" },
]
/** 견본의 테마 단추 ↔ 우리 Scope theme · mode(모서리는 RADII로 따로 — 「테마 기본」은 웹 up · 어드민 base) */
export const THEMES = [
  { id: "web-light", label: "웹", theme: "web", mode: "light" },
  { id: "web-dark", label: "웹 다크", theme: "web", mode: "dark" },
  { id: "admin-light", label: "어드민", theme: "admin", mode: "light" },
  { id: "admin-dark", label: "어드민 다크", theme: "admin", mode: "dark" },
]
/** 견본의 폭 단추 ↔ 우리 견본 셸(.demo-page)의 max-width(없으면 그대로 1200) */
export const WIDTHS = [
  { id: "1280", label: "넓게", max: null },
  { id: "360", label: "휴대폰 360", max: 360 },
]
/** 견본의 모서리 단추 ↔ 우리 Scope radius */
export const RADII = [
  { id: "base", label: "기본" },
  { id: "up", label: "한 단계 둥글게" },
]
/** 브라우저 띄우는 값 — 두 쪽이 같다. VISUAL_ARGS로 크로미엄 인자를 더한다(쉼표로 나눔) */
export const launchOptions = () => ({
  args: [
    ...LAUNCH_ARGS,
    ...(process.env.VISUAL_ARGS?.split(",").filter(Boolean) ?? []),
  ],
})
// CPU 래스터 · 래스터 스레드 하나 · 부분 래스터 끔 — 헤드리스 크로미엄의 기본(SwiftShader GPU 래스터)은 같은 입력에서도
// 둥근 테두리 귀퉁이 · 도는 표시의 안티에일리어싱이 ±1-3 흔들렸다(잰 것 2026-11-28: 4조합 2,080장을 세 번 찍어 16 · 18장 다름 →
// 이 인자로 세 번 모두 같음 — docs/게이트-기록.md)
const LAUNCH_ARGS = [
  "--disable-gpu",
  "--num-raster-threads=1",
  "--disable-partial-raster",
]
export const VIEWPORT = { width: 1280, height: 800 }
export const NOW = new Date("2026-11-27T10:00:00+09:00")
const FREEZE_CSS =
  "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}"

/** 조합 하나의 이름 — 파일 이름 끝(<상태>-<이름>.png)과 결과에 쓴다 */
export const comboKey = ({ d, t, w, r }) => `${d.name}-${t.id}-${w.id}-${r.id}`
/** 파일 이름 끝에서 조합 이름을 떼는 꼴 */
export const COMBO_RE = /-((촘촘|보통|넉넉)-[a-z]+-[a-z]+-\d+-[a-z]+)\.png$/

/** 환경 변수 DENSITY=촘촘,보통 · THEME=web-light · WIDTH=360 · RADIUS=base 로 좁힌 조합(길면 묶음으로 나눠 돌린다).
 *  COMBOS=<처음>-<끝>(1부터, 48까지)으로 순서대로 놓은 조합의 구간만 고를 수도 있다 */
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
    throw new Error(`COMBOS=${process.env.COMBOS} — <처음>-<끝>(예: 1-8)`)
  return span ? out.slice(Number(span[1]) - 1, Number(span[2])) : out
}

/** 한 프로세스에서 동시에 여는 페이지 수(VISUAL_JOBS · 기본 1). 조합을 페이지마다 나눠 맡긴다 — 한 조합은 한 페이지가 처음부터 끝까지 */
export const JOBS = Math.max(1, Number(process.env.VISUAL_JOBS ?? 1) || 1)

/** 기준 굽기에서 한 조합의 일감을 나누는 토막 수(VISUAL_SPLIT · 기본 1) — 토막마다 새 페이지 */
export const SPLIT = Math.max(1, Number(process.env.VISUAL_SPLIT ?? 1) || 1)

/** 조합들을 n개 일꾼에게 차례로 나눠 돌린다(돌려받는 순서는 조합 순서) */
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

export const contextOptions = (mode = "light") => ({
  viewport: VIEWPORT,
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
  colorScheme: mode,
  locale: "ko-KR",
  timezoneId: "Asia/Seoul",
})

/** 우리 쪽 폭 CSS — 견본 셸을 견본 .m360처럼 좁힌다(넓게는 빈 글) */
export const widthCss = (w) =>
  w?.max ? `.demo-page{max-width:${w.max}px!important}` : ""

/** 시계를 멈추고 움직임을 끈다(+ 붙일 CSS) — goto 전에 부른다 */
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
 *  안 그러면 찍는 요소 곁(투명 테두리로 비치는 바로 아래 줄 등)의 글자가 앞 일감이 어느 조각을 받아 두었는지에 따라
 *  다르게 그려졌다(견본 80r 머리글 · 넉넉 — 게이트 기록) */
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

/** 견본 HTML을 연다 — 글꼴 CSS를 붙이고 위 막대를 감춘다 */
export async function openSample(page) {
  if (!existsSync(SAMPLE_HTML))
    throw new Error(`견본이 없다: ${SAMPLE_HTML} — 맨 위의 부품-견본.html`)
  await prepare(page)
  await page.goto(pathToFileURL(SAMPLE_HTML).href)
  await page.waitForSelector("section.sp[data-n]")
  await page.addStyleTag({ url: pathToFileURL(FONT_CSS).href })
  await page.addStyleTag({ content: ".bar{visibility:hidden!important}" })
}

/** 견본의 위 막대 단추로 밀도 · 테마 · 모서리 · 폭을 바꾼다(감춘 막대라 DOM click).
 *  단추 하나씩 누르고 눌림(aria-pressed)을 기다린다 — 한꺼번에 누르면 견본 앱이 낡은 상태로 덮어쓴다.
 *  모서리는 테마 뒤에 누른다(테마를 바꾸면 견본이 「테마 기본」 모서리로 돌아갈 수 있다) */
export async function setSampleCombo(page, { d, t, w, r }) {
  const steps = [
    ["밀도", d.name],
    ["테마", t.label],
    ["모서리", r.label],
    ["폭", w.label],
    ["보기", "전체"],
  ]
  for (const [legend, text] of steps) {
    const find = ({ legend, text }) => {
      const fs = [...document.querySelectorAll(".bar fieldset")].find(
        (f) => f.querySelector("legend")?.textContent === legend
      )
      return [...(fs?.querySelectorAll("button") ?? [])].find(
        (x) => x.textContent === text
      )
    }
    const ok = await page.evaluate(
      `((b) => (b ? (b.click(), "눌렀다") : "없음"))((${find})(${JSON.stringify({ legend, text })}))`
    )
    if (ok === "없음")
      throw new Error(`견본 막대에 ${legend} 「${text}」가 없다`)
    await page.waitForFunction(
      `(${find})(${JSON.stringify({ legend, text })})?.getAttribute("aria-pressed") === "true"`
    )
  }
  await page.waitForFunction(
    ({ d, t, r, narrow }) =>
      document.documentElement.dataset.d === d &&
      document.documentElement.dataset.tm === t &&
      document.documentElement.dataset.r === r &&
      !!document.querySelector(".main.m360") === narrow,
    { d: d.id, t: t.id, r: r.id, narrow: !!w.max }
  )
  await settle(page)
}

/** 우리 쪽 부품 쪽 주소 */
export const oursUrl = (base, slug, { d, t, r }) =>
  `${base}/parts/${slug}?density=${d.ours}&theme=${t.theme}&mode=${t.mode}&radius=${r.id}`

/** 안쪽 스크롤 칸을 모두 처음 자리로 — 앞서 찍은 요소를 보이게 하려고 굴린 칸이 다음 그림에 남지 않게(찍을 때마다 부름).
 *  (예전 결함: 견본 41r · 60r의 안쪽 칸이 앞 조합에서 굴린 자리로 남아 같은 입력인데 그림이 달랐다)
 *  되돌린 칸이 있으면 scroll 이벤트가 처리되도록 settle까지 기다린다 — 견본 80r 머리글은 안쪽 칸의 scroll 이벤트로
 *  data-scrolled(얇은 머리글)를 바꾸므로, 기다리지 않으면 앞 일감이 굴린 칸의 상태로 찍히기도 했다(토막 나눔에 따라 달라짐 — 게이트 기록).
 *  되돌린 칸 수를 돌려준다 */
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

/** 요소가 놓인 소수 자리 — x · y에서 가장 가까운 정수를 뺀 값(견본 쪽을 찍기 전에 잰다 · 스크롤은 정수라 굴려도 같다) */
export const fracOf = (locator) =>
  locator.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return [r.x - Math.round(r.x), r.y - Math.round(r.y)]
  })

/** 우리 요소를 견본 요소와 같은 소수 자리에 놓는다(`frac` — fracOf로 잰 견본 값) — 놓았으면 true.
 *  찍을 때 정수 자리로 옮겨도(아래 translate) 글자 · 밑줄 · 아이콘 선은 처음 소수 자리에서 래스터된 대로 남아,
 *  견본만 소수 자리(예: y .5)이면 같은 모양도 다르게 찍혔다(잰 것 2026-11-28: 69 꼬리표 360 — 13.33% → 같은 자리에 두면 0 · 게이트 기록).
 *  블록(static · relative)은 바깥 여백(위 +f · 아래 −f — 주변 배치 그대로), static 줄 안 요소는 relative 자리 옮김(바깥 여백이 위아래로 먹지 않음).
 *  그 밖(absolute · fixed · sticky — sticky는 아래에서 조상으로 옮김 · translate가 있는 요소)은 건드리지 않는다 */
async function placeAt(locator, frac) {
  if (!frac || (Math.abs(frac[0]) < 0.01 && Math.abs(frac[1]) < 0.01))
    return false
  return locator.evaluate((el, [fx, fy]) => {
    const s = getComputedStyle(el)
    const inline = s.display.startsWith("inline")
    // 바깥 여백은 static · relative 블록에, relative 자리 옮김은 static 줄 안 요소에만(그 밖은 자리를 이미 옮긴 요소)
    const ok = inline
      ? s.position === "static"
      : s.position === "static" || s.position === "relative"
    if (!ok || s.translate !== "none") return false
    const r = el.getBoundingClientRect()
    const dx = fx - (r.x - Math.round(r.x))
    const dy = fy - (r.y - Math.round(r.y))
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return false
    el.dataset.visualPlace = el.getAttribute("style") ?? ""
    if (inline) {
      el.style.position = "relative"
      el.style.left = `${dx}px`
      el.style.top = `${dy}px`
    } else {
      el.style.marginTop = `calc(${s.marginTop} + ${dy}px)`
      el.style.marginBottom = `calc(${s.marginBottom} - ${dy}px)`
      el.style.marginLeft = `calc(${s.marginLeft} + ${dx}px)`
      el.style.marginRight = `calc(${s.marginRight} - ${dx}px)`
    }
    return true
  }, frac)
}

/** 찍기 직전에 요소를 한 번 다시 그리게 한다 — 한 프레임 감췄다(visibility) 되돌리고 settle.
 *  sticky + backdrop-filter 막대(60 pick-open)는 스크롤 · 자리 옮김 뒤 옛 래스터를 옮겨 그린 그림과 새로 그린 그림이 굽기마다 갈렸고,
 *  한 굽기 안에서는 4초 · 8장 내내 같은 값으로 굳었다(「연달아 두 장 같음」 대기로는 풀리지 않음 — 게이트 기록 2026-11-29).
 *  스크롤이 가라앉은 뒤(capture의 쉼) 다시 그리게 하면 새로 그린 쪽 한 값으로 모인다. 두 쪽(기준 굽기 · 우리 그림)이 같은 법 */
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

/** 찍기 앞 스크롤이 무엇을 굴렸으면 이만큼(ms) 쉰 뒤 다시 그린다 — 잰 값(2026-11-29): 60 pick-open의 안쪽 칸이 굴러간 직후
 *  100-200ms 동안은 다시 그려도 옛 그림이 나왔고(쉬지 않으면 첫 그림 96장 중 6장), 300ms 쉬면 96장 모두 새 그림 */
export const SCROLL_REST_MS = 300

/** 요소와 그 조상들 · 창의 스크롤 자리(글) — 찍기 앞 스크롤이 무엇을 굴렸는지 보려고 */
const scrollState = (locator) =>
  locator.evaluate((el) => {
    const o = [`${scrollX},${scrollY}`]
    for (let a = el; a; a = a.parentElement)
      if (a.scrollTop || a.scrollLeft) o.push(`${a.scrollLeft},${a.scrollTop}`)
    return o.join(" ")
  })

/** 요소 그림 — Playwright locator.screenshot(크로미엄)과 같은 값으로 찍되, 그 안의 스크롤과 찍기 사이에 쉼과 다시 그리기를 넣는다.
 *  locator.screenshot은 찍기 바로 앞에 요소를 다시 스크롤해 보이게 하는데(60 pick-open은 그때마다 안쪽 칸이 굴러감), 그 직후에 찍으면
 *  옛 래스터가 남은 그림과 새로 그린 그림이 굽기마다 갈렸다. 다시 그리기를 locator.screenshot 앞에 넣으면 pick-open 424장 중 1장,
 *  스크롤 직후에 넣으면 72장 중 11장, 두 프레임(settle) 뒤에 넣으면 616장 중 1장이 옛 그림이었다(게이트 기록 2026-11-29). 그래서 같은 차례를 손으로 밟는다:
 *  ① 스크롤해 보이게(locator.screenshot 안의 것과 같은 Playwright 스크롤) ② 무엇이 굴렀으면 SCROLL_REST_MS 쉼 + settle
 *  ③ 다시 그리기(repaint) ④ 상자 + 창 스크롤로 문서 자리(Playwright와 같은 정수 상자 — enclosingIntRect)
 *  ⑤ Page.captureScreenshot(창에 들어가면 창 밖 찍기 없음 · 배율 1 — scale "css" · 기기 배율 1). 움직임 끄기 · 글자 커서 감추기는 FREEZE_CSS가 이미 함 */
async function capture(locator) {
  const page = locator.page()
  if (page.context().browser()?.browserType().name() !== "chromium")
    throw new Error("그림 비교는 크로미엄에서만 찍는다(Page.captureScreenshot)")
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
  const fits = box.width <= view.width && box.height <= view.height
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

/** 요소 하나를 찍는다 — 소수점 자리에 놓인 요소는 찍는 동안만 정수 화소 자리로 옮긴다(translate로 소수 부분만).
 *  (예전 결함: 견본 50의 카드 높이 348.8이 아래 절을 모두 0.8px 밀어, 자르는 상자가 바깥으로 반올림돼 높이 +1px ·
 *  가장자리 번짐이 모양 차이처럼 잡혔다 — 326짝 가운데 241). 이미 translate가 있는 요소는 옮기지 않는다.
 *  창을 굴리거나 요소를 옮겼으면 찍기 전에 settle로 프레임을 기다린다 — 기다리지 않으면 여러 페이지가 같이 돌 때(CPU 부하)
 *  덜 그려진 프레임이 찍혀 견본 80r 머리글의 투명 아래 테두리 줄이 회차마다 달랐다(8페이지 동시에 7가지 — 게이트 기록)
 *  `frac`(우리 쪽)을 주면 먼저 견본과 같은 소수 자리에 놓고 찍는다(placeAt) */
export async function shot(locator, { frac } = {}) {
  const page = locator.page()
  const pos = () => page.evaluate(() => `${scrollX},${scrollY}`)
  const before = await pos()
  await locator.scrollIntoViewIfNeeded({ timeout: SHOT_TIMEOUT })
  if ((await pos()) !== before) await settle(page)
  const placed = await placeAt(locator, frac)
  if (placed) await settle(page)
  // sticky 요소는 합성 레이어라 소수 translate를 합성기가 옛 래스터를 옮겨 그리기도 해(번짐) 부하 아래에서 그림이 흔들렸다
  // (견본 80r 머리글 — 8페이지 동시에 1-3/8 다름). 그래서 sticky는 가장 가까운 sticky 아닌 조상을 margin으로 옮긴다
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
    if (placed)
      await locator.evaluate((el) => {
        const was = el.dataset.visualPlace
        if (was) el.setAttribute("style", was)
        else el.removeAttribute("style")
        delete el.dataset.visualPlace
      })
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

export const folderOf = (no, slug) =>
  `${no}-${slug ?? "견본만"}`.replace(/\s+/g, "")
export const fileOf = (state, c) =>
  `${state}-${comboKey(c)}.png`.replace(/\s+/g, "")
export const sha = (buf) => createHash("sha256").update(buf).digest("hex")

export function readPairs() {
  if (!existsSync(PAIRS_FILE)) throw new Error(`짝 표가 없다: ${PAIRS_FILE}`)
  return JSON.parse(readFileSync(PAIRS_FILE, "utf8"))
}

/** 요소 안 글(빈 글이 아닌 글 마디) · 입력 값 · 자리 글 — 우리 쪽 글을 견본 것으로 맞출 때 쓴다 */
export const readTexts = (el) => {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const t = []
  for (let n = w.nextNode(); n; n = w.nextNode())
    if (n.textContent.trim()) t.push(n.textContent)
  const f = [...el.querySelectorAll("input,textarea")]
  if (el.matches("input,textarea")) f.unshift(el)
  return {
    t,
    v: f.map((x) => x.value),
    p: f.map((x) => x.getAttribute("placeholder") ?? ""),
  }
}

/** 우리 요소의 글을 견본 글로 — 수가 같은 갈래만 바꾼다. 무엇을 바꿨는지 돌려준다 */
export const putTexts = (el, src) => {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const nodes = []
  for (let n = w.nextNode(); n; n = w.nextNode())
    if (n.textContent.trim()) nodes.push(n)
  const f = [...el.querySelectorAll("input,textarea")]
  if (el.matches("input,textarea")) f.unshift(el)
  const done = []
  if (nodes.length === src.t.length) {
    nodes.forEach((n, i) => (n.textContent = src.t[i]))
    done.push("글")
  }
  if (f.length === src.v.length) {
    f.forEach((x, i) => {
      x.value = src.v[i]
      if (src.p[i]) x.setAttribute("placeholder", src.p[i])
      else x.removeAttribute("placeholder")
    })
    if (f.length) done.push("입력")
  }
  return done
}

/**
 * 두 PNG(base64)를 브라우저 캔버스로 견준다 — 새 의존성 없이(pixelmatch를 들이지 않음)
 * - 왼쪽 위를 맞춰 두 그림을 겹친다. 넓이는 둘을 덮는 상자, 한쪽에만 있는 자리는 다른 화소
 * - 화소 차이: pixelmatch와 같은 YIQ 거리(흰 바탕에 섞은 뒤) — 문턱 t(0-1)를 넘으면 다름
 * - 차이 그림: 다른 화소 빨강 · 같은 화소는 견본을 흐리게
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
