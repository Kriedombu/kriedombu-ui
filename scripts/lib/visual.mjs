// 그림 비교(첫 일 3절 표 12 · 원문 W1 :102 「상태 캡처」)의 공용 — 기준 그림(visual-baseline.mjs)과 비교 검사(check-visual.mjs)가 같은 값으로 찍는다
//
// 찍는 법 — 두 쪽이 같다. 이 값을 바꾸면 기준 그림을 다시 굽는다(`pnpm visual:baseline`)
// - 창 1280 × 800 · 기기 배율 1(scale "css") · 크로미엄(Playwright 판은 package.json) · 언어 ko-KR · 시간대 Asia/Seoul
// - 시계: 2026-11-27 10:00(+09:00)에 멈춤(page.clock) — 달력 · 남은 날처럼 오늘에 매인 그림이 날마다 달라지지 않게
// - 움직임: 브라우저 「움직임 줄이기」 + 모든 전환 · 애니메이션 끔(CSS) + 찍을 때 animations "disabled" · 글자 커서 감춤
// - 글꼴: 두 쪽 모두 레포의 `pretendard` 패키지(가변 · 동적 서브셋)에서 — 견본 HTML은 글꼴을 품지 않고 「Pretendard Variable」을
//   기기에서 찾으므로, 찍을 때 같은 CSS를 붙여 기기마다 달라지지 않게 한다. 찍기 전에 document.fonts.ready + 두 프레임
// - 소수점 자리의 요소는 찍는 동안만 정수 화소 자리로 옮긴다(shot)
// - 마우스는 움직이지 않는다(올림 · 초점 상태가 섞이지 않게). 견본의 위 막대(.bar · 고정)는 감춘다 — 찍는 요소를 덮지 않게
// - 견본의 밀도 · 테마는 위 막대의 단추를 눌러 바꾼다(견본 앱이 뿌리에 data-d · data-tm · data-r을 적는다). 모서리는 「테마 기본」(웹 up · 어드민 base)
// - 우리 쪽은 /parts/<slug>?density=&theme=&mode=&radius= (Scope) + 브라우저 색 모드(colorScheme)를 같은 모드로
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

export const REPO = path.resolve(import.meta.dirname, "../..")
export const BASE_DIR = path.join(REPO, "research/기준-그림")
export const PAIRS_FILE = path.join(BASE_DIR, "짝.json")
export const MANIFEST = "목록.json"
export const SAMPLE_HTML = path.join(REPO, "부품-견본.html")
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
/** 견본의 테마 단추 ↔ 우리 Scope theme · mode · radius(견본 「테마 기본」 모서리) */
export const THEMES = [
  { id: "web-light", label: "웹", theme: "web", mode: "light", radius: "up" },
  {
    id: "web-dark",
    label: "웹 다크",
    theme: "web",
    mode: "dark",
    radius: "up",
  },
  {
    id: "admin-light",
    label: "어드민",
    theme: "admin",
    mode: "light",
    radius: "base",
  },
  {
    id: "admin-dark",
    label: "어드민 다크",
    theme: "admin",
    mode: "dark",
    radius: "base",
  },
]
export const VIEWPORT = { width: 1280, height: 800 }
export const NOW = new Date("2026-11-27T10:00:00+09:00")
const FREEZE_CSS =
  "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}"

/** 환경 변수 DENSITY=촘촘,보통 · THEME=web-light 로 좁힌 조합 */
export function combos() {
  const ds = process.env.DENSITY?.split(",")
  const ts = process.env.THEME?.split(",")
  const out = []
  for (const d of DENSITIES)
    for (const t of THEMES)
      if ((!ds || ds.includes(d.name)) && (!ts || ts.includes(t.id)))
        out.push({ d, t })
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

/** 시계를 멈추고 움직임을 끈다 — goto 전에 부른다 */
export async function prepare(page) {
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
  }, FREEZE_CSS)
}

/** 글꼴이 다 오고 두 프레임이 지나기를 기다린다 */
export async function settle(page) {
  await page.evaluate(async () => {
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

/** 견본의 위 막대 단추로 밀도 · 테마를 바꾼다(감춘 막대라 DOM click).
 *  단추 하나씩 누르고 눌림(aria-pressed)을 기다린다 — 한꺼번에 누르면 견본 앱이 낡은 상태로 덮어쓴다 */
export async function setSampleCombo(page, d, t) {
  const steps = [
    ["밀도", d.name],
    ["테마", t.label],
    ["모서리", "테마 기본"],
    ["폭", "넓게"],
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
    ({ d, t }) =>
      document.documentElement.dataset.d === d &&
      document.documentElement.dataset.tm === t,
    { d: d.id, t: t.id }
  )
  await settle(page)
}

/** 우리 쪽 부품 쪽 주소 */
export const oursUrl = (base, slug, d, t) =>
  `${base}/parts/${slug}?density=${d.ours}&theme=${t.theme}&mode=${t.mode}&radius=${t.radius}`

/** 안쪽 스크롤 칸을 모두 처음 자리로 — 앞서 찍은 요소를 보이게 하려고 굴린 칸이 다음 그림에 남지 않게(찍을 때마다 부름).
 *  (예전 결함: 견본 41r · 60r의 안쪽 칸이 앞 조합에서 굴린 자리로 남아 같은 입력인데 그림이 달랐다) */
export const resetScroll = (page) =>
  page.evaluate(() => {
    for (const el of document.querySelectorAll("*")) {
      if (el.scrollTop) el.scrollTop = 0
      if (el.scrollLeft) el.scrollLeft = 0
    }
  })

/** 요소 하나를 찍는다 — 소수점 자리에 놓인 요소는 찍는 동안만 정수 화소 자리로 옮긴다(translate로 소수 부분만).
 *  (예전 결함: 견본 50의 카드 높이 348.8이 아래 절을 모두 0.8px 밀어, 자르는 상자가 바깥으로 반올림돼 높이 +1px ·
 *  가장자리 번짐이 모양 차이처럼 잡혔다 — 326짝 가운데 241). 이미 translate가 있는 요소는 옮기지 않는다 */
export async function shot(locator) {
  const moved = await locator.evaluate((el) => {
    if (getComputedStyle(el).translate !== "none") return false
    const r = el.getBoundingClientRect()
    const fx = r.x - Math.round(r.x)
    const fy = r.y - Math.round(r.y)
    if (Math.abs(fx) < 0.01 && Math.abs(fy) < 0.01) return false
    el.style.translate = `${-fx}px ${-fy}px`
    return true
  })
  try {
    return await locator.screenshot({
      animations: "disabled",
      caret: "hide",
      scale: "css",
    })
  } finally {
    if (moved) await locator.evaluate((el) => (el.style.translate = ""))
  }
}

export const folderOf = (no, slug) =>
  `${no}-${slug ?? "견본만"}`.replace(/\s+/g, "")
export const fileOf = (state, d, t) =>
  `${state}-${d.name}-${t.id}.png`.replace(/\s+/g, "")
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
