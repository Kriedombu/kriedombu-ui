// 토큰 검사 — 테마 토큰 쌍의 대비를 실제 브라우저 색으로 검사한다 + 다크 블록 빠짐 + @theme 이름공간 충돌을 막는다 (backlog 7 · B18 · B43)
// axe는 화면에 그려진 글자만 검사한다 — 이 검사는 아직 쓰이지 않은 조합(입력칸 경계 · 선택한 셀 · 옅은 글자)까지 토큰에서 막는다
// 이 레포의 토큰(보일러플레이트의 프리셋 레지스트리 · app/presets.css는 제거했다 — docs/보일러플레이트-짝.md):
//   크기 토큰 components/tokens/source.mjs → components/styles/tokens.css(레이어 kriedombu.tokens) · 테마 넷 —
//   프리셋 테마 components/themes/darren-web.css(:root 기본 — 데모 앱이 import한다) · darren-admin.css(:root — 어드민 앱이 import하는 것을 같은 레이어에 덧대어 검사한다) ·
//   데모 이름 테마 app/_themes/named.css(web · admin) · 데모 시드 테마 app/_themes/seeds.css(seed-1~15 — app/_themes/seeds.json)
// 범위마다 검사한다: 범위 = 프리셋 테마 둘 + 이름 테마([data-kui-theme]) 둘 + 시드 15. 범위마다 라이트 · 다크(<html data-theme class>)
//   다크 블록 빠짐도 막는다: 테마 파일마다 라이트 블록(…[data-theme="light"])이 정한 색 토큰을 그 테마의 다크 블록이 모두 다시 정해야 한다
//   — 라이트 블록이 :root · [data-kui-theme]에도 걸려, 빠진 색은 라이트 값이 다크에 남는다(대비는 우연히 통과할 수 있다). 인쇄 블록(@media print)은 보지 않는다
//   크기 토큰에는 색이 없다 — tokens.css에 색 값이 들어가면(테마가 아닌 곳의 색) 실패
// 89 자리 표시자(결정 96 — 보일러플레이트 「자리표시 색 고르게」를 이 레포의 89 Photo 자리 표시자를 측정하는 검사로 다시 씀 · 건너뜀 없음):
//   샘플 화면 /parts/photo의 실제 컴포넌트(사진 없음 · 받지 못함 · 「이미지 준비 중」 글)를 범위마다 라이트 · 다크로 그려 검사한다 —
//   ① 역할 변수: 자리 표시자 바탕 = surface-secondary · 자리 표시자 그림과 글 = muted(명세 40 「라. 사진」) ② 글 대비 4.5:1(글 --x — WCAG 1.4.3)
//   ③ 자리 표시자 그림 대비 3:1(흐림 0.8을 겹친 색 — WCAG 1.4.11) ④ 자리 표시자 바탕이 페이지 바탕과 갈림(명세 89 테스트 「다크에서 자리 바탕과 쪽이 갈림」을 모든 범위 · 두 모드로)
//   — 기준 ②-④의 수와 범위는 05 「89 자리표시 검사」 [권고]. 검사할 영역이 없으면(데모가 바뀜) 실패
// 사용: pnpm build:review 뒤 `pnpm check:tokens`(일반 빌드는 문서 사이트라 /parts 캔버스가 없다 — 열자마자 그 이유 하나로 멈춤) · THEMES=web,seed-3 처럼 범위를 좁힌다
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { chromium } from "playwright"

import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { startServer } from "./lib/server.mjs"
import { WAIT_MS, openReady } from "../tests/lib.mjs"

const failures = []
// 1. @theme 이름공간 충돌 — 레이아웃 변수는 :root에(@theme의 --container-*는 Tailwind 크기 이름이 되어 w-max를 오버라이드한다)
//    데모 앱의 CSS와 패키지 CSS(컴포넌트 · 토큰 · 테마)를 모두 본다 — 패키지 CSS는 쓰는 앱의 Tailwind와 같은 문서에 들어간다
const cssIn = (dir) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith(".css"))
        .map((f) => `${dir}/${f}`)
    : []
const CSS_FILES = [
  "app/globals.css",
  "components/styles.css",
  ...cssIn("components/styles"),
  ...cssIn("components/themes"),
  ...cssIn("app/_themes"),
].filter(existsSync)
for (const file of CSS_FILES) {
  const css = readFileSync(file, "utf8")
  for (const block of css.matchAll(/@theme[^{]*\{([^}]*)\}/g))
    for (const m of block[1].matchAll(/(--container-[\w-]+)\s*:/g))
      failures.push(
        `${file} @theme 안의 ${m[1]} — Tailwind 크기 이름(w-* · max-w-*)과 겹친다. :root로 옮긴다`
      )
}

// 1b. 다크 블록 빠짐 — 테마 파일마다. 색 토큰 = 값에 색(#… · oklch() · rgb() · hsl())이 있는 것(var()만인 값은 따라 바뀐다)
const COLOR = /#[0-9a-f]{3,8}\b|oklch\(|rgba?\(|hsla?\(/i
/** 인쇄 블록(@media print { … })을 괄호 짝으로 제거한다 — 인쇄는 모드를 가리지 않고 라이트 값을 다시 쓰는 블록이라 짝 대조에서 뺀다 */
function dropPrint(css) {
  let out = ""
  let i = 0
  for (;;) {
    const at = css.indexOf("@media print", i)
    if (at < 0) return out + css.slice(i)
    out += css.slice(i, at)
    let depth = 0
    let j = css.indexOf("{", at)
    for (; j < css.length; j++) {
      if (css[j] === "{") depth++
      else if (css[j] === "}" && --depth === 0) break
    }
    i = j + 1
  }
}
const cssBlocks = (file) =>
  [
    ...dropPrint(
      readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
    ).matchAll(/([^{}]+)\{([^{}]*)\}/g),
  ].map((m) => ({ sel: m[1].trim().replace(/\s+/g, " "), body: m[2] }))
const decls = (body) =>
  [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2]])
/** 블록이 어느 테마의 것인가 — [data-kui-theme="x"]면 x, 아니면 기본(:root) */
const themeOf = (sel) =>
  sel.match(/\[data-kui-theme="([\w-]+)"\]/)?.[1] ?? ":root"
const THEME_FILES = [
  "components/themes/darren-web.css",
  "components/themes/darren-admin.css",
  "app/_themes/named.css",
  "app/_themes/seeds.css",
]
let darkBlocks = 0
for (const file of THEME_FILES) {
  if (!existsSync(file)) {
    failures.push(`${file}이 없다 — 테마 넷(pnpm themes:build)`)
    continue
  }
  const all = cssBlocks(file)
  const lights = all.filter((b) => b.sel.includes('[data-theme="light"]'))
  if (!lights.length)
    failures.push(`${file}: 라이트 블록([data-theme="light"])이 없다`)
  for (const light of lights) {
    const name = themeOf(light.sel)
    const dark = all.find(
      (b) => b.sel.includes('[data-theme="dark"]') && themeOf(b.sel) === name
    )
    if (!dark) {
      failures.push(
        `${file}: 테마 ${name}의 다크 블록([data-theme="dark"])이 없다 — 라이트의 색이 다크에 그대로 남는다`
      )
      continue
    }
    darkBlocks++
    const has = new Set(decls(dark.body).map(([k]) => k))
    const missing = decls(light.body)
      .filter(([k, v]) => COLOR.test(v) && !has.has(k))
      .map(([k]) => k)
    if (missing.length)
      failures.push(
        `${file} 테마 ${name} 다크 블록: 라이트 블록의 색 ${missing.length}개를 다시 정하지 않았다 — ${missing.join(" · ")}(같은 값이면 같은 값을 적는다)`
      )
  }
}
// 크기 토큰(components/styles/tokens.css — 원본 components/tokens/source.mjs)에는 색이 없다 — 색은 테마가 맡음(00-공통 · 01-테마)
for (const b of cssBlocks("components/styles/tokens.css"))
  for (const [k, v] of decls(b.body))
    if (COLOR.test(v))
      failures.push(
        `components/styles/tokens.css ${b.sel} ${k}: ${v.trim()} — 크기 토큰에 색이 들었다(색은 테마 파일에서 — components/tokens/source.mjs)`
      )

// 2. 대비 — [이름, 글자 토큰, 바탕 토큰, 기준]. 바탕이 반투명이면 --background 위에 겹친 색으로 검사한다
//    보일러플레이트의 쌍 가운데 이 레포 테마에 있는 토큰은 그대로, 프리셋 변형 쌍(그림 위 배지 · 자리 표시자)은 이 레포에서 같은 위치를 칠하는
//    토큰으로(113 Gallery · 89 Photo), 여기에 명세 01-테마의 대비 쌍(components/theme/generate.ts measure의 ratios — 선택한 행 ·
//    진행 · 삭제 버튼 · 페이지 바탕)과 「X-foreground는 X 위」 쌍을 더한다. 첫 화면 영역(hero) 쌍은 이 레포에 그 영역이 없다(대상 없음)
const PAIRS = [
  ["본문 글자", "--foreground", "--background", 4.5],
  ["보조 글자", "--muted", "--background", 4.5],
  ["보조 글자 · 보조 서피스", "--muted", "--surface-secondary", 4.5],
  ["링크", "--link", "--background", 4.5],
  ["강조 버튼 글자", "--accent-foreground", "--accent", 4.5],
  ["강조 버튼 글자 · 올렸을 때", "--accent-foreground", "--accent-hover", 4.5],
  ["solid 버튼 글자", "--action-foreground", "--action", 4.5],
  ["solid 버튼 글자 · 올렸을 때", "--action-foreground", "--action-hover", 4.5],
  ["위험 버튼 글자", "--danger-foreground", "--danger", 4.5],
  ["옅은 강조 글자", "--accent-soft-foreground", "--accent-soft", 4.5],
  ["옅은 성공 글자", "--success-soft-foreground", "--success-soft", 4.5],
  ["옅은 주의 글자", "--warning-soft-foreground", "--warning-soft", 4.5],
  ["옅은 위험 글자", "--danger-soft-foreground", "--danger-soft", 4.5],
  ["입력칸 경계", "--field-border", "--background", 3],
  ["고른 토글 칸", "--accent", "--background", 3],
  // 강조색을 글자로 쓸 때만(보일러플레이트: 로고 · 드로어의 지금 있는 곳 · 아이콘 버튼) — 이 레포에서 그렇게 쓰는 곳이 없으면 이유를 찍고 건너뛴다(아래 ACCENT_TEXT)
  ["강조색 글자", "--accent", "--background", 4.5, "accent-text"],
  ["강조색 글자 · 오버레이", "--accent", "--overlay", 4.5, "accent-text"],
  ["링크 · 오버레이", "--link", "--overlay", 4.5],
  ["포커스 링", "--focus", "--background", 3],
  ["위험색 글자", "--danger", "--background", 4.5],
  ["본문 글자 · 카드", "--foreground", "--surface", 4.5],
  ["보조 글자 · 카드", "--muted", "--surface", 4.5],
  ["링크 · 카드", "--link", "--surface", 4.5],
  ["회색 칸 글자", "--foreground", "--default", 4.5],
  ["회색 칩 글자", "--default-foreground", "--default", 4.5],
  ["패널 글자", "--foreground", "--panel", 4.5],
  ["패널 보조 글자", "--muted", "--panel", 4.5],
  ["패널 링크", "--link", "--panel", 4.5],
  ["옅은 밴드 글자", "--foreground", "--band", 4.5],
  ["옅은 밴드 보조 글자", "--muted", "--band", 4.5],
  // 지금 위치(81 사이드바 · 80 드로어 지금 항목 — D10 ① 결정 122): 바탕 nav-active 위 accent-soft-foreground 글(아이콘도 같은 색)
  [
    "지금 위치 글(81 · 80 드로어)",
    "--accent-soft-foreground",
    "--nav-active",
    4.5,
  ],
  // 보일러플레이트 「그림 위 배지」 → 113 Gallery 위치 칩(.kui-gallery-position — 서피스 90% 위 본문 글)
  [
    "그림 위 자리 칩(113)",
    "--foreground",
    "color-mix(in srgb, var(--surface) 90%, transparent)",
    4.5,
  ],
  // 보일러플레이트 「자리표시 글자」 → 89 Photo · 110 AspectRatio 자리 표시자(.kui-aspect — 회색 영역 위 보조 글)
  ["자리 표시자 그림 글자(89 · 110)", "--muted", "--surface-secondary", 4.5],
  // 명세 01-테마 대비 쌍(generate.ts measure) 가운데 위에 없는 것
  ["본문 · 페이지 바탕", "--foreground", "--page", 4.5],
  ["보조 글 · 선택한 행", "--muted", "--sel", 4.5],
  ["링크 · 선택한 행", "--link", "--sel", 4.5],
  ["진행 글", "--info-foreground", "--info-soft", 4.5],
  ["삭제 버튼 글", "--danger-fill-foreground", "--danger-fill", 4.5],
  [
    "삭제 버튼 글 · 올렸을 때",
    "--danger-fill-foreground",
    "--danger-fill-hover",
    4.5,
  ],
  ["오류 칸 선", "--danger", "--page", 3],
  ["성공 글 · 페이지 바탕", "--success-soft-foreground", "--page", 4.5],
  ["주의 글 · 페이지 바탕", "--warning-soft-foreground", "--page", 4.5],
  ["위험 글 · 페이지 바탕", "--danger-soft-foreground", "--page", 4.5],
  ["입력 칸 선 · 카드", "--field-border", "--surface", 3],
  // X-foreground는 X 위
  ["성공 칸 글자", "--success-foreground", "--success", 4.5],
  ["주의 칸 글자", "--warning-foreground", "--warning", 4.5],
  ["회색 소프트 배경 글자", "--default-soft-foreground", "--default-soft", 4.5],
  ["입력 칸 글자", "--field-foreground", "--field-background", 4.5],
  // 89 시드 색 자리 표시자(D9 결정 115) — 자리 표시자 글은 제 바탕 위(placeholder-n-foreground는 placeholder-n 위)
  ...[1, 2, 3, 4, 5, 6].map((n) => [
    `시드 색 자리 표시자 ${n} 글(89)`,
    `--placeholder-${n}-foreground`,
    `--placeholder-${n}`,
    4.5,
  ]),
]
// 강조색을 글자 색으로 쓰는 곳 — 컴포넌트 CSS · 데모 앱 CSS · tsx의 color: var(--accent) · text-accent · text-(--accent)(app/design은 승인 데모 HTML이라 보지 않는다)
const walkFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory()
      ? d.name === "design" || d.name === "node_modules"
        ? []
        : walkFiles(`${dir}/${d.name}`)
      : /\.(css|tsx|ts)$/.test(d.name)
        ? [`${dir}/${d.name}`]
        : []
  )
const ACCENT_TEXT_RE =
  /(?:^|[^-\w])color:\s*var\(--accent\)|\btext-accent(?![-\w])|\btext-\(--accent\)/
const ACCENT_TEXT = [...walkFiles("components"), ...walkFiles("app")].filter(
  (f) => ACCENT_TEXT_RE.test(readFileSync(f, "utf8"))
)
const SKIPPED = PAIRS.filter(
  (p) => p[4] === "accent-text" && !ACCENT_TEXT.length
)
if (SKIPPED.length)
  console.log(
    `대상 없음 — ${SKIPPED.map((p) => p[0]).join(" · ")}: 강조색(--accent)을 글자 색으로 쓰는 곳이 0(컴포넌트 · 데모 앱). 쓰기 시작하면 이 쌍을 잰다`
  )
const MEASURED = PAIRS.filter((p) => !SKIPPED.includes(p))

// 범위 — [이름, data-kui-theme 값(null = :root 기본), 같은 레이어에 덧댈 CSS 파일]
const seedThemes = JSON.parse(readFileSync("app/_themes/seeds.json", "utf8"))
const ALL_SCOPES = [
  ["darren-web(:root 기본)", null, null],
  ["darren-admin(:root)", null, "components/themes/darren-admin.css"],
  ["web(이름 테마)", "web", null],
  ["admin(이름 테마)", "admin", null],
  ...seedThemes.map((t) => [`${t.id}(${t.name})`, t.id, null]),
]
const wantThemes = process.env.THEMES?.split(",").filter(Boolean)
const SCOPES = wantThemes
  ? ALL_SCOPES.filter(([n, id]) =>
      wantThemes.some((w) => w === id || n.startsWith(w))
    )
  : ALL_SCOPES
if (!SCOPES.length)
  failures.push(`THEMES=${process.env.THEMES} — 맞는 범위가 없다`)

// 모드 — <html>의 data-theme · class(app/layout.tsx의 머리 스크립트가 고치는 것과 같다)
const MODES = ["light", "dark"]
const BACKGROUNDS = new Map()
const seedBacks = new Set()
// 89 자리 표시자 — [데모 영역, 상태, 글이 있는가]: 사진 없음(이름 · 장식) · 받지 못함(이름 · 장식) · 「이미지 준비 중」(없음 · 받지 못함)
const PHOTO_PATH = "/parts/photo"
const PHOTO_CELLS = [
  ["none", "none", false],
  ["none-deco", "none", false],
  ["fail", "failed", false],
  ["fail-deco", "failed", false],
  ["text64", "none", true],
  ["text160", "failed", true],
]
let photoCells = 0
// 시간 제한 단위 = 페이지 열기 하나(목차 · 89 데모) 또는 범위 하나의 한 모드(대비 · 89 자리 표시자). 상한 = 60초 — 2026-12-01 측정한 가장 긴 단위 0.5초(/parts/photo 열기)의 120배. 89 데모 열기는 받지 못함을 15초까지 기다리므로(waitForFunction) 그것의 네 배 · LINE_TIMEOUT_MS로 오버라이드
//   페이지는 범위마다 같이 쓴다(테마만 바꿔 검사한다) — 넘으면 그 단위 이름으로 실패, 페이지는 끝에 닫는다
const LIMIT = unitLimit(60_000)
const unit = (name, fn) =>
  runUnit(name, LIMIT, fn).catch((e) => failures.push(failLine(name, e)))

const server = await startServer("TOKENS_PORT")
try {
  // 일반 빌드(문서 사이트)는 /parts/<slug>를 /components/<slug>로 308 — 잴 데모가 없다. 228줄 「칸 없음」 대신 이유 하나로 멈춘다
  {
    const r = await fetch(server.base + PHOTO_PATH, { redirect: "manual" })
    if (r.status !== 200) {
      console.error(
        `토큰 검사 실패 — ${PHOTO_PATH}가 ${r.status}${r.headers.get("location") ? ` → ${r.headers.get("location")}` : ""}. 검토 빌드(pnpm build:review)에서 돌린다 — 일반 빌드는 문서 사이트라 /parts 캔버스가 없다`
      )
      await server.stop()
      process.exit(1)
    }
  }
  const browser = await chromium.launch()
  const page = await browser.newPage()
  // 하이드레이션 후에 테마 속성을 바꾼다 — 하이드레이션 전에 바꾸면 테마 공급자가 하이드레이션되며 오버라이드한다(check:test-waits ⑰)
  await unit("목차 열기", () => openReady(page, server.base + "/"))
  for (const [scopeName, id, extra] of SCOPES)
    for (const mode of MODES)
      await unit(`${scopeName} · ${mode} · 대비`, async () => {
        const r = await page.evaluate(
          ({ pairs, id, mode, extraCss }) => {
            const html = document.documentElement
            html.setAttribute("data-theme", mode)
            html.classList.remove("light", "dark")
            html.classList.add(mode)
            // 크기 안 읽음: 같은 evaluate 안에서 계산된 색만 읽는다(색은 바꾼 즉시 다시 계산 — ResizeObserver가 건 다시 그림과 무관)
            if (id === null) html.removeAttribute("data-kui-theme")
            else html.setAttribute("data-kui-theme", id)
            // 덧댈 테마(darren-admin — :root)는 같은 레이어(kriedombu.theme)에 나중에 들어와 기본(darren-web)을 오버라이드한다
            document.getElementById("__tokens-extra")?.remove()
            if (extraCss) {
              const st = document.createElement("style")
              st.id = "__tokens-extra"
              st.textContent = extraCss
              document.head.appendChild(st)
            }
            const probe = document.createElement("span")
            document.body.appendChild(probe)
            const canvas = document.createElement("canvas")
            canvas.width = canvas.height = 1
            const ctx = canvas.getContext("2d", { willReadFrequently: true })
            const resolve = (token, under) => {
              probe.style.color = token.startsWith("--")
                ? `var(${token})`
                : token
              const color = getComputedStyle(probe).color
              ctx.clearRect(0, 0, 1, 1)
              ctx.fillStyle = under ?? "#fff"
              ctx.fillRect(0, 0, 1, 1)
              ctx.fillStyle = color
              ctx.fillRect(0, 0, 1, 1)
              const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
              return `rgb(${r},${g},${b})`
            }
            const lum = (rgb) => {
              const [r, g, b] = rgb
                .match(/\d+/g)
                .map(Number)
                .map((v) => {
                  v /= 255
                  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
                })
              return 0.2126 * r + 0.7152 * g + 0.0722 * b
            }
            const out = pairs.map(([name, fg, bg, min]) => {
              const base = resolve("--background")
              const back = resolve(bg, base)
              const fore = resolve(fg, back)
              const [a, b] = [lum(fore), lum(back)].sort((x, y) => y - x)
              return { name, ratio: (a + 0.05) / (b + 0.05), min }
            })
            const background = resolve("--background")
            probe.remove()
            return { out, background }
          },
          {
            pairs: MEASURED,
            id,
            mode,
            extraCss: extra ? readFileSync(extra, "utf8") : null,
          }
        )
        // 모드가 걸렸는가 — 같은 범위의 라이트 · 다크 바탕이 달라야(같으면 다크 블록이 안 걸려 라이트를 두 번 검사한 것)
        if (
          mode === "dark" &&
          BACKGROUNDS.get(`${scopeName} light`) === r.background
        )
          failures.push(
            `${scopeName}: 다크 바탕이 라이트와 같다(${r.background}) — 다크 블록이 걸리지 않았다`
          )
        BACKGROUNDS.set(`${scopeName} ${mode}`, r.background)
        for (const x of r.out)
          if (x.ratio < x.min)
            failures.push(
              `${scopeName} · ${mode === "dark" ? "다크" : "라이트"} · ${x.name}: ${x.ratio.toFixed(2)}:1 < ${x.min}:1`
            )
        // 범위가 걸렸는가 — 시드 테마 라이트는 바탕이 시드 빛을 띤다(시드-6 연두는 대런과 같은 시드이라 같을 수 있어 「모두 같음」만 본다)
        if (id?.startsWith("seed-") && mode === "light")
          seedBacks.add(r.background)
      })

  // 0. 89 자리 표시자 — 샘플 화면의 실제 컴포넌트를 범위 × 모드마다 검사한다(머리 주석 ①-④)
  const photo = await browser.newPage()
  await unit(`${PHOTO_PATH} 열기`, async () => {
    await openReady(photo, server.base + PHOTO_PATH)
    // 받지 못함은 하이드레이션 후에 정해진다 — 기다려도 오지 않으면 그 영역이 없는 것으로 실패(아래)
    await photo
      .waitForFunction(
        (ids) =>
          ids.every(
            ([id, state]) =>
              document.querySelector(`[data-testid="${id}"]`)?.dataset.photo ===
              state
          ),
        PHOTO_CELLS,
        { timeout: WAIT_MS }
      )
      .catch(() => {})
  })
  for (const [scopeName, id, extra] of SCOPES)
    for (const mode of MODES)
      await unit(`${scopeName} · ${mode} · 89 자리 표시자`, async () => {
        const r = await photo.evaluate(
          ({ cells, id, mode, extraCss }) => {
            const html = document.documentElement
            html.setAttribute("data-theme", mode)
            html.classList.remove("light", "dark")
            html.classList.add(mode)
            // 크기 안 읽음: 같은 evaluate 안에서 계산된 색만 읽는다(색은 바꾼 즉시 다시 계산 — ResizeObserver가 건 다시 그림과 무관)
            if (id === null) html.removeAttribute("data-kui-theme")
            else html.setAttribute("data-kui-theme", id)
            document.getElementById("__tokens-extra")?.remove()
            if (extraCss) {
              const st = document.createElement("style")
              st.id = "__tokens-extra"
              st.textContent = extraCss
              document.head.appendChild(st)
            }
            const canvas = document.createElement("canvas")
            canvas.width = canvas.height = 1
            const ctx = canvas.getContext("2d", { willReadFrequently: true })
            /** 아래에서 위로 겹쳐 칠한 색 — [색, 불투명도] */
            const paint = (...layers) => {
              ctx.globalAlpha = 1
              ctx.fillStyle = "#fff"
              ctx.fillRect(0, 0, 1, 1)
              for (const [color, alpha = 1] of layers) {
                ctx.globalAlpha = alpha
                ctx.fillStyle = color
                ctx.fillRect(0, 0, 1, 1)
              }
              const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
              return [r, g, b]
            }
            const lum = (rgb) => {
              const [r, g, b] = rgb.map((v) => {
                v /= 255
                return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
              })
              return 0.2126 * r + 0.7152 * g + 0.0722 * b
            }
            const ratio = (x, y) => {
              const [a, b] = [lum(x), lum(y)].sort((p, q) => q - p)
              return (a + 0.05) / (b + 0.05)
            }
            /** 그 요소에서 본 역할 변수의 값 — 범위 · 모드가 같은 위치에서 푼다 */
            const role = (el, name) => {
              const probe = document.createElement("span")
              probe.style.color = `var(${name})`
              el.appendChild(probe)
              const v = getComputedStyle(probe).color
              probe.remove()
              return v
            }
            /** 요소와 감싼 것의 불투명도를 곱한 값 */
            const opacityOf = (el) => {
              let o = 1
              for (let n = el; n; n = n.parentElement)
                o *= Number(getComputedStyle(n).opacity)
              return o
            }
            const pageBack = getComputedStyle(document.body).backgroundColor
            const pageRgb = paint(
              [getComputedStyle(html).backgroundColor],
              [pageBack]
            )
            return cells.map(([cid, state, hasText]) => {
              const box = document.querySelector(`[data-testid="${cid}"]`)
              if (!box) return { cid, missing: "칸 없음" }
              if (box.dataset.photo !== state)
                return { cid, missing: `상태 ${box.dataset.photo} ≠ ${state}` }
              const fb = box.querySelector(".kui-photo-fallback")
              const icon = box.querySelector(".kui-photo-icon")
              const svg = icon?.querySelector("svg")
              const text = box.querySelector(".kui-photo-text")
              if (!fb || !icon || !svg || Boolean(text) !== hasText)
                return {
                  cid,
                  missing: `자리 표시자 조각(그림 ${Boolean(svg)} · 글 ${Boolean(text)} — 글은 ${hasText}여야)`,
                }
              const back = getComputedStyle(box).backgroundColor
              const backRgb = paint([pageBack], [back])
              const out = { cid, roles: [], ratios: [] }
              const want = (what, got, name) => {
                const v = role(box, name)
                if (got !== v) out.roles.push(`${what} ${got} ≠ ${name} ${v}`)
              }
              want("자리 표시자 바탕", back, "--surface-secondary")
              want("자리 표시자 색", getComputedStyle(fb).color, "--muted")
              want(
                "자리 표시자 그림 선",
                getComputedStyle(svg).stroke,
                "--muted"
              )
              const iconRgb = paint(
                [pageBack],
                [back],
                [getComputedStyle(svg).stroke, opacityOf(svg)]
              )
              out.ratios.push([
                "자리 표시자 그림(흐림 겹침)",
                ratio(iconRgb, backRgb),
                3,
              ])
              if (text) {
                want("자리 표시자 글", getComputedStyle(text).color, "--muted")
                const textRgb = paint(
                  [pageBack],
                  [back],
                  [getComputedStyle(text).color, opacityOf(text)]
                )
                out.ratios.push([
                  "자리 표시자 글",
                  ratio(textRgb, backRgb),
                  4.5,
                ])
              }
              out.same = backRgb.join() === pageRgb.join()
              out.back = `rgb(${backRgb.join(",")})`
              return out
            })
          },
          {
            cells: PHOTO_CELLS,
            id,
            mode,
            extraCss: extra ? readFileSync(extra, "utf8") : null,
          }
        )
        const where = `${scopeName} · ${mode === "dark" ? "다크" : "라이트"} · 89 자리 표시자`
        for (const c of r) {
          photoCells++
          if (c.missing) {
            failures.push(
              `${where} ${c.cid}: 측정할 칸이 없다 — ${c.missing}(${PHOTO_PATH} 데모)`
            )
            continue
          }
          for (const x of c.roles)
            failures.push(`${where} ${c.cid}: 역할 변수가 아니다 — ${x}`)
          for (const [name, v, min] of c.ratios)
            if (v < min)
              failures.push(
                `${where} ${c.cid} ${name}: ${v.toFixed(2)}:1 < ${min}:1`
              )
          if (c.same)
            failures.push(
              `${where} ${c.cid}: 자리 표시자 바탕 ${c.back}이 페이지 바탕과 같다 — 자리 표시자가 페이지에 묻힌다`
            )
        }
      })
  await closeWithin(photo)
  await closeWithin(page)
  await closeWithin(browser)
  const seedCount = SCOPES.filter(([, id]) => id?.startsWith("seed-")).length
  if (seedCount > 1 && seedBacks.size < 2)
    failures.push(
      `시드 테마 ${seedCount}개의 라이트 바탕이 모두 같다 — [data-kui-theme="seed-n"] 블록이 걸리지 않았다(app/_themes/seeds.css를 부르는가)`
    )
} finally {
  server.stop()
}

if (failures.length) {
  console.error(
    `토큰 검사 실패 ${failures.length}건\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `토큰 검사 통과 — 대비 ${MEASURED.length}쌍(대상 없음 ${SKIPPED.length}) × 범위 ${SCOPES.length}(${SCOPES.map(([n]) => n.split("(")[0]).join(" · ")}) × 모드 ${MODES.length}(라이트 · 다크) · 다크 블록 ${darkBlocks}개가 라이트 색을 모두 다시 정함 · 크기 토큰에 색 없음 · @theme 이름공간 ${CSS_FILES.length}파일 · 89 자리 표시자 ${PHOTO_CELLS.length}칸 × 범위 × 모드 = ${photoCells}번(역할 변수 · 글 4.5 · 그림 3 · 페이지와 갈림)`
)
