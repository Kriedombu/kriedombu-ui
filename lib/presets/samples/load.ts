// 프리셋 견본 — 견본 API(계약 contract/openapi.yaml)를 화면 모델(components/presets/types.ts)로 (backlog 31 · B38)
// 같은 화면의 변형은 모두 같은 모델을 받는다 — 여기서 한 번 만들면 대장 값만 바꿔 배치가 바뀐다
// 지어낸 데이터(인기 · 평점 · 가격 등)는 넣지 않는다 — 계약에 있는 값(항목 · 단위 · 위치 · 신청 · 운영 설정값)과 그 셈만
// 템플릿 전용(잎은 lib/presets/samples째 지운다 — 잎은 자기 계약에서 같은 모델을 만든다)
import "server-only"

import type { ActiveFilter } from "@/components/kit/active-filters"
import {
  type QueryRecord,
  hrefWith,
  keepFor,
  one,
  pageCountOf,
  pageOf,
} from "@/components/kit/list-query"
import type {
  CoverModel,
  DetailModel,
  DirectoryModel,
  GuestModel,
  HomeModel,
  ListModel,
  MeModel,
  ProfileModel,
  RowModel,
  TileModel,
} from "@/components/presets/types"
import { reviewState } from "@/components/review/mode"
import {
  getItem,
  getMe,
  getSettings,
  listItems,
  listLocations,
  listMyRequests,
} from "@/lib/api/server"
import type {
  ApiResult,
  ItemDetail,
  ItemPage,
  ItemSort,
  ItemSummary,
  Location,
  MyRequests,
  Request,
  Settings,
} from "@/lib/api/types"
import type { Preset } from "@/lib/presets"
import { daysBetween, dueLabel, formatDate } from "@/lib/sample/screens/format"
import {
  optionLabel,
  requestStatusLabel,
  tierLabel,
  unitKindLabel,
  unitStatusLabel,
} from "@/lib/sample/screens/labels"

import { sampleBase } from "./shell"
import { DETAIL_STATES, HOME_STATES, LIST_STATES, ME_STATES } from "./states"

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const LIST_SIZE = 8

const ERROR = {
  title: "불러오지 못했어요",
  text: "잠시 뒤 다시 시도해 주세요. 계속 안 되면 고객센터에 알려 주세요.",
}

// ── 조각 ───────────────────────────────────────────────────

function cover(item: { id: string; title: string }, sub?: string): CoverModel {
  return { title: item.title, sub, seed: item.id }
}

/** 항목 → 칸 — 할 수 있는 수는 위치마다 신청 가능 단위의 합(계약 Availability) */
export function tileOf(it: ItemSummary, base: string): TileModel {
  const open = sum(it.availability.map((a) => a.available))
  const total = sum(it.availability.map((a) => a.total))
  return {
    id: it.id,
    href: `${base}/items/${it.id}`,
    title: it.title,
    eyebrow: it.category.name,
    subtitle: it.subtitle,
    cover: cover(it, it.category.name),
    status:
      open > 0
        ? { label: `신청 가능 ${open}개`, short: "신청 가능", open: true }
        : { label: "지금은 신청할 수 없어요", short: "신청 불가", open: false },
    count: {
      text: `가능 ${open}/${total}`,
      label: `신청 가능 단위 ${open}개, 전체 ${total}개`,
    },
    facts: it.availability.map((a) => ({
      label: `${a.location.name} ${a.available}/${a.total}`,
      on: a.available > 0,
    })),
    tags: it.hasRestricted ? ["제한 단위 있음"] : ["일반 단위"],
  }
}

/** 오른쪽 내 현황 칸 — 진행 수 / 한도 · 곧 끝남 · 끝나는 날이 가장 가까운 신청 */
function profileOf(
  data: MyRequests,
  settings: Settings,
  base: string
): ProfileModel {
  const { user, summary } = data
  const r = data.active[0] // 계약: 진행 중은 끝나는 날이 가까운 순
  const total = r?.endsAt ? daysBetween(r.createdAt, r.endsAt) : 0
  return {
    name: user.name,
    initial: user.name.slice(0, 1),
    badge: tierLabel[user.tier],
    link: { label: "내 신청 보기", href: `${base}/me` },
    gauge: {
      used: summary.active,
      limit: summary.limit,
      caption: summary.limit === null ? "진행 · 한도 없음" : "진행 / 한도",
    },
    lines: [
      {
        label: `진행 ${summary.active}개`,
        note:
          summary.remaining === null
            ? "한도 없음"
            : `${summary.remaining}개 더 가능`,
        tone: "accent",
      },
      {
        label: `종료 임박 ${summary.endingSoon}개`,
        note: summary.endingSoon ? "내일까지" : "없음",
        tone: "success",
      },
    ],
    nextTitle: "종료 임박 신청",
    next: r
      ? {
          title: r.item.title,
          href: `${base}/items/${r.item.id}`,
          meta: `${r.location.name} · ${optionLabel[r.option]}`,
          due: r.endsAt ? `${formatDate(r.endsAt)}에 끝나요` : "종료일 없음",
          dueNote: r.endsAt ? dueLabel(settings.today, r.endsAt) : "",
          progress: total
            ? Math.min(
                1,
                Math.max(0, daysBetween(r.createdAt, settings.today) / total)
              )
            : null,
          cover: cover(r.item),
        }
      : null,
    nextEmpty: {
      text: "진행 중인 신청이 없어요",
      action: { label: "항목 목록 보기", href: `${base}/items` },
    },
  }
}

function guestOf(settings: Settings | null, base: string): GuestModel {
  return {
    title: "로그인하면 신청 현황이 보여요",
    text: settings
      ? `기본 등급은 한 번에 ${settings.requestLimit}개까지 신청하고, 기한 있음은 ${settings.datedDays}일 뒤에 끝나요.`
      : "로그인한 뒤 다시 들어와 주세요.",
    action: { label: "로그인", href: `${base}/me` },
  }
}

/** 위치마다 — 그 위치에 단위가 있는 항목 수 · 단위 수 · 신청 가능 수(신청 가능 많은 순).
 *  위치를 못 읽었으면(null) 그 칸만 「불러오지 못했어요」 — 「위치마다 찾아보기」는 그대로(backlog 43) */
function directoryOf(
  items: ItemSummary[],
  locations: Location[] | null,
  base: string
): DirectoryModel {
  const title = "위치별 신청 가능"
  const more = { label: "위치별로 보기", href: `${base}/items` }
  if (!locations)
    return {
      title,
      error: "위치별 신청 가능 정보를 불러오지 못했어요.",
      rows: [],
      more,
    }
  const rows = locations
    .map((l) => {
      const here = items.flatMap((it) =>
        it.availability.filter((a) => a.location.id === l.id)
      )
      const open = sum(here.map((a) => a.available))
      return {
        open,
        row: {
          id: l.id,
          title: l.name,
          mark: l.name.slice(-1),
          meta: `항목 ${here.length}개 · 단위 ${sum(here.map((a) => a.total))}개`,
          value: `${open}개`,
          valueLabel: "신청 가능",
          href: `${base}/items?location=${l.id}&available=true`,
          linkLabel: `${l.name} 항목 보기`,
        },
      }
    })
    .sort((a, b) => b.open - a.open)
    .map((x) => x.row)
  return { title, error: null, rows, more }
}

// ── ① 메인 ─────────────────────────────────────────────────

export async function loadHome(p: Preset, sp: QueryRecord): Promise<HomeModel> {
  const base = sampleBase(p)
  const list = `${base}/items`
  const me = `${base}/me`
  const review = reviewState(HOME_STATES, sp.state)
  const [all, open, ranked, locations, settings, mine] = await Promise.all([
    listItems({ size: 100 }),
    listItems({ available: true, size: 100 }),
    listItems({ sort: "available", size: 4 }),
    listLocations(),
    getSettings(),
    listMyRequests(),
  ])
  // 실패는 칸마다(backlog 43): 본 조회(항목 줄)가 실패하면 첫 화면 state가 오류, 보조 조회(위치)는 그 칸만 —
  // 위치별 칸에 「불러오지 못했어요」 · 위치 수를 쓰는 글에서 위치 수를 뺀다. 검토 상태 aux-error = 위치 조회만 실패한 모양
  const locs = locations.ok && review !== "aux-error" ? locations.data : null
  const raw = one(sp.location)
  const place = locs?.some((l) => l.id === raw) ? raw : undefined
  const browse = place ? await listItems({ location: place, size: 8 }) : all
  const items = all.ok ? all.data.items : []
  const s = settings.ok ? settings.data : null
  const failed = !all.ok || !open.ok || !ranked.ok || !browse.ok || !s
  const tiles = (r: ApiResult<ItemPage>) =>
    r.ok ? r.data.items.map((it) => tileOf(it, base)) : []
  const where = locs ? `위치 ${locs.length}곳의 ` : ""

  return {
    title: "프리셋 견본 첫 화면",
    state:
      review === "loading" || review === "error"
        ? review
        : failed
          ? "error"
          : "ready",
    error: { ...ERROR, title: "항목을 불러오지 못했어요", retryHref: base },
    hero: {
      heading: ["필요한 항목을 찾아", "바로 신청하세요"],
      text: s
        ? `${where}항목 ${items.length}개를 한곳에서 찾아요. 기한 있음 신청은 ${s.datedDays}일 뒤에 끝나요.`
        : "",
      actions: [
        { label: "항목 목록 보기", href: list, primary: true },
        { label: "내 신청", href: me },
      ],
    },
    slides: s
      ? [
          {
            tag: "신청 안내",
            heading: ["필요한 항목을 찾아", "바로 신청하세요"],
            text: `상세 화면에서 위치와 단위를 선택하면 지금 신청할 수 있는지 먼저 알려 드려요. 기한 있음은 ${s.datedDays}일 뒤에 끝나요.`,
            actions: [
              { label: "항목 목록 보기", href: list, primary: true },
              { label: "내 신청", href: me },
            ],
          },
          {
            tag: "신청 한도",
            heading: [
              `기본 등급은 ${s.requestLimit}개까지`,
              "함께 신청할 수 있어요",
            ],
            text: "플러스 등급은 한도 없이 신청하고, 종료일 없이 이용하는 기한 없음도 선택할 수 있어요. 신청을 취소하면 그만큼 다시 신청할 수 있어요.",
            actions: [
              {
                label: "신청 가능한 항목",
                href: `${list}?available=true`,
                primary: true,
              },
              { label: "내 신청 보기", href: me },
            ],
          },
          {
            tag: "제한 단위",
            heading: ["제한 단위는", "플러스 등급만 신청해요"],
            text: "같은 항목이라도 단위마다 일반 단위와 제한 단위로 나뉘어요. 기본 등급은 같은 항목의 일반 단위를 선택해 신청해 주세요.",
            actions: [{ label: "항목 목록 보기", href: list, primary: true }],
          },
          {
            tag: "신청 취소",
            heading: ["필요 없어진 신청은", "내 신청에서 취소해요"],
            text: "취소하면 되돌릴 수 없어요. 그사이 다른 사람이 그 단위를 먼저 신청할 수 있어요.",
            actions: [{ label: "내 신청 보기", href: me, primary: true }],
          },
        ]
      : [],
    directory: directoryOf(items, locs, base),
    catalogue: {
      title: `${where}항목 ${items.length}개`,
      lines: [`${where}항목 ${items.length}개를`, "한곳에서 찾아보세요"],
      label: "항목",
      items: items.slice(0, 10).map((it) => tileOf(it, base)),
      more: { label: "모두 보기", href: list },
    },
    primary: {
      title: "지금 신청할 수 있는 항목",
      description: "신청 가능한 단위가 있는 항목이에요.",
      label: "신청 가능한 항목",
      items: tiles(open),
    },
    secondary: {
      title: "제한 단위가 있는 항목",
      description: "제한 단위는 플러스 등급만 신청할 수 있어요.",
      label: "제한 단위가 있는 항목",
      items: items
        .filter((it) => it.hasRestricted)
        .map((it) => tileOf(it, base)),
    },
    ranked: {
      title: "신청 가능한 단위가 많은 항목",
      label: "항목",
      items: tiles(ranked),
      more: { label: "모두 보기", href: `${list}?sort=available` },
    },
    browse: {
      chips: {
        path: base,
        sp,
        param: "location",
        label: "위치",
        allLabel: "모든 위치",
        options: (locs ?? []).map((l) => ({ value: l.id, label: l.name })),
      },
      items: tiles(browse).slice(0, 8),
    },
    notes: {
      title: "이용 안내",
      items: s
        ? [
            `기한 있음 신청은 ${s.datedDays}일 뒤에 끝나요.`,
            `기본 등급은 한 번에 ${s.requestLimit}개까지, 플러스 등급은 한도 없이 신청할 수 있어요.`,
            "제한 단위와 기한 없음은 플러스 등급만 선택할 수 있어요.",
            "한 단위는 한 번에 한 사람만 신청할 수 있어요.",
            "신청은 내 신청에서 취소할 수 있어요. 취소하면 되돌릴 수 없어요.",
          ]
        : [],
    },
    profile: mine.ok && s ? profileOf(mine.data, s, base) : null,
    guest: guestOf(s, base),
  }
}

// ── ① 목록 ─────────────────────────────────────────────────

const SORTS: { value: ItemSort; label: string }[] = [
  { value: "relevance", label: "정확도순" },
  { value: "title", label: "제목순" },
  { value: "available", label: "신청 가능 많은 순" },
]

export async function loadList(
  p: Preset,
  sp: QueryRecord,
  paging: "pages" | "more"
): Promise<ListModel> {
  const base = sampleBase(p)
  const path = `${base}/items`
  const review = reviewState(LIST_STATES, sp.state)
  const q = one(sp.q)
  const location = one(sp.location)
  const category = one(sp.category)
  const available = one(sp.available) === "true"
  const rawSort = one(sp.sort)
  const sort = SORTS.find((s) => s.value === rawSort)?.value ?? "relevance"
  const n = pageOf(sp)
  const query = {
    q,
    location,
    category,
    available: available || undefined,
    sort,
    page: paging === "more" ? 1 : n,
    size: paging === "more" ? LIST_SIZE * n : LIST_SIZE,
  }
  const [first, locations, all, settings, mine] = await Promise.all([
    listItems(query),
    listLocations(),
    listItems({ size: 100 }),
    getSettings(),
    listMyRequests(),
  ])
  // 쪽 번호가 끝 쪽보다 크면 끝 쪽으로 — 끝 쪽 · 쪽 수는 응답이 답한 쪽 크기로 센다(요청 상수 LIST_SIZE가 아니다 · backlog 51)
  let r = first
  if (r.ok && !r.data.items.length && r.data.total > 0 && paging === "pages")
    r = await listItems({ ...query, page: pageCountOf(r.data) })

  const locs = locations.ok ? locations.data : []
  const cats = all.ok
    ? [
        ...new Map(
          all.data.items.map((it) => [it.category.id, it.category])
        ).values(),
      ]
    : []
  const nameOf = (list: { id: string; name: string }[], id?: string) =>
    list.find((x) => x.id === id)?.name ?? id
  const active: ActiveFilter[] = [
    q && { key: "q", label: `검색어 ‘${q}’` },
    location && { key: "location", label: `위치: ${nameOf(locs, location)}` },
    category && { key: "category", label: `분류: ${nameOf(cats, category)}` },
    available && { key: "available", label: "신청 가능한 것만" },
  ].filter((x): x is ActiveFilter => Boolean(x))
  const total = r.ok ? r.data.total : 0
  const page = r.ok ? r.data.page : 1
  const items = r.ok ? r.data.items.map((it) => tileOf(it, base)) : []
  const s = settings.ok ? settings.data : null

  return {
    title: "항목 목록",
    lead: "이름으로 찾고, 위치와 분류로 좁혀 보세요",
    state:
      review === "loading" || review === "empty" || review === "error"
        ? review
        : !r.ok
          ? "error"
          : total === 0
            ? "empty"
            : "ready",
    error: {
      title: "항목을 불러오지 못했어요",
      text: r.ok ? ERROR.text : (r.problem.detail ?? ERROR.text),
      retryHref: path,
    },
    empty: {
      title: q ? `‘${q}’에 맞는 항목이 없어요` : "조건에 맞는 항목이 없어요",
      text: "검색어를 바꾸거나 필터를 해제해 보세요.",
      action: active.length ? { label: "필터 초기화", href: path } : undefined,
    },
    path,
    sp,
    search: {
      label: "항목 검색",
      placeholder: "항목 이름 검색",
      defaultValue: q,
      keep: keepFor(sp),
    },
    category: {
      param: "category",
      label: "분류",
      allLabel: "모든 분류",
      options: cats.map((c) => ({ value: c.id, label: c.name })),
    },
    place: {
      param: "location",
      label: "위치",
      allLabel: "모든 위치",
      options: locs.map((l) => ({ value: l.id, label: l.name })),
    },
    only: { param: "available", label: "신청 가능한 것만", value: "true" },
    filterCount: [location, category, available].filter(Boolean).length,
    sort: { options: SORTS, defaultValue: "relevance" },
    active,
    summary: q ? `‘${q}’ 검색 결과 ${total}개` : `항목 ${total}개`,
    total,
    resultLabel: `항목 ${total}개 보기`,
    items: review === "empty" ? [] : items,
    page,
    pageCount: r.ok ? pageCountOf(r.data) : 1,
    more:
      paging === "more" && items.length < total
        ? {
            href: hrefWith(path, sp, { page: String(n + 1) }),
            shown: items.length,
          }
        : null,
    drawerOpen: review === "filters",
    profile: mine.ok && s ? profileOf(mine.data, s, base) : null,
    guest: guestOf(s, base),
  }
}

// ── ② 상세 ─────────────────────────────────────────────────

const UNIT_TONE = {
  available: "success",
  requested: "warning",
  in_use: "default",
} as const

/** 상세 모델 + 명령 칸을 만들 재료(쓰는 쪽이 공용 명령 패널로). 없는 항목이면 null(쓰는 쪽이 404) */
export async function loadDetail(p: Preset, id: string, sp: QueryRecord) {
  const base = sampleBase(p)
  const review = reviewState(DETAIL_STATES, sp.state)
  const [item, settings, me] = await Promise.all([
    getItem(id),
    getSettings(),
    getMe(),
  ])
  if (!item.ok && item.status === 404) return null
  const guest = review === "guest" || !me.ok
  // 로그인하지 않았으면 미리 알림이 없다(계약: eligibility null)
  const detail: ItemDetail | null = item.ok
    ? guest
      ? {
          ...item.data,
          units: item.data.units.map((u) => ({
            ...u,
            mine: false,
            eligibility: null,
          })),
        }
      : item.data
    : null
  const related = detail
    ? await listItems({ category: detail.category.id, size: 7 })
    : null

  const units = detail?.units ?? []
  const places = [
    ...new Map(units.map((u) => [u.location.id, u.location])).values(),
  ].map((l) => {
    const here = units.filter((u) => u.location.id === l.id)
    const open = here.filter((u) => u.status === "available").length
    return {
      label: `${l.name} ${open}/${here.length}`,
      on: open > 0,
      name: l.name,
    }
  })
  const open = units.filter((u) => u.status === "available").length
  const restricted = units.filter((u) => u.kind === "restricted").length
  const s = settings.ok ? settings.data : null
  const status =
    open > 0
      ? { label: `신청 가능 ${open}개`, short: "신청 가능", open: true }
      : { label: "지금은 신청할 수 없어요", short: "신청 불가", open: false }

  const model: Omit<DetailModel, "command"> = {
    state:
      review === "loading"
        ? "loading"
        : review === "error" || !detail || !s
          ? "error"
          : "ready",
    error: {
      title: "항목을 불러오지 못했어요",
      text: ERROR.text,
      retryHref: `${base}/items/${id}`,
    },
    title: detail?.title ?? "",
    subtitle: detail?.subtitle ?? "",
    eyebrow: detail?.category.name ?? "",
    cover: detail
      ? cover(detail, detail.category.name)
      : { title: "", seed: id },
    status,
    facts: detail
      ? [
          { label: "분류", value: detail.category.name },
          {
            label: "단위",
            value: `${units.length}개 · 위치 ${places.length}곳`,
          },
          {
            label: "제한 단위",
            value: restricted ? `${restricted}개 — 플러스 등급만` : "없음",
          },
          { label: "항목 번호", value: detail.id },
        ]
      : [],
    places: places.map(({ label, on }) => ({ label, on })),
    placesLabel: "위치별 신청 가능",
    units: units.map((u) => ({
      id: u.id,
      label: `${u.location.name} · ${unitKindLabel[u.kind]} 단위`,
      status: unitStatusLabel[u.status],
      tone: UNIT_TONE[u.status],
      mine: u.mine,
      mineLabel: "내 신청",
    })),
    unitsTitle: "위치별 단위",
    chips: [
      { kind: "kind", label: detail?.category.name ?? "" },
      {
        kind: "count",
        label: `단위 ${units.length}개 · 위치 ${places.length}곳`,
      },
      { kind: "status", label: status.label },
      { kind: "id", label: `항목 번호 ${id}` },
    ],
    summary:
      `이 항목의 단위는 ${units.length}개 — ${places.map((x) => x.name).join(" · ")}에 있어요. ` +
      (open > 0
        ? `지금 신청할 수 있는 단위는 ${open}개예요. 위치와 단위를 선택해 신청하면${s ? ` 기한 있음은 ${s.datedDays}일 뒤에 끝나요.` : "요."}`
        : "지금은 모든 단위가 신청됐거나 사용 중이에요."),
    commandId: "detail-command",
    commandLabel: "신청하기",
    back: { label: "항목 목록으로", href: `${base}/items` },
    related: {
      title: detail ? `${detail.category.name}의 다른 항목` : "",
      items:
        related?.ok && detail
          ? related.data.items
              .filter((it) => it.id !== detail.id)
              .map((it) => tileOf(it, base))
          : [],
    },
  }
  return {
    model,
    detail,
    settings: s,
    guest,
    review,
    me: me.ok ? me.data : null,
  }
}

// ── ③ 내 것 ────────────────────────────────────────────────

function rowOf(r: Request, today: string, base: string): RowModel {
  const soon =
    r.status === "active" &&
    r.endsAt !== null &&
    daysBetween(today, r.endsAt) <= 1
  return {
    id: r.id,
    href: `${base}/items/${r.item.id}`,
    title: r.item.title,
    meta: `${r.location.name} · ${optionLabel[r.option]} · ${formatDate(r.createdAt)} 신청`,
    due:
      r.status === "active"
        ? {
            text: r.endsAt ? `${formatDate(r.endsAt)}에 끝나요` : "종료일 없음",
            chip: r.endsAt ? dueLabel(today, r.endsAt) : "기한 없음",
            soon,
          }
        : undefined,
    status:
      r.status === "active"
        ? undefined
        : {
            label: requestStatusLabel[r.status],
            tone: r.status === "expired" ? "warning" : "default",
          },
    cover: cover(r.item),
  }
}

/** 내 것 모델 + 진행 중 신청(쓰는 쪽이 줄마다 취소 명령을 붙인다) */
export async function loadMe(p: Preset, sp: QueryRecord) {
  const base = sampleBase(p)
  const review = reviewState(ME_STATES, sp.state)
  const [mine, settings] = await Promise.all([listMyRequests(), getSettings()])
  const guest = review === "guest" || (!mine.ok && mine.status === 401)
  const s = settings.ok ? settings.data : null
  const data: MyRequests | null = !mine.ok
    ? null
    : review === "empty"
      ? {
          ...mine.data,
          active: [],
          past: [],
          summary: {
            ...mine.data.summary,
            active: 0,
            remaining: mine.data.summary.limit,
            endingSoon: 0,
          },
        }
      : mine.data
  const summary = data?.summary
  const model: MeModel = {
    title: "내 신청",
    lead: "진행 중인 신청을 보고, 필요 없으면 취소할 수 있어요.",
    state: guest
      ? "guest"
      : review === "loading"
        ? "loading"
        : review === "error" || !data || !s
          ? "error"
          : "ready",
    error: {
      title: "내 신청을 불러오지 못했어요",
      text: ERROR.text,
      retryHref: `${base}/me`,
    },
    guest: {
      title: "로그인하면 내 신청을 볼 수 있어요",
      text: "로그인한 뒤 다시 들어와 주세요.",
      action: { label: "항목 목록 보기", href: `${base}/items` },
    },
    person: data
      ? {
          name: data.user.name,
          initial: data.user.name.slice(0, 1),
          badge: tierLabel[data.user.tier],
        }
      : null,
    stats:
      summary && data && s
        ? [
            {
              label: "진행 중",
              value: String(summary.active),
              unit: summary.limit !== null ? ` / ${summary.limit}개` : "개",
              note:
                summary.remaining === null
                  ? "플러스 등급 — 한도 없음"
                  : summary.remaining > 0
                    ? `${summary.remaining}개 더 신청할 수 있어요`
                    : "한도에 닿았어요",
            },
            {
              label: "종료 임박",
              value: String(summary.endingSoon),
              unit: "개",
              note: "내일 종료되는 신청",
            },
            {
              label: "지난 신청",
              value: String(data.past.length),
              unit: "개",
              note: "종료 · 취소 · 만료",
            },
            {
              label: "등급",
              value: tierLabel[data.user.tier],
              note:
                data.user.tier === "plus"
                  ? "기한 없음 · 제한 단위까지"
                  : `기한 있음(${s.datedDays}일) · 일반 단위`,
            },
          ]
        : [],
    active: {
      title: "진행 중",
      rows: data && s ? data.active.map((r) => rowOf(r, s.today, base)) : [],
      empty: {
        title: "진행 중인 신청이 없어요",
        text: "항목 화면에서 단위를 선택해 신청할 수 있어요.",
        action: { label: "항목 보러 가기", href: `${base}/items` },
      },
    },
    past: {
      title: "지난 신청",
      rows: data && s ? data.past.map((r) => rowOf(r, s.today, base)) : [],
      empty: {
        title: "지난 신청이 없어요",
        text: "끝났거나 취소 · 만료된 신청이 여기에 남아요.",
      },
    },
  }
  return { model, active: data?.active ?? [], review }
}
