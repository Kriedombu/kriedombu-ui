// 컴포지션 판정 데이터 — 린트 규칙(kriedombu-ui/eslint) · 렌더 검사(kriedombu-ui/testing) · bin `check` · 컴포지션 측정 스크립트
// (scripts/measure-assembly.mjs)가 「서피스 · 대체 컴포넌트 · 테마 역할」을 이 한 곳에서 읽는다. 보고서 「에이전트 화면 컴포지션 안정화」 5단계:
// 「이 필드는 2단계 검사가 읽는 같은 자료여야 한다. 그래야 말과 검사가 어긋나지 않는다」. 컴포넌트마다의 컴포지션 필드(replaces · allowedIn ·
// mustNotContain · notSurface · plain · 겹침 허용 짝)는 직접 적는 곳 하나(assembly-fields.ts)에 두고, 아래 REPLACES · NOT_SURFACE · NESTING_ALLOWED ·
// PLAIN_PARTS · PART_CATEGORIES(대응 컴포넌트) · SURFACE_REPLACES · PAGE_SKELETON은 그 데이터에서 만든다. 컴포넌트 매니페스트(components/manifest/)도 같은 데이터를 읽는다.
// 이름 · 역할 · 슬롯(kui-names.json)는 계약 · 컴포넌트 원본에서 만든다(pnpm lint-data · 검사 --check). 이 파일은 그 JSON을 import하지 않는다(만드는 쪽이 이 파일을 import한다)
//
import {
  ASSEMBLY_FIELDS,
  NESTING_ALLOWED_PAIRS,
  type AssemblyField,
  type HandKind,
} from "./assembly-fields.ts"

const FIELD_ROWS: readonly (readonly [string, AssemblyField])[] =
  Object.entries(ASSEMBLY_FIELDS)

// Tailwind 코드 예 판정은 레퍼런스의 패턴을 따른다: 직접 만든 카드 = rounded + border + p 조합(React Doctor no-nested-card-surface) ·
// 하드코딩 색(no-raw-colors) · 임의 값(no-arbitrary-values — 여기서는 너비만) · kui 컴포넌트 덧칠(eslint-plugin-react forbid-component-props)

/** kui 서피스 컴포넌트 = 계약 컴포넌트 이름이 이 패턴으로 끝나는 것(목록 · 그룹 · 그리드는 끝말이 달라 빠진다 — CardGrid · LineCardList · AlertList · AlertActions) */
export const SURFACE_SUFFIX =
  /(Panel|Card|Alert|Banner|EmptyState|ErrorState|ErrorSummary|StatTiles|LinkTiles|EditableSection)$/

/**
 * 이름은 서피스 패턴이지만 서피스를 그리지 않는 경우 — components/styles CSS로 확인(2026-12-03).
 * true면 늘, 객체면 그 속성 값일 때(JSX 글 속성 · DOM의 data-속성 이름이 같다 — variant → data-variant)
 *   AsidePanel: `.kui-aside`는 세로 스택 영역(테두리 · 바탕 없음) · ErrorState variant="page": 가운데 한 페이지 · EmptyState variant="line": 테두리 · 여백 0
 */
export const NOT_SURFACE: Readonly<
  Record<string, true | Readonly<Record<string, string>>>
> = Object.fromEntries(
  FIELD_ROWS.filter(([, f]) => f.notSurface).map(([n, f]) => [n, f.notSurface!])
)

/** kui가 일부러 겹쳐 그리는 서피스 짝(바깥 › 안쪽 data-slot) — 렌더 검사가 세지 않는다. 비어 있으면 모든 겹침이 위반(보고서 「서피스 컴포넌트 안의 서피스 컴포넌트 0개」).
 *  짝은 assembly-fields.ts NESTING_ALLOWED_PAIRS 하나(컴포지션 측정 스크립트도 같은 짝). 루트 슬롯 이름은 slot 필드 · 없으면 이름 형식 */
export const NESTING_ALLOWED: readonly string[] = NESTING_ALLOWED_PAIRS.map(
  ([outer, inner]) =>
    `${ASSEMBLY_FIELDS[outer]?.slot ?? slotOf(outer)} › ${ASSEMBLY_FIELDS[inner]?.slot ?? slotOf(inner)}`
)
// 겹침 허용은 짝 목록 하나 — 서피스 컴포넌트의 allowedIn에 서피스 컴포넌트를 적으면 두 곳이 된다
for (const [inner, f] of FIELD_ROWS)
  for (const outer of f.allowedIn ?? [])
    if (SURFACE_SUFFIX.test(inner) && SURFACE_SUFFIX.test(outer))
      // kui-allow dev-throw: 그리는 중이 아니라 모듈을 import할 때 데이터를 검사 — 틀린 컴포지션 데이터는 린트 · 빌드에서 멈춰야 한다
      throw new Error(
        `컴포지션 필드 ${inner}.allowedIn에 서피스 ${outer} — 겹침 허용은 NESTING_ALLOWED_PAIRS에 적는다(assembly-fields.ts)`
      )

/** 모양이 없는 컴포넌트 — 앱의 요소를 그대로 그리므로 className · style은 앱 요소의 것(70:22 100 「샘플 화면 없는 동작」) */
export const PLAIN_PARTS: readonly string[] = FIELD_ROWS.filter(
  ([, f]) => f.plain
).map(([n]) => n)

/** 직접 만든 서피스 판정에서 빼는 네이티브 요소 — 입력 · 버튼은 서피스가 아니라 직접 만든 컨트롤(컴포지션 측정 스크립트 참고 항목으로 따로 센다) */
export const CONTROL_TAGS: readonly string[] = [
  "button",
  "select",
  "input",
  "textarea",
  "option",
]
/** HeroUI에서 서피스를 그리는 것(중첩 판정) */
export const HEROUI_SURFACE: readonly string[] = ["Card", "Alert", "Surface"]
/** HeroUI 가운데 kui에 대응 컴포넌트가 있는 서피스 · 칩(직접 만든 컴포넌트의 마크업 판정) */
export const HEROUI_COUNTERPART: readonly string[] = [
  "Card",
  "Alert",
  "Surface",
  "Chip",
  "Badge",
  "Tag",
  "EmptyState",
]

/**
 * HeroUI 이름 → 대신 쓸 kriedombu-ui 이름(린트 메시지 · 측정기 근거). 대상은 모두 계약에 있어야 한다(pnpm lint-data가 본다).
 * 없는 이름은 「같은 이름이 kriedombu-ui에 있으면 그것 · 없으면 컴포넌트 목록」으로 안내한다
 */
export const REPLACES: Readonly<Record<string, readonly string[]>> = (() => {
  const out: Record<string, string[]> = {}
  for (const [n, f] of FIELD_ROWS)
    for (const h of f.replaces?.heroui ?? []) (out[h] ??= []).push(n)
  return out
})()

/** 직접 만든 형태 종류 → 대신 쓸 kui 컴포넌트(컴포지션 필드 replaces.hand에서 — 적힌 순서) */
export const handReplaces = (kind: HandKind): string =>
  FIELD_ROWS.filter(([, f]) => f.replaces?.hand?.includes(kind))
    .map(([n]) => n)
    .join(" · ")

/** 직접 만든 컴포넌트의 이름 판정 — [종류, 이름 패턴, kui 대응 컴포넌트(컴포지션 필드)] */
export const PART_CATEGORIES: readonly (readonly [HandKind, RegExp, string])[] =
  (
    [
      ["카드", /(Card|Cards|Tile|Tiles)$/],
      ["서피스", /(Panel|Surface|Box)$/],
      ["칩", /(Chip|Chips|Badge|Badges|Tag|Tags|Pill)$/],
      ["통계 타일", /(Stat|Stats|Metric|Metrics|Kpi|Kpis)$/],
      [
        "안내",
        /(Alert|Notice|Banner|Callout|Empty|EmptyState|ErrorState|Hint|Note|Message)$/,
      ],
    ] as const
  ).map(([k, re]) => [k, re, handReplaces(k)] as const)

/** 직접 만든 서피스 종류 → 대신 쓸 kui 컴포넌트(린트 메시지 — 컴포지션 필드 replaces.hand에서) */
export const SURFACE_REPLACES = {
  카드: `패널 ${handReplaces("서피스")} · 카드 ${handReplaces("카드")} · 통계 ${handReplaces("통계 타일")} · 안내 ${handReplaces("안내")}`,
  필: handReplaces("칩"),
  패널: `${handReplaces("서피스")}(바탕 · radius · 여백은 시스템이 정함)`,
} as const

/** 하드코딩 글자 크기 class 대신 쓸 것 — Text · Heading이 생기면 이 글만 바꾼다 */
export const FONT_SIZE_REPLACES =
  "페이지 헤더 PageHead · 섹션 제목 SectionHead · 긴 글 Prose — 그 밖의 글은 타이포그래피 스케일 var(--kui-t) · var(--kui-s) · var(--kui-b) · var(--kui-x)(밀도마다 값이 바뀐다)"
/** 하드코딩 줄 높이 · 자간 대신 쓸 것 — 타이포그래피 스케일의 짝 */
export const LINE_STEP_REPLACES =
  "줄 높이는 타이포그래피 스케일의 짝 var(--kui-t-lh) · var(--kui-s-lh) · var(--kui-b-lh) · var(--kui-x-lh), 자간은 시스템 값(디스플레이 스케일의 자간은 템플릿 · 컴포넌트 안) — 제목 · 긴 글은 컴포넌트(PageHead · SectionHead · Prose)가 정합니다"

/** 디스플레이 스케일(--kui-t보다 큰 글) 대신 쓸 것 — 닫힌 형식: 앱은 토큰 · 클래스를 쓰지 않고 템플릿 데이터로 고른다 */
export const DISPLAY_REPLACES =
  '큰 제목은 페이지 템플릿 header.size="display"(디스플레이 스케일 — kui 컨테이너 1024 아래 28 · 위 35) · 히어로 · 배너는 그 템플릿 · 컴포넌트의 슬롯'

/** 너비 대신 쓸 것 */
export const WIDTH_REPLACES =
  "템플릿의 열거형(ListPage · DetailPage · FormPage · OverviewPage width · FocusPage · DocumentPage) · 배치 컴포넌트의 열거형 — Columns · Split · SplitPane · CardGrid · Stack · Row"

/** 템플릿 밖 페이지 레이아웃(Primer PageLayout · Polaris s-page) — 레이아웃 요소 · 컴포넌트 → 대신 쓸 템플릿. 템플릿 안에서만 그린다 */
export const PAGE_SKELETON: Readonly<Record<string, string>> = (() => {
  const by: Record<string, { frame: string[]; page: string[] }> = {}
  for (const [n, f] of FIELD_ROWS)
    for (const k of f.replaces?.skeleton ?? [])
      (by[k] ??= { frame: [], page: [] })[
        f.template === "frame" ? "frame" : "page"
      ].push(n)
  return Object.fromEntries(
    Object.entries(by).map(([k, v]) => [
      k,
      [
        v.frame.length ? `셸 템플릿 ${v.frame.join(" · ")}` : "",
        v.page.length ? `페이지 템플릿 ${v.page.join(" · ")}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    ])
  )
})()
/** 템플릿 선택(docs/templates.md 템플릿 선택 한 줄) — 메시지 끝에 붙인다 */
export const TEMPLATE_GUIDE =
  "여러 객체면 ListPage, 한 객체면 DetailPage, 입력이면 FormPage, 패널 여럿이면 OverviewPage, 목록 옆 상세면 ListDetailPage, 문서 + 패널이면 DocumentPage, 셸 밖 한 가지 일이면 FocusPage"

/** 런타임 ICU 날짜 · 시각 글 대신 쓸 것(CLDR 49가 서버 · 브라우저 글을 서로 다르게 만들었다) */
export const DATE_REPLACES =
  "dateText · dateRangeText · dateTimeText · timeText(kriedombu-ui)"

/** 억제 주석(Builder.io 「에이전트는 eslint-disable · as any · 테스트 지우기로 검사를 피한다」) */
export const SUPPRESSION =
  /eslint-disable(?:-next-line|-line)?|@ts-ignore|@ts-expect-error|@ts-nocheck|stylelint-disable(?:-next-line|-line)?/g

/**
 * 억제 주석 — 정상 예외 한 위치에 이유와 함께 단다(보고서 2단계 「정상 예외에 쓸 억제 주석과 그것을 세는 장부」).
 * 형식: 주석 안 `kui-allow 규칙이름: 이유` — 같은 줄 또는 바로 윗줄. 규칙이름은 린트 규칙(no-hand-surface …) 또는 overrides(bin check).
 * 이유가 없으면 억제가 아니다(no-suppression이 잡는다). 장부: `kriedombu-ui check`가 모두 세어 보인다
 */
export const ESCAPE = /kui-allow\s+([\w-]+)\s*(?::\s*(\S[^\n]*?))?\s*(?:\*\/|$)/

// ── Tailwind 코드 예 ──
const PALETTE =
  "slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const COLOR_PREFIX =
  "bg|text|border(?:-[xytrblse])?|ring-offset|ring|inset-ring|outline|fill|stroke|decoration|divide|placeholder|caret|accent|shadow|inset-shadow|from|via|to"
/** 하드코딩 색 값(hex · rgb() · hsl() · oklch() · lab() …) */
export const RAW_COLOR_IN =
  /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lch|lab|hwb)\(/
const TW_PALETTE_RE = new RegExp(
  `^(?:${COLOR_PREFIX})-(?:(?:${PALETTE})-\\d{2,3}|white|black)(?:/\\S+)?$`
)
const TW_ARBITRARY_COLOR_RE = new RegExp(
  `^(?:${COLOR_PREFIX})-\\[(.+)\\](?:/\\S+)?$`
)
/** 이름 색(인라인 style · SVG 속성) */
export const NAMED_COLORS =
  /^(?:white|black|red|green|blue|gray|grey|yellow|orange|purple|pink|silver|navy|maroon|teal|olive|lime|aqua|fuchsia|brown|gold|ivory|beige)$/i
/** 인라인 style에서 색을 받는 속성 */
export const STYLE_COLOR_PROPS =
  /^(color|background|backgroundColor|borderColor|border(?:Top|Right|Bottom|Left)(?:Color)?|border|outline|outlineColor|fill|stroke|boxShadow|textShadow|caretColor|accentColor|textDecorationColor|columnRuleColor|stopColor)$/
/** SVG 색 속성 */
export const SVG_COLOR_ATTRS: readonly string[] = [
  "fill",
  "stroke",
  "color",
  "stopColor",
  "floodColor",
  "lightingColor",
]

/** 변형 접두(`md:` · `hover:` · `[&>a]:`)와 `!`를 떼고 유틸리티만 — 괄호 안의 `:`는 자르지 않는다 */
export function utilityOf(token: string): string {
  let depth = 0
  let cut = 0
  for (let i = 0; i < token.length; i++) {
    const c = token[i]
    if (c === "[" || c === "(") depth++
    else if (c === "]" || c === ")") depth--
    else if (c === ":" && depth === 0) cut = i + 1
  }
  return token
    .slice(cut)
    .replace(/^!|!$/g, "")
    .replace(/^-(?=[a-z])/, "")
}
/** 글 한 조각 → 코드 예들 */
export const tokensOf = (s: string): string[] => s.split(/\s+/).filter(Boolean)

/** rounded 코드 예 → 값(`DEFAULT` · `lg` · `full` · `(--card-radius)` · `[6px]`) — radius 방향은 뗀다 · rounded가 아니면 null */
export function radiusOf(util: string): string | null {
  const m = util.match(
    /^rounded(?:-(?:tl|tr|br|bl|ss|se|es|ee|t|r|b|l|s|e))?(?:-(.+))?$/
  )
  if (!m) return null
  return m[1] ?? "DEFAULT"
}
const isPadding = (u: string) => /^p[xytrblse]?-./.test(u)
/** 테두리 너비 — border(-방향)(-너비) · ring(-너비) · inset-ring(-너비). 너비 0(border-0 · ring-0)은 테두리가 없다.
 *  ring은 box-shadow로 그리는 테두리라 카드 테두리와 같다(직접 만든 카드 `shadow-surface ring-1`을 놓친 적이 있다) */
const isBorderWidth = (u: string) => {
  const m = u.match(
    /^(?:border(?:-[xytrblse])?|ring|inset-ring)(?:-(\d+(?:\.\d+)?|\[[^\]]*px\]|\(length:[^)]*\)))?$/
  )
  return !!m && !/^0(?:\.0+)?$|^\[0px\]$/.test(m[1] ?? "")
}
/** 그림자 — shadow · inset-shadow 뒤 이름이 테마 그림자 이름(shadows — kui-names.json · HeroUI 테마 surface · field · overlay)이면 그림자, 아니면
 *  색(역할 · 팔레트 · 낱말 색 · 색 임의 값)이 아니고 none이 아닐 때 그림자. Tailwind 4는 `shadow-이름`을 테마 --shadow-이름이 있으면 그림자로 먼저 읽는다 —
 *  색 역할과 이름이 겹쳐도(surface) 그림자다. 크기 이름(sm · lg …) 닫은 목록은 웹 직접 만든 카드 `bg-surface p-5 shadow-surface`를 놓쳤다 */
const isShadow = (
  u: string,
  roles: ReadonlySet<string>,
  shadows: ReadonlySet<string>
) => {
  const m = u.match(/^(?:inset-)?shadow(?:-(.+))?$/)
  if (!m) return false
  const v = (m[1] ?? "").replace(/\/\S+$/, "")
  if (!v || shadows.has(v)) return true
  if (v === "none" || v === "0") return false
  if (/^(?:transparent|current|inherit|white|black)$/.test(v)) return false
  if (roles.has(v) || TW_PALETTE_RE.test(`shadow-${v}`)) return false
  if (/^\(color:/.test(v)) return false
  const a = v.match(/^\[(.+)\]$/)
  if (a && (RAW_COLOR_IN.test(a[1]) || /^color:/.test(a[1]))) return false
  return true
}
/** 패널 바탕 — 서피스 역할 배경(bg-surface · bg-surface-secondary · bg-surface-tertiary · bg-panel · bg-(--panel…) · bg-(--surface…) · bg-[var(--panel…)] ·
 *  bg-[var(--surface…)]). Panel · 카드가 그리는 바탕이라, 둥근 radius + 여백과 함께면 테두리 없이도 직접 만든 패널이다(웹 d-l3
 *  `rounded-(--card-radius) bg-surface` · `rounded-(--panel-radius) bg-(--panel)`이 채움으로 넘어감) */
export const SURFACE_FILL =
  /^bg-(?:(?:surface(?:-secondary|-tertiary)?|panel)(?:\/\S+)?|\(--(?:surface|panel)[\w-]*\)(?:\/\S+)?|\[var\(--(?:surface|panel)[\w-]*\)\](?:\/\S+)?)$/
const isFill = (u: string, roles: ReadonlySet<string>) => {
  const m = u.match(/^bg-([a-z][\w-]*)(?:\/\S+)?$/)
  if (!m) return u.startsWith("bg-[") || u.startsWith("bg-(")
  return roles.has(m[1]) || TW_PALETTE_RE.test(u)
}

export type SurfaceKind = "카드" | "필" | "패널" | "채움"
/** 클래스 목록 → 서피스 판정(roles: 색 역할 이름 · shadows: 테마 그림자 이름 — 둘 다 kui-names.json). 카드: rounded(none 아님) + (border · ring 너비 또는 shadow) + 안쪽 여백 · 필: 그 가운데 radius가 rounded-full뿐 ·
 *  패널: 테두리 · 그림자 없이 rounded(rounded-full뿐은 아님) + 패널 바탕(SURFACE_FILL) + 여백 · 채움: 테두리 · 그림자 없이 rounded + 그 밖의 배경색 + 여백 */
export function surfaceOf(
  classes: readonly string[],
  roles: ReadonlySet<string> = new Set(),
  shadows: ReadonlySet<string> = new Set()
): { kind: SurfaceKind; radii: string[] } | null {
  const u = classes.map(utilityOf)
  const radii = u
    .map(radiusOf)
    .filter((r): r is string => r !== null && r !== "none")
  if (!radii.length || !u.some(isPadding)) return null
  if (u.some(isBorderWidth) || u.some((x) => isShadow(x, roles, shadows)))
    return {
      kind: radii.includes("full") && radii.length === 1 ? "필" : "카드",
      radii,
    }
  if (
    !(radii.includes("full") && radii.length === 1) &&
    u.some((x) => SURFACE_FILL.test(x))
  )
    return { kind: "패널", radii }
  if (u.some((x) => isFill(x, roles))) return { kind: "채움", radii }
  return null
}

/** 코드 예 하나가 테마 밖 색이면 종류(팔레트 · 임의 값) */
export function offThemeClass(token: string): "팔레트" | "임의 값" | null {
  const u = utilityOf(token)
  if (TW_PALETTE_RE.test(u)) return "팔레트"
  const a = u.match(TW_ARBITRARY_COLOR_RE)
  if (a && RAW_COLOR_IN.test(a[1])) return "임의 값"
  return null
}
/** 임의 너비 — w · min-w · max-w · size의 [값] · 그리드 열 grid-cols-[값](열 너비). var(…)로 토큰을 참조하는 것은 따로(토큰) */
export function arbitraryWidthOf(token: string): "토큰" | "하드코딩 값" | null {
  const u = utilityOf(token)
  const m = u.match(/^(?:min-w|max-w|w|size|grid-cols)-\[(.+)\]$/)
  if (!m) return null
  return /^(?:var\(|--)/.test(m[1]) ? "토큰" : "하드코딩 값"
}
/** 하드코딩 글자 크기 — text-xs … text-9xl · text-[13px] · text-[1.1rem] · 함수 형식 text-[clamp(…)] · text-[calc(…)] · text-[length:min(…)](숫자 + 단위만 보던 구멍) ·
 *  text-(length:--앱-변수). 타이포그래피 스케일을 참조하는 text-(length:--kui-t) · text-[length:var(--kui-b)]는 아님 */
export function rawFontSizeOf(token: string): string | null {
  const u = utilityOf(token)
  if (/^text-(?:xs|sm|base|lg|xl|[2-9]xl)(?:\/\S+)?$/.test(u)) return u
  const a = u.match(/^text-\[(?:length:)?(.+)\](?:\/\S+)?$/)
  if (
    a &&
    (/^-?\d*\.?\d+(?:px|r?em|pt|vw|vh|%|ch|ex)$/.test(a[1]) ||
      /^(?:clamp|calc|min|max)\(/.test(a[1]))
  )
    return u
  const v = u.match(/^text-\(length:([^)]+)\)/)
  if (v && !/^--kui-/.test(v[1])) return u
  return null
}
/** 하드코딩 줄 높이 · 자간 — leading-* · tracking-*(이름 · 숫자 · 임의 값 · 앱 변수). kui 토큰을 참조하는 값(leading-(--kui-t-lh) · tracking-[var(--kui-…)])은 아님 —
 *  줄 높이는 타이포그래피 스케일의 짝이다(tokens: --kui-*-lh — 사용하는 앱 leading-[1.18] · tracking-tight가 린트 밖이던 구멍) */
export function rawLineStepOf(token: string): "줄 높이" | "자간" | null {
  const u = utilityOf(token)
  const m = u.match(/^(leading|tracking)-(.+)$/)
  if (!m) return null
  if (/^(?:\(--kui-|\[var\(--kui-|\[--kui-)/.test(m[2])) return null
  return m[1] === "leading" ? "줄 높이" : "자간"
}
/** 직접 만든 그리드 — 네이티브 요소의 열 수 class grid-cols-N(변형 접두 포함). 임의 값 grid-cols-[…]는 임의 너비(arbitraryWidthOf)가 본다 */
export const handGridOf = (token: string): boolean =>
  /^grid-cols-\d+$/.test(utilityOf(token))
/** 직접 만든 sticky — position: sticky class(변형 접두 포함) */
export const handStickyOf = (token: string): boolean =>
  utilityOf(token) === "sticky"
/** 직접 만든 링크 스타일 — TextLink가 그리는 것(링크 역할 색 · 밑줄)을 class로 흉내 냄 */
export function handLinkOf(token: string): string | null {
  const u = utilityOf(token)
  return /^(?:text-link(?:\/\S+)?|underline)$/.test(u) ? u : null
}

/** 변형 접두와 `!`만 뗀 유틸리티 — 음수 접두(`-top-6`)는 남긴다(utilityOf는 뗀다) */
function rawUtilityOf(token: string): string {
  let depth = 0
  let cut = 0
  for (let i = 0; i < token.length; i++) {
    const c = token[i]
    if (c === "[" || c === "(") depth++
    else if (c === "]" || c === ")") depth--
    else if (c === ":" && depth === 0) cut = i + 1
  }
  return token.slice(cut).replace(/^!|!$/g, "")
}
/** 직접 만든 진행 바의 템플릿 — overflow-hidden(clip) + rounded-full + 낮은 높이(h-px … h-3 · h-[12px 이하]) 셋이 함께면 그 코드 예들(
 *  웹 d-l3 `h-1.5 overflow-hidden rounded-full` 안 자식 style.width %). 셋 가운데 하나라도 없으면 null */
export function meterTrackOf(classes: readonly string[]): string[] | null {
  const u = classes.map(utilityOf)
  const clip = u.find((x) => /^overflow-(?:hidden|clip)$/.test(x))
  const full = u.find((x) => x === "rounded-full")
  const low = u.find((x) => {
    if (/^h-(?:px|0\.5|1|1\.5|2|2\.5|3)$/.test(x)) return true
    const m = x.match(/^h-\[(\d*\.?\d+)(px|rem)\]$/)
    return !!m && Number(m[1]) * (m[2] === "rem" ? 16 : 1) <= 12
  })
  return clip && full && low ? [low, clip, full] : null
}
/** 음수 위치 — 상자를 부모 밖으로 내미는 코드 예(-top-N · -left-N · -right-N · -bottom-N · -inset-N · -inset-x/y-N · -start/-end-N · -translate-x/y-N ·
 *  임의 음수 값 top-[-…] · translate-y-[-…]). 가운데 맞춤 관용(-translate-x/y-1/2)은 밖으로 내밀지 않아 뺀다 */
export function negativeOffsetOf(token: string): string | null {
  const u = rawUtilityOf(token)
  if (/^-translate-[xy]-1\/2$/.test(u)) return null
  if (
    /^-(?:top|right|bottom|left|inset(?:-[xy])?|start|end|translate-[xy])-\S/.test(
      u
    ) ||
    /^(?:top|right|bottom|left|inset(?:-[xy])?|start|end|translate-[xy])-\[-/.test(
      u
    )
  )
    return u
  return null
}
/** 이름이 그림 컴포넌트인가 — Photo · 이름이 Photo로 끝나는 앱 컴포넌트(CoverPhoto …) */
export const isPhotoName = (name: string): boolean => /Photo$/.test(name)

/** 직접 만든 진행 바 대신 쓸 것(컴포지션 필드 replaces.hand 「진행 바」) */
export const METER_REPLACES = `${handReplaces("진행 바")} — 양 · 한도가 있는 값(사용량 · 지난 기간)은 Meter, 일의 진행(올리기 · 단계)은 ProgressBar(접근 가능한 이름 · 값 텍스트 · 채움 색은 컴포넌트가 — 라벨을 숨기려면 Meter hideLabel)`
/** 그림을 패널 밖으로 오버랩한 직접 만든 배치 대신 쓸 것 */
export const OVERLAP_REPLACES =
  "그림은 패널 안에 둡니다 — Panel 안 Row(시작 열에 Photo · 너비는 열이), 그림이 주인공인 카드는 ProductCard · LinkCard의 이미지 영역. 음수 위치로 패널 밖에 오버랩하면 패널의 여백 · radius · 쌓임을 시스템이 모릅니다"

/** 페이지 제목(네이티브 h1) 대신 쓸 것 — 템플릿이 h1 하나를 그린다(4.9 「main 하나 · h1 하나」) */
export const H1_REPLACES =
  '페이지 템플릿의 header.title(ListPage · DetailPage · FormPage · OverviewPage · ListDetailPage — 보이지 않는 제목은 header.isHidden · 상세 사이드 영역 맨 위 제목은 DetailPage headerAt="aside") · 가운데 한 페이지 FocusPage header.title(패널 안 맨 위) · 첫 화면 밴드 OverviewPage hero.title · DocumentPage bar.title'
/** 직접 만든 그리드 대신 쓸 것 */
export const GRID_REPLACES =
  '카드 줄은 CardGrid(열 수 · 카드 너비는 시스템 · 그림 비율 photoRatio · 카드 variant cardVariant · 그림 + 글 가로 카드 목록은 orientation="horizontal"), 열 나눔은 Columns · Split · SplitPane — 주 + 보조(2 : 1) 열은 Split aside(사이드 영역 320 · 256 — 비율 열은 두지 않음), 좁은 그림 + 글([11rem_1fr] 같은 왼쪽(시작) 좁은 열)은 Split aside asideAt="start"'
/** 직접 만든 sticky 대신 쓸 것 */
export const STICKY_REPLACES =
  "상세 · 폼 사이드 영역은 DetailPage · FormPage asideSticky, 상세 본문 열(사진 열)은 DetailPage mainSticky, 하단 고정 바는 StickyBar, 헤더는 셸 템플릿 SiteFrame · AdminFrame"
/** 직접 만든 링크 스타일 대신 쓸 것 */
export const LINK_REPLACES =
  "글 속 링크는 TextLink(색 · 밑줄 · 포커스 · 바깥 링크 표시는 컴포넌트가), 모양 없는 이동은 AppLink(class 없이), 버튼 스타일 이동은 ButtonLink"
/** 값을 제목에 넣은 패널 대신 쓸 것 */
export const STAT_REPLACES =
  "이름과 값 한 칸은 StatTiles(value에 글 값 · 단위는 unit), 이름-값 여럿은 DetailList"

/** 디스플레이 스케일을 앱이 바로 참조함 — --kui-display-* 토큰(클래스 · style 글 · 템플릿 글 어디든) · 패키지 클래스 kui-display-*. 닫힌 형식이라 쓰는 길은 템플릿 데이터뿐 */
export function displayStepOf(token: string): string | null {
  if (/--kui-display-/.test(token)) return token
  if (/^kui-display-/.test(utilityOf(token))) return token
  return null
}

/**
 * 창 · 드로어 — 겹침의 바깥으로만 세는 서피스(렌더 검사 「서피스 안 서피스」 · CSS 서피스 컨텍스트). 창 radius는 카드 radius와 다른 단계라
 * 「서피스 radius 값」에는 넣지 않는다. 안에 둔 패널 · 빈 화면 · 오류 덩어리는 스스로 평평해지고 겹침은 경고 — 안쪽은 섹션 제목 · Stack으로
 * (Polaris s-modal 「Replace Modal.Section with semantic content」 · 겹친 s-section은 제 테두리 없음). 얼럿 · 오류 요약은 창이 품는 것이라 허용 짝(NESTING_ALLOWED_PAIRS · Primer Dialog 안 Banner)
 */
export const OVERLAY_SURFACES: readonly string[] = [
  "BottomSheet",
  "ConfirmDialog",
  "Drawer",
  "FormDialog",
]

/** 계약 컴포넌트 이름 → 서피스 컴포넌트(이름 패턴 · NOT_SURFACE가 늘 아님인 것 뺌) */
export const surfacesOf = (components: Iterable<string>): string[] =>
  [...components]
    .filter((n) => SURFACE_SUFFIX.test(n) && NOT_SURFACE[n] !== true)
    .sort()

/** 컴포넌트 이름 → 루트 슬롯 이름(data-slot) — 컴포넌트가 domProps(…, "이름")에 주는 형식(PascalCase → kebab-case) */
export function slotOf(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()
}

/** 서피스 컴포넌트인가 — 글 속성(JSX `variant="page"` · DOM data-variant)으로 NOT_SURFACE를 가른다 */
export function isSurfacePart(
  name: string,
  surfaces: ReadonlySet<string>,
  attrs: Readonly<Record<string, string>> = {}
): boolean {
  if (!surfaces.has(name)) return false
  const not = NOT_SURFACE[name]
  if (!not) return true
  if (not === true) return false
  return !Object.entries(not).every(([k, v]) => attrs[k] === v)
}

/** HeroUI 이름 → 대신 쓸 것 글 */
export function replacementOf(
  name: string,
  components: ReadonlySet<string>
): string {
  const r = REPLACES[name]
  if (r) return r.join(" · ")
  if (components.has(name)) return name
  return "kriedombu-ui 컴포넌트 목록(/parts)에서 같은 일을 하는 컴포넌트"
}
