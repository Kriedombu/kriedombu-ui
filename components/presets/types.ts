// 프리셋 변형이 받는 값 — 도메인이 없다 (backlog 30 · B39 · backlog 31 · B38)
// 셸(머리글 · 바닥글)은 ShellSite, 화면 넷은 화면마다 모델 하나(HomeModel · ListModel · DetailModel · MeModel).
// 같은 화면의 변형은 모두 같은 모델을 받고 그중 자기 배치에 쓰는 칸만 그린다 — 대장 값만 바꾸면 배치가 바뀐다
// 모델은 쓰는 쪽이 만든다: 템플릿은 견본 API(lib/presets/samples), 잎은 자기 계약에서. 변형은 템플릿 전용(lib/sample · lib/presets/samples)을 부르지 않는다
import type { ActiveFilter } from "@/components/kit/active-filters"
import type { FilterOption } from "@/components/kit/list-filters"
import type { QueryRecord } from "@/components/kit/list-query"
import type { NavItem } from "@/lib/site"

export type ShellSite = {
  /** 로고 글자 */
  name: string
  /** 로고가 가는 곳 */
  home: string
  nav: NavItem[]
  /** 머리글 검색(GET 폼) — 없으면 머리글에서 빠진다 */
  search?: { action: string; label: string; placeholder: string }
  /** 주요 행동 단추 — 계정(account)이 없을 때 그 자리에 */
  cta?: { label: string; href: string }
  /** 계정 — 로그인했으면 「○○ 님」, 아니면 「로그인」. initial이 있으면 동그란 머리글자(앱형 머리글) */
  account?: { label: string; href: string; initial?: string }
  footer: { company: string; note?: string; links: NavItem[] }
}

export type ShellProps = { site: ShellSite }

// ── 화면 모델의 조각 ───────────────────────────────────────

export type LinkAction = { label: string; href: string; primary?: boolean }

/** 그림 자리(표지형 자리표시) — 같은 씨앗은 목록 · 상세에서 같은 색 */
export type CoverModel = { title: string; sub?: string; seed: string }

/** 지금 할 수 있는가 — 칩(label) · 그림 위 배지(short) */
export type StatusModel = { label: string; short: string; open: boolean }

/** 목록 · 줄의 한 칸 */
export type TileModel = {
  id: string
  href: string
  title: string
  /** 위 작은 줄(분류) */
  eyebrow: string
  /** 보조 줄(설명) */
  subtitle: string
  cover: CoverModel
  status: StatusModel
  /** 짧은 수 — 보이는 글(「가능 1/2」)과 읽는 글 */
  count: { text: string; label: string }
  /** 묶음마다 할 수 있는가(● 위치 A 1/2) */
  facts: { label: string; on: boolean }[]
  /** 꼬리표 */
  tags: string[]
}

/** 칸 줄 하나(넘김 줄 · 격자) */
export type ShelfModel = {
  title: string
  /** 두 줄 제목(가운데 큰 제목 변형) — 없으면 title 한 줄 */
  lines?: string[]
  description?: string
  /** 넘김 단추 이름 앞말(「항목」 → 「항목 이전」) */
  label: string
  items: TileModel[]
  more?: LinkAction
}

/** 묶음별 수(순위 칸 · 묶음 카드) — error가 있으면 줄 대신 그 글. 보조 조회가 실패하면 그 칸만(첫 화면 state와 따로 · backlog 43) */
export type DirectoryModel = {
  title: string
  description?: string
  error: string | null
  rows: {
    id: string
    title: string
    /** 동그라미 안 한 글자 */
    mark: string
    meta: string
    value: string
    /** 값 앞에 읽어 주는 말(「신청 가능」) */
    valueLabel: string
    href: string
    linkLabel: string
  }[]
  more?: LinkAction
}

export type SlideModel = {
  tag: string
  heading: string[]
  text: string
  actions: LinkAction[]
}

/** 주소로 고르는 묶음(칩 · 고르기 · 라디오) */
export type FacetModel = {
  param: string
  label: string
  allLabel: string
  options: FilterOption[]
}

/** 오른쪽 내 현황 칸(앱형) */
export type ProfileModel = {
  name: string
  initial: string
  badge: string
  link: LinkAction
  gauge: { used: number; limit: number | null; caption: string }
  lines: { label: string; note: string; tone: "accent" | "success" }[]
  nextTitle: string
  next: {
    title: string
    href: string
    meta: string
    due: string
    dueNote: string
    /** 시작부터 끝까지 지난 몫(0~1) — 끝나는 날이 없으면 null */
    progress: number | null
    cover: CoverModel
  } | null
  nextEmpty: { text: string; action: LinkAction }
}

/** 로그인하지 않았을 때 */
export type GuestModel = { title: string; text: string; action: LinkAction }

export type ErrorModel = { title: string; text: string; retryHref: string }
export type EmptyModel = { title: string; text: string; action?: LinkAction }

// ── 화면 넷 ─────────────────────────────────────────────

/** ① 메인 — 변형마다 쓰는 칸: d-l1 slides · directory · catalogue / d-l3 primary · browse · ranked · profile / w-l3 hero · primary · secondary · directory · notes */
export type HomeModel = {
  /** 페이지 제목(h1 — 변형에 따라 읽기 전용) */
  title: string
  /** 본 조회(칸 줄)의 상태 — 보조 조회(묶음별 수 등)의 실패는 그 칸의 error에 따로 */
  state: "ready" | "loading" | "error"
  error: ErrorModel
  hero: { heading: string[]; text: string; actions: LinkAction[] }
  slides: SlideModel[]
  directory: DirectoryModel
  /** 전부 */
  catalogue: ShelfModel
  /** 지금 할 수 있는 것 */
  primary: ShelfModel
  /** 둘째 묶음 */
  secondary: ShelfModel
  /** 많은 순 */
  ranked: ShelfModel
  /** 칩으로 고르는 격자 */
  browse: {
    chips: FacetModel & { path: string; sp: QueryRecord }
    items: TileModel[]
  }
  notes: { title: string; items: string[] }
  profile: ProfileModel | null
  guest: GuestModel
}

/** ① 목록 — 검색 · 분류 · 위치 · 할 수 있는 것만 · 정렬 · 쪽(또는 더 보기). 상태는 모두 주소에 */
export type ListModel = {
  title: string
  lead: string
  state: "ready" | "loading" | "empty" | "error"
  error: ErrorModel
  empty: EmptyModel
  path: string
  sp: QueryRecord
  search: {
    label: string
    placeholder: string
    defaultValue?: string
    keep: Record<string, string>
  }
  category: FacetModel
  place: FacetModel
  only: { param: string; label: string; value: string }
  filterCount: number
  sort: { options: FilterOption[]; defaultValue: string }
  active: ActiveFilter[]
  summary: string
  total: number
  /** 거르기 서랍의 닫는 단추 글 — 결과 수 + 이 목록의 단위(예: 「항목 12개 보기」 · 「12건 보기」). 단위는 목록마다 다르다(backlog 42) */
  resultLabel: string
  items: TileModel[]
  page: number
  pageCount: number
  /** 「더 보기」 변형 — 다음 묶음 주소와 지금 보이는 수 */
  more: { href: string; shown: number } | null
  /** 상태 스위치 — 거르기 서랍을 연 채로 */
  drawerOpen: boolean
  profile: ProfileModel | null
  guest: GuestModel
}

/** ② 상세 — 명령 칸(command)은 쓰는 쪽이 공용 명령 패널(components/command)로 만들어 넘긴다 */
export type DetailModel = {
  state: "ready" | "loading" | "error"
  error: ErrorModel
  title: string
  subtitle: string
  eyebrow: string
  cover: CoverModel
  status: StatusModel
  facts: { label: string; value: string }[]
  /** 묶음마다(● 위치 A 1/2) — placesLabel은 그 줄의 이름 */
  places: { label: string; on: boolean }[]
  placesLabel: string
  units: {
    id: string
    label: string
    status: string
    tone: "success" | "warning" | "default"
    mine: boolean
    mineLabel: string
  }[]
  unitsTitle: string
  /** 색 띠 머리의 작은 칩(w-l3) */
  chips: { kind: "kind" | "count" | "status" | "id"; label: string }[]
  /** 본문 첫 문장(w-l3) */
  summary: string
  command: React.ReactNode
  commandId: string
  commandLabel: string
  back: LinkAction
  related: { title: string; items: TileModel[] }
}

export type RowModel = {
  id: string
  href: string
  title: string
  meta: string
  due?: { text: string; chip: string; soon: boolean }
  status?: { label: string; tone: "warning" | "default" }
  cover: CoverModel
  /** 줄의 행동(되돌릴 수 없는 명령 단추 등) */
  action?: React.ReactNode
}

/** ③ 내 것 — 진행 중 줄의 명령 결과는 목록 위 알림 자리(CommandResultSlot)에 — 쓰는 쪽이 CommandResultProvider로 감싼다 */
export type MeModel = {
  title: string
  lead: string
  state: "ready" | "loading" | "error" | "guest"
  error: ErrorModel
  guest: GuestModel
  person: { name: string; initial: string; badge: string } | null
  stats: { label: string; value: string; unit?: string; note: string }[]
  active: { title: string; rows: RowModel[]; empty: EmptyModel }
  past: { title: string; rows: RowModel[]; empty: EmptyModel }
}
