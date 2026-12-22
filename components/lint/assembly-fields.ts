// 컴포지션 필드(보고서 「에이전트 화면 컴포지션 안정화」 5단계) — 직접 적는 곳은 여기 하나다.
// 표준(Storybook 매니페스트 · Custom Elements Manifest)에 없는 컴포지션 규칙을 컴포넌트마다 필드로 둔다:
//   replaces       이 컴포넌트가 대신하는 것 — HeroUI 이름(린트 no-heroui-import) · 직접 만든 형태(린트 no-hand-surface · 측정기 종류) · 템플릿 밖 페이지 레이아웃(린트 no-page-skeleton)
//   allowedIn      놓일 수 있는 위치 — kui 컴포넌트 이름 · 그룹(@frame …). 「@templates」는 패키지 템플릿 안에서만(앱 코드가 그리지 않음 — no-page-skeleton)
//   mustNotContain 안에 두지 않는 것 — kui 컴포넌트 이름 · 그룹. 서피스 컴포넌트의 「@surface」는 이름 패턴에서 저절로 붙는다(아래 SURFACE는 assembly.ts)
//   notSurface     이름은 서피스 패턴이지만 상자를 그리지 않음(true 늘 · 객체면 그 속성 값일 때 — JSX 속성 · DOM data-속성 이름이 같다)
//   plain          모양 없는 컴포넌트 — className · style은 앱 요소의 것(no-restyle · overrides가 넘김)
//   template       템플릿 종류(셸 frame · 페이지 page) — 그룹 @frame · @page의 원소
//   slot           루트 슬롯 이름(data-slot)이 이름에서 만든 형식(slotOf)과 다를 때 — 렌더 검사가 DOM에서 컴포넌트를 찾는 이름
// 이 데이터를 읽는 곳(같은 데이터 — 보고서 「그 필드를 린트 · DOM 검사 · 에이전트 매니페스트가 함께 읽게」):
//   린트 규칙(rules.ts — assembly.ts가 이 데이터에서 만든 REPLACES · SURFACE_REPLACES · PAGE_SKELETON · PLAIN_PARTS) ·
//   렌더 검사(components/testing — kui-names.json의 placement · surfaces · notSurface · NESTING_ALLOWED_PAIRS) · 컴포지션 측정기(scripts/measure-assembly.mjs — 같은 짝) ·
//   컴포넌트 매니페스트(scripts/manifest.mjs → components/manifest/). 이름이 계약에 있는지 · 매니페스트가 같은지는 pnpm check:manifest
// 순서: 같은 HeroUI 이름을 대신하는 컴포넌트가 여럿이면 이 표에 적힌 순서가 안내 순서다(앞이 먼저 권하는 것)

/** 직접 만든 형태의 종류 — 측정기 PART_CATEGORIES(이름 패턴)와 린트 직접 만든 서피스 안내가 같은 종류를 쓴다. 진행 바: 직접 만든 진행 바(린트 no-hand-meter) */
export type HandKind =
  "카드" | "서피스" | "칩" | "통계 타일" | "안내" | "진행 바"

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

/** 겹침 허용 짝 — kui가 일부러 겹쳐 그리는 서피스 짝 [바깥, 안쪽](계약 컴포넌트 이름). 이 목록 하나를 렌더 검사(checkRender — data-slot 형식
 *  「바깥 › 안쪽」로 바꿔 읽음 · assembly.ts NESTING_ALLOWED) · 컴포지션 측정 스크립트(중첩 서피스 — 이 짝은 count에서 빼고 allowed로 셈) ·
 *  컴포넌트 매니페스트(안쪽 컴포넌트의 allowedIn에 바깥)가 읽는다(측정기 정의 글이 「Panel 안 EmptyState는 허용 짝」이라 하고
 *  렌더 검사는 위반으로 셌음). 서피스 컴포넌트의 allowedIn에 서피스 컴포넌트를 적지 않는다(겹침 허용은 여기만 — assembly.ts가 막음).
 *  서피스끼리는 0 — 근거: 권고 「렌더 검사 — 평평하게 그린 겹침도 서피스 안 서피스 경고」(지시 「중첩 경고는 그대로」) · 보고서 3단계 「서피스 컴포넌트 안의 서피스 컴포넌트 0개」 ·
 *  docs/checks.md 렌더 검사 「서피스 안 서피스 0」 · 데모 앱(예제 페이지 · 샘플 화면 14)이 쓰는 짝 0. 패널 안 빈 화면은 짝이 아니라 EmptyState variant="line"(notSurface).
 *  평평하게 그리는 넷(패널 · 얼럿 · 빈 화면 · 오류 덩어리가 상자 서피스 안)을 짝으로 올릴지는 사람 판정. 창 · 드로어(바깥으로만 세는 서피스)는 얼럿 · 오류 요약만 짝 */
export const NESTING_ALLOWED_PAIRS: readonly (readonly [
  outer: string,
  inner: string,
])[] = [
  // 창 · 드로어가 품는 얼럿(실패 알림 — 창이 스스로 그림)과 폼 오류 요약 — 창 안에서도 제 모양(assembly.ts OVERLAY_SURFACES)
  ...(
    ["BottomSheet", "ConfirmDialog", "Drawer", "FormDialog"] as const
  ).flatMap((outer) =>
    (["Alert", "ErrorSummary"] as const).map((inner) => [outer, inner] as const)
  ),
]

/** 그룹 — 매니페스트 · 렌더 검사가 원소로 편다 */
export const GROUPS: Readonly<Record<string, string>> = {
  "@surface":
    "서피스 컴포넌트 — 이름이 Panel · Card · Alert · Banner · EmptyState · ErrorState · ErrorSummary · StatTiles · LinkTiles · EditableSection로 끝나는 것(notSurface가 늘인 것 뺌)",
  "@frame": "셸 템플릿(앱 레이아웃에 하나)",
  "@page": "페이지 템플릿(화면마다 하나)",
  "@templates":
    "패키지 템플릿 안에서만 — 앱 코드가 그리지 않는다(린트 no-page-skeleton)",
}

const PAGE_IN = { allowedIn: ["@frame"], mustNotContain: ["@page"] } as const
const SKELETON_PART = { allowedIn: ["@templates"] } as const

export const ASSEMBLY_FIELDS: Readonly<Record<string, AssemblyField>> = {
  // ── 서피스 · 카드 ──
  Panel: { replaces: { heroui: ["Card", "Surface"], hand: ["서피스"] } },
  SummaryPanel: { replaces: { hand: ["서피스"] } },
  AsidePanel: { replaces: { hand: ["서피스"] }, notSurface: true },
  ListPanel: { replaces: { hand: ["서피스"] } },
  LinkCard: { replaces: { heroui: ["Card"], hand: ["카드"] } },
  ProductCard: { replaces: { heroui: ["Card"], hand: ["카드"] } },
  LineCard: { replaces: { heroui: ["Card"], hand: ["카드"] } },
  ChoiceCard: { replaces: { hand: ["카드"] } },
  LinkTiles: { replaces: { hand: ["카드"] } },
  StatTiles: { replaces: { hand: ["통계 타일"] } },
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
  // ── 오버레이 ──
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
  Meter: { replaces: { heroui: ["Meter"], hand: ["진행 바"] } },
  ProgressBar: { replaces: { heroui: ["ProgressBar"], hand: ["진행 바"] } },
  Divider: { replaces: { heroui: ["Separator"] } },
  DataTable: { replaces: { heroui: ["Table"] } },
  ScrollShadow: { replaces: { heroui: ["ScrollShadow"] } },
  // ── 템플릿 — 셸 셋은 main · 셸 레이아웃을, 페이지 템플릿은 Container · PageHead를 대신한다 ──
  SiteFrame: {
    template: "frame",
    slot: "shell",
    replaces: { skeleton: ["main", "Shell", "StickyHeader", "BottomNav"] },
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
  // 템플릿 안에서만 그리는 페이지 레이아웃(앱 코드는 템플릿을 쓴다)
  Shell: SKELETON_PART,
  StickyHeader: SKELETON_PART,
  BottomNav: SKELETON_PART,
  SideNavRoot: SKELETON_PART,
  SideNav: SKELETON_PART,
  Container: SKELETON_PART,
  PageHead: SKELETON_PART,
}
