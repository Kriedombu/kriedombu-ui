// 조립 판정 자료(액션플랜 D10 ② · ⑥) — 린트 규칙(kriedombu-ui/eslint) · 렌더 검사(kriedombu-ui/testing) · bin `check` · 조립 측정기
// (scripts/measure-assembly.mjs)가 「표면 · 대체 부품 · 테마 역할」을 이 한 곳에서 읽는다. 보고서 「에이전트 화면 조립 안정화」 5단계:
// 「이 필드는 2단계 검사가 읽는 같은 자료여야 한다. 그래야 말과 검사가 어긋나지 않는다」. D10 ⑤ 부품 매니페스트가 생기면
// REPLACES(replaces) · NOT_SURFACE · NESTING_ALLOWED(allowedIn)는 그 매니페스트에서 만든다 — 그때까지 손으로 적는 곳은 여기 하나다.
// 이름 · 역할 · 자리(kui-names.json)는 계약 · 부품 원본에서 만든다(pnpm lint-data · 검사 --check). 이 파일은 그 JSON을 부르지 않는다(만드는 쪽이 이 파일을 부른다)
//
// Tailwind 토막 판정은 레퍼런스의 꼴을 따른다: 손으로 만든 카드 = rounded + border + p 조합(React Doctor no-nested-card-surface) ·
// 날 색(no-raw-colors) · 임의 값(no-arbitrary-values — 여기서는 폭만 · 두 이름의 출처는 docs/권고-기록.md D10 ②) · kui 부품 덧칠(eslint-plugin-react forbid-component-props)

/** kui 표면 부품 = 계약 부품 이름이 이 꼴로 끝나는 것(목록 · 묶음 · 격자는 끝말이 달라 빠진다 — CardGrid · LineCardList · AlertList · AlertActions) */
export const SURFACE_SUFFIX =
  /(Panel|Card|Alert|Banner|EmptyState|ErrorState|ErrorSummary|StatTiles|LinkTiles|EditableSection)$/

/**
 * 이름은 표면 꼴이지만 표면을 그리지 않는 경우 — components/styles CSS로 확인(2026-12-03).
 * true면 늘, 객체면 그 속성 값일 때(JSX 글 속성 · DOM의 data-속성 이름이 같다 — variant → data-variant)
 *   AsidePanel: `.kui-aside`는 세로 쌓기 칸(테두리 · 바탕 없음) · ErrorState variant="page": 가운데 한 장 · EmptyState variant="line": 테두리 · 여백 0
 */
export const NOT_SURFACE: Readonly<
  Record<string, true | Readonly<Record<string, string>>>
> = {
  AsidePanel: true,
  ErrorState: { variant: "page" },
  EmptyState: { variant: "line" },
}

/** kui가 일부러 겹쳐 그리는 표면 짝(바깥 › 안쪽 data-slot) — 렌더 검사가 세지 않는다. 비어 있으면 모든 겹침이 위반(보고서 「표면 부품 안의 표면 부품 0개」) */
export const NESTING_ALLOWED: readonly string[] = []

/** 모양이 없는 부품 — 앱의 요소를 그대로 그리므로 className · style은 앱 요소의 것(70:22 100 「견본 화면 없는 동작」) */
export const PLAIN_PARTS: readonly string[] = ["AppLink"]

/** 손 표면 판정에서 빼는 날 요소 — 입력 · 단추는 표면이 아니라 손으로 만든 컨트롤(조립 측정기 참고 줄로 따로 센다) */
export const CONTROL_TAGS: readonly string[] = [
  "button",
  "select",
  "input",
  "textarea",
  "option",
]
/** HeroUI에서 표면을 그리는 것(중첩 판정) */
export const HEROUI_SURFACE: readonly string[] = ["Card", "Alert", "Surface"]
/** HeroUI 가운데 kui에 대응 부품이 있는 표면 · 칩(직접 만든 부품의 마크업 판정) */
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
 * 없는 이름은 「같은 이름이 kriedombu-ui에 있으면 그것 · 없으면 부품 목록」으로 안내한다
 */
export const REPLACES: Readonly<Record<string, readonly string[]>> = {
  Card: ["Panel", "LinkCard", "ProductCard", "LineCard"],
  Surface: ["Panel"],
  Alert: ["Alert", "Banner", "BusyNote"],
  Chip: ["Tag", "StatusBadge", "FilterChips"],
  Badge: ["CountBadge", "StatusBadge"],
  Tag: ["Tag"],
  EmptyState: ["EmptyState"],
  Button: ["Button", "IconButton"],
  buttonVariants: ["ButtonLink", "Button"],
  Link: ["TextLink", "AppLink", "ButtonLink"],
  Pagination: ["Pagination", "PrevNext"],
  Spinner: ["BusyMark", "BusyNote"],
  Skeleton: ["Skeleton", "SkeletonGroup"],
  Disclosure: ["Disclosure", "DisclosureGroup"],
  Accordion: ["DisclosureGroup"],
  Drawer: ["Drawer", "BottomSheet", "FilterDrawer"],
  Modal: ["FormDialog", "ConfirmDialog"],
  AlertDialog: ["ConfirmDialog"],
  useOverlayState: ["Drawer", "FormDialog", "ConfirmDialog"],
  Input: ["Field"],
  TextField: ["Field"],
  TextArea: ["TextArea"],
  Select: ["Select"],
  ListBox: ["Select", "MultiSelect"],
  ComboBox: ["ComboBox"],
  Autocomplete: ["ComboBox"],
  Checkbox: ["Checkbox"],
  CheckboxGroup: ["CheckboxGroup"],
  RadioGroup: ["RadioGroup"],
  Switch: ["Switch"],
  Slider: ["Slider"],
  Tabs: ["Tabs", "StatusTabs"],
  Tooltip: ["Tooltip"],
  Popover: ["Popover"],
  Dropdown: ["Menu", "RowMenu"],
  Breadcrumbs: ["Breadcrumb"],
  Avatar: ["Avatar"],
  Kbd: ["Kbd"],
  Meter: ["Meter"],
  ProgressBar: ["ProgressBar"],
  Separator: ["Divider"],
  Table: ["DataTable"],
  DateField: ["DateField"],
  TimeField: ["TimeField"],
  SearchField: ["SearchField"],
  NumberField: ["QuantityField", "AmountInput"],
  InputOTP: ["OTPField"],
  ToggleButton: ["ToggleButton"],
  ScrollShadow: ["ScrollShadow"],
  Toast: ["Toaster"],
}

/** 직접 만든 부품의 이름 판정 — [갈래, 이름 꼴, kui 대응 부품] */
export const PART_CATEGORIES: readonly (readonly [string, RegExp, string])[] = [
  [
    "카드",
    /(Card|Cards|Tile|Tiles)$/,
    "LinkCard · LineCard · ProductCard · ChoiceCard · LinkTiles",
  ],
  [
    "표면",
    /(Panel|Surface|Box)$/,
    "Panel · SummaryPanel · AsidePanel · ListPanel",
  ],
  [
    "칩",
    /(Chip|Chips|Badge|Badges|Tag|Tags|Pill)$/,
    "Tag · StatusBadge · CountBadge · FilterChips",
  ],
  ["통계 칸", /(Stat|Stats|Metric|Metrics|Kpi|Kpis)$/, "StatTiles"],
  [
    "안내",
    /(Alert|Notice|Banner|Callout|Empty|EmptyState|ErrorState|Hint|Note|Message)$/,
    "Alert · Banner · EmptyState · ErrorState · BusyNote",
  ],
]

/** 손 표면 갈래 → 대신 쓸 kui 부품(린트 메시지) */
export const SURFACE_REPLACES = {
  카드: "Panel · LinkCard · ProductCard · LineCard · SummaryPanel(카드 꼴) · Alert · Banner(안내)",
  알약: "Tag · StatusBadge · CountBadge · FilterChips",
} as const

/** 날 글자 크기 class 대신 쓸 것 — D14에서 Text · Heading이 생기면 이 글만 바꾼다(결정 후보 · 사용자 2026-12-03 승인 「날 글자 크기 class를 잡아 대신 쓸 것을 알리는 규칙」) */
export const FONT_SIZE_REPLACES =
  "페이지 머리 PageHead · 절 머리 SectionHead · 긴 글 Prose — 그 밖의 글은 글 크기 단계 var(--kui-t) · var(--kui-s) · var(--kui-b) · var(--kui-x)(밀도마다 값이 바뀐다)"

/** 폭 대신 쓸 것 */
export const WIDTH_REPLACES =
  "틀의 열거형(ListPage · DetailPage · FormPage · OverviewPage width · FocusPage · DocumentPage — D10 ④) · 배치 컴포넌트의 열거형 — Columns · Split · SplitPane · CardGrid · Stack · Row"

/** 템플릿 밖 페이지 뼈대(D10 ④ — Primer PageLayout · Polaris s-page) — 뼈대 요소 · 부품 → 대신 쓸 틀. 틀 안에서만 그린다 */
export const PAGE_SKELETON: Readonly<Record<string, string>> = {
  main: "셸 틀 SiteFrame · AdminFrame · PlainFrame(main 하나 · id=main은 틀이 그립니다)",
  Shell: "셸 틀 SiteFrame(웹) · AdminFrame(어드민)",
  StickyHeader: "셸 틀 SiteFrame(brand · nav · tools · footer)",
  SideNavRoot: "셸 틀 AdminFrame(brand · nav · user · crumbs)",
  "SideNav.Root": "셸 틀 AdminFrame(brand · nav · user · crumbs)",
  SideNav:
    "셸 틀 AdminFrame(Root 없이 쓴 SideNav는 스스로 뿌리가 되는 옆 막대 셸)",
  Container:
    "페이지 틀 ListPage · DetailPage · FormPage · OverviewPage의 width(page · wide · full)",
  PageHead:
    "페이지 틀의 header(title · description · meta · badge · back)와 primaryAction · secondaryActions",
}
/** 틀 선택(README 「템플릿 선택 안내」 한 줄) — 메시지 끝에 붙인다 */
export const TEMPLATE_GUIDE =
  "여러 객체면 ListPage, 한 객체면 DetailPage, 입력이면 FormPage, 판 여럿이면 OverviewPage, 목록 옆 상세면 ListDetailPage, 문서 + 패널이면 DocumentPage, 셸 밖 한 가지 일이면 FocusPage"

/** 런타임 ICU 날짜 · 시각 글 대신 쓸 것(결정 121 — CLDR 49가 서버 · 브라우저 글을 갈랐다) */
export const DATE_REPLACES = "dateText · dateRangeText · timeText(kriedombu-ui)"

/** 억제 주석(Builder.io 「에이전트는 eslint-disable · as any · 시험 지우기로 검사를 피한다」) */
export const SUPPRESSION =
  /eslint-disable(?:-next-line|-line)?|@ts-ignore|@ts-expect-error|@ts-nocheck|stylelint-disable(?:-next-line|-line)?/g

/**
 * 탈출 표기 — 정상 예외 한 자리에 이유와 함께 단다(보고서 2단계 「정상 예외에 쓸 탈출 표기와 그것을 세는 장부」).
 * 꼴: 주석 안 `kui-allow 규칙이름: 이유` — 같은 줄 또는 바로 윗줄. 규칙이름은 린트 규칙(no-hand-surface …) 또는 overrides(bin check).
 * 이유가 없으면 탈출이 아니다(no-suppression이 잡는다). 장부: `kriedombu-ui check`가 모두 세어 보인다
 */
export const ESCAPE = /kui-allow\s+([\w-]+)\s*(?::\s*(\S[^\n]*?))?\s*(?:\*\/|$)/

// ── Tailwind 토막 ──
const PALETTE =
  "slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const COLOR_PREFIX =
  "bg|text|border(?:-[xytrblse])?|ring-offset|ring|inset-ring|outline|fill|stroke|decoration|divide|placeholder|caret|accent|shadow|inset-shadow|from|via|to"
/** 날 색 값(hex · rgb() · hsl() · oklch() · lab() …) */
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
/** 글 한 조각 → 토막들 */
export const tokensOf = (s: string): string[] => s.split(/\s+/).filter(Boolean)

/** rounded 토막 → 값(`DEFAULT` · `lg` · `full` · `(--card-radius)` · `[6px]`) — 모서리 방향은 뗀다 · rounded가 아니면 null */
export function radiusOf(util: string): string | null {
  const m = util.match(
    /^rounded(?:-(?:tl|tr|br|bl|ss|se|es|ee|t|r|b|l|s|e))?(?:-(.+))?$/
  )
  if (!m) return null
  return m[1] ?? "DEFAULT"
}
const isPadding = (u: string) => /^p[xytrblse]?-./.test(u)
const isBorderWidth = (u: string) =>
  /^border(?:-[xytrblse])?(?:-(?:\d+(?:\.\d+)?|\[[^\]]*px\]|\(length:[^)]*\)))?$/.test(
    u
  )
const isShadow = (u: string) =>
  /^shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl|inner|\(--[^)]+\)|\[[^\]]+\]))?$/.test(
    u
  )
const isFill = (u: string, roles: ReadonlySet<string>) => {
  const m = u.match(/^bg-([a-z][\w-]*)(?:\/\S+)?$/)
  if (!m) return u.startsWith("bg-[") || u.startsWith("bg-(")
  return roles.has(m[1]) || TW_PALETTE_RE.test(u)
}

export type SurfaceKind = "카드" | "알약" | "채움"
/** 클래스 묶음 → 표면 판정. 카드: rounded(none 아님) + (border 폭 또는 shadow) + 안쪽 여백 · 알약: 그 가운데 모서리가 rounded-full뿐 · 채움: 테두리 · 그림자 없이 rounded + 바탕색 + 여백 */
export function surfaceOf(
  classes: readonly string[],
  roles: ReadonlySet<string> = new Set()
): { kind: SurfaceKind; radii: string[] } | null {
  const u = classes.map(utilityOf)
  const radii = u
    .map(radiusOf)
    .filter((r): r is string => r !== null && r !== "none")
  if (!radii.length || !u.some(isPadding)) return null
  if (u.some(isBorderWidth) || u.some(isShadow))
    return {
      kind: radii.includes("full") && radii.length === 1 ? "알약" : "카드",
      radii,
    }
  if (u.some((x) => isFill(x, roles))) return { kind: "채움", radii }
  return null
}

/** 토막 하나가 테마 밖 색이면 갈래(팔레트 · 임의 값) */
export function offThemeClass(token: string): "팔레트" | "임의 값" | null {
  const u = utilityOf(token)
  if (TW_PALETTE_RE.test(u)) return "팔레트"
  const a = u.match(TW_ARBITRARY_COLOR_RE)
  if (a && RAW_COLOR_IN.test(a[1])) return "임의 값"
  return null
}
/** 임의 폭 — w · min-w · max-w · size의 [값]. var(…)로 토큰을 부르는 것은 따로(토큰) */
export function arbitraryWidthOf(token: string): "토큰" | "날 값" | null {
  const u = utilityOf(token)
  const m = u.match(/^(?:min-w|max-w|w|size)-\[(.+)\]$/)
  if (!m) return null
  return /^(?:var\(|--)/.test(m[1]) ? "토큰" : "날 값"
}
/** 날 글자 크기 — text-xs … text-9xl · text-[13px] · text-[1.1rem] · text-(length:--앱-변수). 글 크기 단계를 부르는 text-(length:--kui-t) · text-[length:var(--kui-b)]는 아님 */
export function rawFontSizeOf(token: string): string | null {
  const u = utilityOf(token)
  if (/^text-(?:xs|sm|base|lg|xl|[2-9]xl)(?:\/\S+)?$/.test(u)) return u
  const a = u.match(/^text-\[(?:length:)?([^\]]+)\](?:\/\S+)?$/)
  if (a && /^-?\d*\.?\d+(?:px|r?em|pt|vw|vh|%|ch|ex)$/.test(a[1])) return u
  const v = u.match(/^text-\(length:([^)]+)\)/)
  if (v && !/^--kui-/.test(v[1])) return u
  return null
}

/** 계약 부품 이름 → 표면 부품(이름 꼴 · NOT_SURFACE가 늘 아님인 것 뺌) */
export const surfacesOf = (components: Iterable<string>): string[] =>
  [...components]
    .filter((n) => SURFACE_SUFFIX.test(n) && NOT_SURFACE[n] !== true)
    .sort()

/** 부품 이름 → 뿌리 자리 이름(data-slot) — 부품이 domProps(…, "이름")에 주는 꼴(PascalCase → kebab-case) */
export const slotOf = (name: string): string =>
  name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()

/** 표면 부품인가 — 글 속성(JSX `variant="page"` · DOM data-variant)으로 NOT_SURFACE를 가른다 */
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
  return "kriedombu-ui 부품 목록(/parts)에서 같은 일을 하는 부품"
}
