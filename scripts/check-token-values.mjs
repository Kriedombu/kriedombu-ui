// 시스템 검사 1 — 토큰 밖 값(W1-첫일 3절 11 · 00-공통 3 「크기는 역할 토큰만 쓴다. 숫자를 적지 않는다」 · 4 「색은 역할 이름만」 ·
//   컴포넌트-사용법 규칙 「숫자는 토큰(--kui-*)만(명세가 「고정」이라 적은 값은 예외) · 색은 역할 변수만」)
// 보는 것: components/styles/*.css의 선언 값 안 길이(px · rem · em · % · vw · vh …)와 색(#hex · rgb() · oklch() · 이름 색).
//   var(--…)는 토큰이라 통과하고, var의 기본값(쉼표 뒤)은 값이라 본다. tokens.css는 토큰을 정하는 위치라 보지 않는다.
//   @media · @container · @supports의 머리(너비 기준)는 선언이 아니라 보지 않는다 — 너비 기준은 00-공통 8 · 각 명세의 부모 너비이고 CSS가 var를 받지 않는다.
//   길이가 아닌 수(opacity · flex · z-index · line-height 배수 · 시간 · 각도 · fr)는 보지 않는다(굵기는 검사 3).
// 허용: 0 · ±1px(선) · 100% 와 아래 ALLOW(항목마다 명세 · 05 근거) · SITES(토큰과 같지 않은 값 — 위치마다 데모 · HeroUI 기본값 · 명세 근거, scripts/lib/token-value-sites.mjs).
//   간격 · 크기의 단계 값(4 · 8 · 12 · 16 · 24 · 32 · 40 · 48 · 64)은 --kui-space-1..9로 쓴다(05 「사람이 정한 것」 간격 토큰 · 다른 스케일의 숫자). 그 밖은 모두 위반으로 적는다.
//   SITES는 근거 줄에 근거 조각이 그대로 있고 조각에 값의 수가 있어야 하며(대조는 scripts/lib/token-evidence.mjs), 쓰이지 않는 위치가 있으면 실패한다(묵은 허용을 남기지 않는다).
// 환경: STYLES_DIR(위반 주입 테스트용 — 기본 components/styles) · SAMPLE_DIR(근거 줄 주입 테스트용 — 기본 레포 루트)
import path from "node:path"

import { declarations, read, walk } from "./lib/css-walk.mjs"
import { checkEvidence } from "./lib/token-evidence.mjs"
import { SITES } from "./lib/token-value-sites.mjs"

const DIR = process.env.STYLES_DIR ?? "components/styles"
const SKIP_FILES = new Set(["tokens.css"]) // 토큰을 정하는 위치(만들어진 파일 — components/tokens/source.mjs)

// 허용 — [이름, 선택자(정규식 · 없으면 모두), 속성(정규식), 값 조각(정규식), 근거]
const ALLOW = [
  [
    "포커스 링 2 · 띄움 2 · -1 · -2",
    null,
    /^outline(-width|-offset)?$/,
    /^-?[12]px$/,
    "00-공통 5 「바깥 2px · 사이 2(입력 칸은 2px · 띄움 -1)」 · 05 20-7 · 05 「19 종류」 안쪽 -2 · 05 108",
  ],
  [
    "터치 영역 24",
    null,
    /^min-(width|height|inline-size|block-size)$/,
    /^24px$/,
    "00-공통 3 · 9 「눌리는 자리 24」(WCAG 2.2 2.5.8)",
  ],
  [
    "카드 그리드 열 16 · 최소 너비",
    /\.kui-card-grid\b/,
    /^(gap|column-gap|--_min)$/,
    /^(16|136|150|200|212|240|256)px$/,
    "40 다 「열 16 고정」 표(140 · 150 · 200 · 240 · 270) · 05 40-1(212) · 05 「40」 26(136 · 240) · 줄 카드 최소 칸 256(결정 162 G21-2 — Split aside 256)",
  ],
  [
    "필드 너비 1/2 · 1/4 — 부모 400 아래는 1/1",
    /(?:\.kui-(?:field|select)|:is\(\.kui-field, \.kui-date-range\))\[data-width="(half|quarter)"\]/,
    /^width$/,
    /^400px$/,
    "20 0-1 「부모가 400 아래(폰)면 1/1」(W2 판정 5-1 · GOV.UK 너비 클래스는 좁은 화면에서 100%) — 부모 너비 기준 전환의 임계값(@container 머리처럼 너비 기준)",
  ],
  [
    "LinkTiles 사이 8",
    /\.kui-link-tiles?\b/,
    /^(gap|column-gap|row-gap)$/,
    /^8px$/,
    "40:96 「사이 8 고정」",
  ],
  [
    "펼치는 카드 헤더 48 · 공지 행 32",
    /\.kui-(disclosure|latest)/,
    /^min-height$/,
    /^(48|32)px$/,
    "40:160 「card 머리 최소 48 고정 · LatestFold 줄 최소 32 고정」",
  ],
  [
    "넘김 줄 칸 160 · 200 · 240 · 사진 관리 칸 64",
    /\.kui-(rail-item|photo-box)\b/,
    /^(width|height)$/,
    /^(160|200|240|64)px$/,
    "40:390 「칸 너비 sm 160(데모) · md 200 · lg 240(94 CardGrid 640 이상 최소 너비 — D9 · 결정 115)」 · 40:424 「사진 칸 64 고정」",
  ],
  [
    "다이얼로그 · 시트 · 담기 목록 높이(dvh)",
    /\.kui-(dialog|sheet|bottom-sheet|sticky|drawer)/,
    /^max-height$/,
    /^(90dvh|85dvh|35dvh|240px)$/,
    "50:91 「90dvh까지」 · 50:188 「85dvh까지」 · 50:222 「35dvh와 240 가운데 작은 쪽」",
  ],
  [
    "두 칸 · 끄는 두 칸 320 · 256 · 막대 8",
    /\.kui-split/,
    /^(grid-template-columns|--_left|left|width|max-inline-size)$/,
    /^(320|256|208|8|4)px$|^50%$/,
    "40 94 크기 「본문 + 320 · 256」 · 「막대 너비 8」 · 05 40-14 「최소 칸 320」 · 05 70-3 · 4 「왼쪽 필터 208」(Split filter — W2 판정 3-3) · 시작 쪽 사이드 영역이 쌓여도 320 · 256(결정 162 G24-4)",
  ],
  [
    "사이드 내비게이션(81) 고정 크기",
    /\.kui-side-/,
    /.*/,
    /^(256|56|40|8|12|14|20|2|24|16|32|288|200|-16|-8|-48)px$|^50%$/,
    "60 81 「크기가 토큰이 아닌 고정 값」 — 256 · 접힘 56(패널 안 8 — W2 판정 2-4 · 3-2) · 40 · 8 · 12 · 14/20 · 20 · 2 · 24(16) · 12/24 · 32 · 288 · 밴드 -16 · -8 · -48 · 접힘 하위 패널 너비 200 · 접힘 사람 글 숨김 clip-path inset(50%)(W2 판정 11)",
  ],
  [
    "웹 셸 템플릿(SiteFrame) 로고 글 14/20",
    /^\.kui-site-brand$/,
    /^(font-size|line-height)$/,
    /^(14|20)px$/,
    "W2 판정 7 「81 로고 줄과 같은 값」 — 81 사이드 내비게이션 고정 크기 14/20(위 줄)과 같은 값. 결정 127 억제(데모 셸 상표 글 14px)를 D10 ④ 템플릿 SiteFrame으로 옮김",
  ],
  [
    "웹 셸 템플릿(SiteFrame) 헤더 검색 필드 256 · 푸터 열 최소 160",
    /^\.kui-site-(search|frame-groups)$/,
    /^(flex|grid-template-columns)$/,
    /^(256|160)px$/,
    "결정 161 G1-2 · G1-5 판정 그림(/gap/g1 — 검색 필드 16rem = 사용하는 앱 기본 프리셋 header-search w-64 · 푸터 여러 열 minmax(10rem, 1fr) = GOV.UK footer navigation 열)",
  ],
  [
    "바로가기 세로(78 목차) 지금 밴드 2",
    /\.kui-anchor-nav\[data-orientation="vertical"\]/,
    /^(box-shadow|border-inline-start)$/,
    /^2px$/,
    "81 사이드 내비게이션 지금 위치의 왼쪽 밴드 2(위 줄 · 강제 색상은 2px Highlight — 05 20-6)와 같은 밴드 — 78 세로(가이드 D4-1 목차 · 권고-기록)",
  ],
  [
    "드로어 메뉴 항목(80) 지금 밴드 2",
    /\.kui-nav-row\[aria-current="page"\]::before/,
    /^width$/,
    /^2px$/,
    "81 사이드 내비게이션 지금 위치의 왼쪽 밴드 2(위 줄)와 같은 밴드 — 80 드로어 지금 항목을 81과 같은 형태로(D10 ① · 결정 122 · 명세 60 공통 약속 3)",
  ],
  [
    "헤더 아래 띄움 12",
    null,
    /^scroll-(padding|margin)(-top|-bottom|-block)?(-start|-end)?$/,
    /^12px$/,
    "05 「108」 「앵커 여백은 --kui-header-h + 12」",
  ],
  [
    "스위치 꺼짐 올림 섞음",
    /^\.kui-switch$/,
    /^--switch-control-bg-hover$/,
    /^15%$/,
    "10 34 「꺼짐 올림은 `field-border`에 본문색 15% 섞음」",
  ],
  [
    "목록-상세 좁은 너비 헤더 숨은 글 꼴",
    /\.kui-list-detail-head$/,
    /^clip-path$/,
    /^50%$/,
    "templates.md ListDetailPage 「상세를 보이면 헤더는 숨은 글로 남아 h1이 읽힙니다」 — 숨은 글 꼴 clip-path inset(50%)(사이드 내비게이션 접힘 사람 글과 같음)",
  ],
  [
    "표 최소 너비 기본 760",
    /^\.kui-table-grid\.kui-table-grid$/,
    /^min-width$/,
    /^760px$/,
    "30 표 minWidth 「760 · `ListDetailPage` 목록 칸 안 0」 — 앱이 주는 minWidth(인라인)가 이기는 기본값(쓰는 앱 요청)",
  ],
  [
    "대화 버블 최대 너비",
    /^\.kui-msg-bubble$/,
    /^max-width$/,
    /^80%$/,
    "60 122 「버블 최대 너비 80%」",
  ],
  [
    "고정 열 그림자 색",
    null,
    /^(box-shadow|--[\w-]+)$/,
    /^20%$/,
    "05 「컴포넌트 코드를 쓰며 정한 것 · 테마」 「color-mix(in srgb, var(--foreground) 20%, transparent)」",
  ],
  [
    "강제 색상 시스템 색",
    null,
    /.*/,
    /^(CanvasText|Canvas|Highlight|HighlightText|ButtonText|ButtonFace|ButtonBorder|LinkText|GrayText|Field|FieldText|Mark|MarkText|AccentColor|AccentColorText|SelectedItem|SelectedItemText|VisitedText|ActiveText)$/,
    "05 20-6 · 50-21 · 30-8 「강제 색상: 1px CanvasText · 2px Highlight」 · 00-공통 10-5",
  ],
  [
    "겹친 수 배지의 배경색 고리 2",
    /\.kui-count\[data-placement="overlap"\]/,
    /^box-shadow$/,
    /^2px$/,
    "명세 50 70 상태 「겹친 꼴은 배경색(--background) 2px 고리」(W2 D2 70)",
  ],
  [
    "바램 마스크(투명도)",
    null,
    /^(--scroll-linear-gradient|mask|mask-image|-webkit-mask-image)$/,
    /^#000$/,
    "05 「30」 2 · 3 「붙지 않은 너비에서는 양쪽을 바랜다」 — 마스크의 #000은 그려지는 색이 아니라 불투명도",
  ],
  [
    "89 표지 글 — 컨테이너의 짧은 변에 비례(cqmin)",
    /\.kui-cover\b/,
    /^(gap|padding|width|height|font-size|min-height)$/,
    /^(4|9|30|1\.5|10|7)cqmin$|^1lh$|^100%$/,
    "40 89 크기 「표지 글은 칸의 짧은 변에 비례 — 여백 9cqmin · 사이 4cqmin · 위 선 30 × 1.5cqmin · 제목 10cqmin · 보조 7cqmin(한 줄 자리 1lh) · 짧은 변 120 아래는 글을 감춤」(D9 결정 115 · 결함 F11)",
  ],
  [
    "49 · 50 가로 형태 그림 영역 96",
    /\.kui-(link-card|product)\[data-orientation="horizontal"\]/,
    /^(width|--_media-w)$/,
    /^96px$/,
    "40 라 「크기 단계는 64 · 80 · 96 · 128 · 160(기초 5)」 · 40 49 · 50 크기 「가로 꼴 그림 칸 96」(D9 결정 115)",
  ],
  [
    "89 줄무늬 14 · 28",
    /\.kui-photo-fallback\[data-placeholder="stripes"\]/,
    /^background$/,
    /^(14|28)px$/,
    "40 89 크기 「줄무늬는 135° 줄 14 · 틈 14(주기 28)」(D9 결정 115)",
  ],
]

const NAMED =
  "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen".split(
    " "
  )
const SYSTEM = ALLOW.find((a) => a[0] === "강제 색상 시스템 색")[3]
// 글꼴 · 모션 이름 · 그리드 영역 이름에는 색 이름 낱말이 올 수 있다 — 색을 받지 않는 속성은 색을 보지 않는다
const NO_COLOR =
  /^(font-family|font|transition|transition-property|animation|animation-name|grid-template-areas|grid-area|will-change|content|counter-reset|counter-increment|container|container-name|list-style|quotes)$/

const UNITS =
  "px|rem|em|ex|ch|lh|rlh|vw|vh|vi|vb|vmin|vmax|svh|lvh|dvh|svw|lvw|dvw|cqw|cqh|cqi|cqb|cqmin|cqmax|cm|mm|q|in|pt|pc|%"
const LEN = new RegExp(
  `(?<![\\w#.-])-?(?:\\d+\\.?\\d*|\\.\\d+)(?:${UNITS})(?![\\w-])`,
  "gi"
)
const COLOR_FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi
const HEX = /#[0-9a-f]{3,8}\b/gi
const WORD = /(?<![\w-])[a-z]+(?![\w(-])/gi

/** var(--이름 …) 에서 이름만 제거하고 기본값은 남긴다 */
const stripVarNames = (v) => v.replace(/var\(\s*--[\w-]+\s*,?/g, "var(")

const isBaseOk = (tok) =>
  /^-?0*\.?0+(?:[a-z%]+)?$/i.test(tok) || /^-?1px$/.test(tok) || tok === "100%"

function allowedBy(d, tok) {
  for (const [name, sel, prop, val, why] of ALLOW) {
    if (sel && !sel.test(d.rule)) continue
    if (!prop.test(d.prop)) continue
    if (!val.test(tok)) continue
    return { name, why }
  }
  return null
}

// 위치마다 허용(SITES)의 근거를 먼저 본다 — 근거 줄에 조각이 그대로, 조각에 값의 수가(scripts/lib/token-evidence.mjs)
const SAMPLE_DIR = process.env.SAMPLE_DIR ?? "."
const siteBad = []
const byKind = new Map()
for (const s of SITES) {
  const [file, sel, prop, tok, ev, snip] = s
  const r = checkEvidence(s, SAMPLE_DIR)
  if (r.err)
    siteBad.push(
      `${r.err} — ${file} ${sel} { ${prop} } ${tok} ← ${ev} 「${snip}」`
    )
  else byKind.set(r.kind, (byKind.get(r.kind) ?? 0) + 1)
}
const siteKey = (file, sel, prop, tok) =>
  [path.basename(file), sel, prop, tok].join("\u0000")
const siteMap = new Map(SITES.map((s) => [siteKey(...s.slice(0, 4)), s]))
const siteUsed = new Set()

const files = walk(DIR, /\.css$/).filter(
  (f) => !SKIP_FILES.has(path.basename(f))
)
const bad = []
const used = new Map()
let seen = 0
for (const file of files)
  for (const d of declarations(read(file), file)) {
    const v = stripVarNames(d.value)
    const toks = []
    for (const m of v.matchAll(LEN)) toks.push(m[0])
    if (!NO_COLOR.test(d.prop)) {
      for (const m of v.matchAll(HEX)) toks.push(m[0])
      for (const m of v.matchAll(COLOR_FN)) toks.push(m[0] + "…)")
      // color-mix의 섞는 비율은 색 값의 일부 — 위의 길이(%)로 본다
      for (const m of v.matchAll(WORD)) {
        const w = m[0]
        if (NAMED.includes(w.toLowerCase())) toks.push(w)
        else if (SYSTEM.test(w)) toks.push(w)
      }
    }
    for (const tok of toks) {
      seen++
      if (isBaseOk(tok)) continue
      const ok = allowedBy(d, tok)
      if (ok) {
        used.set(ok.name, (used.get(ok.name) ?? 0) + 1)
        continue
      }
      const k = siteKey(file, d.selector, d.prop, tok)
      if (siteMap.has(k)) {
        siteUsed.add(k)
        continue
      }
      bad.push({ ...d, tok })
    }
  }

// 모션(W2 D2 51) — 전환 · 들어옴의 시간과 곡선은 모션 토큰(--kui-motion-* · --kui-ease-* — components/tokens/source.mjs)만 쓴다.
//   숫자 시간(150ms · 0.3s) · cubic-bezier() · steps() · 곡선 낱말(ease-out …)을 적으면 위반. 0 · 0.01ms(동작 줄이기의 끄는 값)는 통과.
//   반복 모션(infinite — 스피너 · 스켈레톤 · 흐르는 진행 바)과 MOTION_ALLOW는 컴포넌트 값(docs/권고-기록.md D2 「반복 주기」).
//   자바스크립트(components/**/*.ts(x))의 Web Animations도 본다 — 숫자 duration · 곡선 글은 core/motion.ts로 토큰을 읽는다(TS_DIR — 위반 주입용)
const MOTION_PROP =
  /^(transition|transition-duration|transition-timing-function|transition-delay|animation|animation-duration|animation-timing-function|animation-delay)$/
const TIME = /(?<![\w.-])(?:\d+\.?\d*|\.\d+)m?s(?![\w-])/g
const CURVE =
  /\b(?:cubic-bezier|steps)\(|(?<![\w-])(?:ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)(?![\w-])/g
const MOTION_ALLOW = [
  [
    /\.kui-retry-icon\b/,
    "다시 시도 아이콘이 한 바퀴 도는 주기 0.6초(명세 10 9 RetryButton · 데모) — 처리 중 동안 되풀이(W2 D2 71)",
  ],
]
const motionBad = []
let motionSeen = 0
for (const file of files)
  for (const d of declarations(read(file), file)) {
    if (!MOTION_PROP.test(d.prop)) continue
    const v = stripVarNames(d.value)
    if (/\binfinite\b/.test(v)) continue
    if (MOTION_ALLOW.some(([sel]) => sel.test(d.rule))) continue
    for (const m of [...v.matchAll(TIME), ...v.matchAll(CURVE)]) {
      motionSeen++
      if (/^(?:0+\.?0*m?s|0?\.01ms)$/.test(m[0])) continue
      motionBad.push({ ...d, tok: m[0] })
    }
  }
const TS_DIR = process.env.TS_DIR ?? "components"
for (const file of walk(TS_DIR, /\.tsx?$/)) {
  const lines = read(file).split("\n")
  lines.forEach((l, i) => {
    const code = l.replace(/\/\/.*$/, "")
    for (const m of code.matchAll(
      /\bduration:\s*\d|\beasing:\s*["'`](?!linear["'`])|cubic-bezier\(/g
    )) {
      motionSeen++
      motionBad.push({
        file,
        line: i + 1,
        selector: "Web Animations",
        prop: "timing",
        value: code.trim(),
        tok: m[0],
      })
    }
  })
}
if (motionBad.length) {
  console.error(
    `모션 값 검사 실패 ${motionBad.length}건 — 시간 · 곡선은 --kui-motion-* · --kui-ease-*(components/tokens/source.mjs)로`
  )
  for (const b of motionBad)
    console.error(
      `- ${b.file}:${b.line} ${b.selector} { ${b.prop}: ${b.value} } — ${b.tok}`
    )
  process.exit(1)
}

const unused = ALLOW.filter(([n]) => !used.has(n)).map(([n]) => n)
// 위반 주입(STYLES_DIR)은 일부 파일만 볼 수 있다 — 본 파일에 있는 위치만 쓰였는지 본다
const shown = new Set(files.map((f) => path.basename(f)))
for (const [k, s] of siteMap)
  if (shown.has(s[0]) && !siteUsed.has(k))
    siteBad.push(`쓰이지 않는 위치 허용 — ${s[0]} ${s[1]} { ${s[2]} } ${s[3]}`)
if (siteBad.length) {
  console.error(
    `토큰 밖 값 검사 실패 — 위치 허용 ${siteBad.length}건\n- ${siteBad.join("\n- ")}`
  )
  if (!bad.length) process.exit(1)
}
const siteLine = `위치 허용 ${siteUsed.size}/${SITES.length}(${["데모", "heroui", "명세", "관계"].map((k) => `${k} ${byKind.get(k) ?? 0}`).join(" · ")})`
if (bad.length) {
  const byFile = new Map()
  for (const b of bad) byFile.set(b.file, (byFile.get(b.file) ?? 0) + 1)
  console.error(
    `토큰 밖 값 검사 실패 ${bad.length}건(파일 ${byFile.size} — ${[...byFile].map(([f, n]) => `${path.basename(f)} ${n}`).join(" · ")})`
  )
  for (const b of bad)
    console.error(
      `- ${b.file}:${b.line} ${b.selector} { ${b.prop}: ${b.value} } — ${b.tok}`
    )
  console.error(
    `허용으로 통과 ${[...used].map(([n, c]) => `${n} ${c}`).join(" · ")}${unused.length ? ` · 쓰이지 않은 허용 ${unused.join(" · ")}` : ""} · ${siteLine}`
  )
  process.exit(1)
}
console.log(
  `토큰 밖 값 검사 통과 — 파일 ${files.length} · 값 ${seen} · 모션 값 ${motionSeen}(모두 토큰) · 허용으로 통과 ${[...used].map(([n, c]) => `${n} ${c}`).join(" · ")}${unused.length ? ` · 쓰이지 않은 허용 ${unused.join(" · ")}` : ""} · ${siteLine}`
)
