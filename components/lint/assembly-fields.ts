// 조립 필드(액션플랜 D10 ⑤ · 보고서 「에이전트 화면 조립 안정화」 5단계) — 손으로 적는 곳은 여기 하나다.
// 표준(Storybook 매니페스트 · Custom Elements Manifest)에 없는 조립 규칙을 부품마다 필드로 둔다:
//   replaces       이 부품이 대신하는 것 — HeroUI 이름(린트 no-heroui-import) · 손으로 만든 꼴(린트 no-hand-surface · 측정기 갈래) · 틀 밖 페이지 뼈대(린트 no-page-skeleton)
//   allowedIn      놓일 수 있는 자리 — kui 부품 이름 · 무리(@frame …). 「@templates」는 패키지 틀 안에서만(앱 코드가 그리지 않음 — no-page-skeleton)
//   mustNotContain 안에 두지 않는 것 — kui 부품 이름 · 무리. 표면 부품의 「@surface」는 이름 꼴에서 저절로 붙는다(아래 SURFACE는 assembly.ts)
//   notSurface     이름은 표면 꼴이지만 상자를 그리지 않음(true 늘 · 객체면 그 속성 값일 때 — JSX 속성 · DOM data-속성 이름이 같다)
//   plain          모양 없는 부품 — className · style은 앱 요소의 것(no-restyle · overrides가 넘김)
//   template       틀 갈래(셸 frame · 페이지 page) — 무리 @frame · @page의 원소
//   slot           뿌리 자리 이름(data-slot)이 이름에서 만든 꼴(slotOf)과 다를 때 — 렌더 검사가 DOM에서 부품을 찾는 이름
// 이 자료를 읽는 곳(같은 자료 — 보고서 「그 필드를 린트 · DOM 검사 · 에이전트 매니페스트가 함께 읽게」):
//   린트 규칙(rules.ts — assembly.ts가 이 자료에서 만든 REPLACES · SURFACE_REPLACES · PAGE_SKELETON · PLAIN_PARTS) ·
//   렌더 검사(components/testing — kui-names.json의 placement · surfaces · notSurface) · 조립 측정기(scripts/measure-assembly.mjs) ·
//   부품 매니페스트(scripts/manifest.mjs → components/manifest/). 이름이 계약에 있는지 · 매니페스트가 같은지는 pnpm check:manifest
// 순서: 같은 HeroUI 이름을 대신하는 부품이 여럿이면 이 표에 적힌 순서가 안내 순서다(앞이 먼저 권하는 것)

/** 손으로 만든 꼴의 갈래 — 측정기 PART_CATEGORIES(이름 꼴)와 린트 손 표면 안내가 같은 갈래를 쓴다 */
export type HandKind = "카드" | "표면" | "칩" | "통계 칸" | "안내"

export type AssemblyField = {
  replaces?: {
    heroui?: readonly string[]
    hand?: readonly HandKind[]
    skeleton?: readonly string[]
  }
  allowedIn?: readonly string[]
  mustNotContain?: readonly string[]
  notSurface?: true | Readonly<Record<string, string>>
  plain?: true
  template?: "frame" | "page"
  slot?: string
}

/** 무리 — 매니페스트 · 렌더 검사가 원소로 편다 */
export const GROUPS: Readonly<Record<string, string>> = {
  "@surface":
    "표면 부품 — 이름이 Panel · Card · Alert · Banner · EmptyState · ErrorState · ErrorSummary · StatTiles · LinkTiles · EditableSection로 끝나는 것(notSurface가 늘인 것 뺌)",
  "@frame": "셸 틀(앱 레이아웃에 하나)",
  "@page": "페이지 틀(화면마다 하나)",
  "@templates":
    "패키지 틀 안에서만 — 앱 코드가 그리지 않는다(린트 no-page-skeleton)",
}

const PAGE_IN = { allowedIn: ["@frame"], mustNotContain: ["@page"] } as const
const SKELETON_PART = { allowedIn: ["@templates"] } as const

export const ASSEMBLY_FIELDS: Readonly<Record<string, AssemblyField>> = {
  // ── 표면 · 카드 ──
  Panel: { replaces: { heroui: ["Card", "Surface"], hand: ["표면"] } },
  SummaryPanel: { replaces: { hand: ["표면"] } },
  AsidePanel: { replaces: { hand: ["표면"] }, notSurface: true },
  ListPanel: { replaces: { hand: ["표면"] } },
  LinkCard: { replaces: { heroui: ["Card"], hand: ["카드"] } },
  ProductCard: { replaces: { heroui: ["Card"], hand: ["카드"] } },
  LineCard: { replaces: { heroui: ["Card"], hand: ["카드"] } },
  ChoiceCard: { replaces: { hand: ["카드"] } },
  LinkTiles: { replaces: { hand: ["카드"] } },
  StatTiles: { replaces: { hand: ["통계 칸"] } },
  // ── 안내 ──
  Alert: { replaces: { heroui: ["Alert"], hand: ["안내"] } },
  Banner: { replaces: { heroui: ["Alert"], hand: ["안내"] } },
  BusyMark: { replaces: { heroui: ["Spinner"] } },
  BusyNote: { replaces: { heroui: ["Alert", "Spinner"], hand: ["안내"] } },
  EmptyState: {
    replaces: { heroui: ["EmptyState"], hand: ["안내"] },
    notSurface: { variant: "line" },
  },
  ErrorState: { replaces: { hand: ["안내"] }, notSurface: { variant: "page" } },
  // ── 칩 ──
  Tag: { replaces: { heroui: ["Chip", "Tag"], hand: ["칩"] } },
  CountBadge: { replaces: { heroui: ["Badge"], hand: ["칩"] } },
  StatusBadge: { replaces: { heroui: ["Chip", "Badge"], hand: ["칩"] } },
  FilterChips: { replaces: { heroui: ["Chip"], hand: ["칩"] } },
  // ── 링크 · 버튼 ──
  TextLink: { replaces: { heroui: ["Link"] } },
  AppLink: { replaces: { heroui: ["Link"] }, plain: true },
  ButtonLink: { replaces: { heroui: ["buttonVariants", "Link"] } },
  Button: { replaces: { heroui: ["Button", "buttonVariants"] } },
  IconButton: { replaces: { heroui: ["Button"] } },
  ToggleButton: { replaces: { heroui: ["ToggleButton"] } },
  Pagination: { replaces: { heroui: ["Pagination"] } },
  PrevNext: { replaces: { heroui: ["Pagination"] } },
  // ── 불러오는 중 · 접기 ──
  Skeleton: { replaces: { heroui: ["Skeleton"] } },
  SkeletonGroup: { replaces: { heroui: ["Skeleton"] } },
  Disclosure: { replaces: { heroui: ["Disclosure"] } },
  DisclosureGroup: { replaces: { heroui: ["Disclosure", "Accordion"] } },
  // ── 덮는 창 ──
  Drawer: { replaces: { heroui: ["Drawer", "useOverlayState"] } },
  BottomSheet: { replaces: { heroui: ["Drawer"] } },
  FilterDrawer: { replaces: { heroui: ["Drawer"] } },
  FormDialog: { replaces: { heroui: ["Modal", "useOverlayState"] } },
  ConfirmDialog: {
    replaces: { heroui: ["Modal", "AlertDialog", "useOverlayState"] },
  },
  Tooltip: { replaces: { heroui: ["Tooltip"] } },
  Popover: { replaces: { heroui: ["Popover"] } },
  Menu: { replaces: { heroui: ["Dropdown"] } },
  RowMenu: { replaces: { heroui: ["Dropdown"] } },
  Toaster: { replaces: { heroui: ["Toast"] } },
  // ── 입력 ──
  Field: { replaces: { heroui: ["Input", "TextField"] } },
  TextArea: { replaces: { heroui: ["TextArea"] } },
  Select: { replaces: { heroui: ["Select", "ListBox"] } },
  MultiSelect: { replaces: { heroui: ["ListBox"] } },
  ComboBox: { replaces: { heroui: ["ComboBox", "Autocomplete"] } },
  Checkbox: { replaces: { heroui: ["Checkbox"] } },
  CheckboxGroup: { replaces: { heroui: ["CheckboxGroup"] } },
  RadioGroup: { replaces: { heroui: ["RadioGroup"] } },
  Switch: { replaces: { heroui: ["Switch"] } },
  Slider: { replaces: { heroui: ["Slider"] } },
  DateField: { replaces: { heroui: ["DateField"] } },
  TimeField: { replaces: { heroui: ["TimeField"] } },
  SearchField: { replaces: { heroui: ["SearchField"] } },
  QuantityField: { replaces: { heroui: ["NumberField"] } },
  AmountInput: { replaces: { heroui: ["NumberField"] } },
  OTPField: { replaces: { heroui: ["InputOTP"] } },
  // ── 탐색 · 표시 ──
  Tabs: { replaces: { heroui: ["Tabs"] } },
  StatusTabs: { replaces: { heroui: ["Tabs"] } },
  Breadcrumb: { replaces: { heroui: ["Breadcrumbs"] } },
  Avatar: { replaces: { heroui: ["Avatar"] } },
  Kbd: { replaces: { heroui: ["Kbd"] } },
  Meter: { replaces: { heroui: ["Meter"] } },
  ProgressBar: { replaces: { heroui: ["ProgressBar"] } },
  Divider: { replaces: { heroui: ["Separator"] } },
  DataTable: { replaces: { heroui: ["Table"] } },
  ScrollShadow: { replaces: { heroui: ["ScrollShadow"] } },
  // ── 틀(D10 ④) — 셸 셋은 main · 셸 뼈대를, 페이지 틀은 Container · PageHead를 대신한다 ──
  SiteFrame: {
    template: "frame",
    slot: "shell",
    replaces: { skeleton: ["main", "Shell", "StickyHeader"] },
    mustNotContain: ["@frame"],
  },
  AdminFrame: {
    template: "frame",
    slot: "shell",
    replaces: {
      skeleton: ["main", "Shell", "SideNavRoot", "SideNav.Root", "SideNav"],
    },
    mustNotContain: ["@frame"],
  },
  PlainFrame: {
    template: "frame",
    replaces: { skeleton: ["main"] },
    mustNotContain: ["@frame"],
  },
  ListPage: {
    template: "page",
    replaces: { skeleton: ["Container", "PageHead"] },
    ...PAGE_IN,
  },
  DetailPage: {
    template: "page",
    replaces: { skeleton: ["Container", "PageHead"] },
    ...PAGE_IN,
  },
  FormPage: {
    template: "page",
    replaces: { skeleton: ["Container", "PageHead"] },
    ...PAGE_IN,
  },
  OverviewPage: {
    template: "page",
    replaces: { skeleton: ["Container", "PageHead"] },
    ...PAGE_IN,
  },
  ListDetailPage: {
    template: "page",
    replaces: { skeleton: ["PageHead"] },
    ...PAGE_IN,
  },
  DocumentPage: { template: "page", ...PAGE_IN },
  FocusPage: {
    template: "page",
    allowedIn: ["PlainFrame"],
    mustNotContain: ["@page"],
  },
  // 틀 안에서만 그리는 뼈대(앱 코드는 틀을 쓴다)
  Shell: SKELETON_PART,
  StickyHeader: SKELETON_PART,
  SideNavRoot: SKELETON_PART,
  SideNav: SKELETON_PART,
  Container: SKELETON_PART,
  PageHead: SKELETON_PART,
}
