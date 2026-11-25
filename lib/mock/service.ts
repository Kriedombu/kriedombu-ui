// 견본 목 API — contract/openapi.yaml의 동작을 목 데이터로 흉내 낸다(템플릿 견본 · 잎은 자기 계약대로 다시 짠다)
// 라우트 핸들러(app/api)와 서버 조회(lib/api/server.ts)가 함께 쓴다
// 신청 규칙: 가능하지 않음 · 기본 등급은 제한 단위 불가 · 기본 등급은 기한 없음 불가 · 기본 등급은 진행 중 한도.
// 점검 스크립트(scripts/check-fixtures.mjs)가 같은 규칙을 따로 계산해 목 데이터가 화면 상태를 모두 내는지 센다
import "server-only"

import { REVIEW_MODE } from "@/components/review/mode"
import type {
  CancelRejected,
  CancelRejectionCode,
  Category,
  CreateRequest,
  CreateRequestResult,
  Eligibility,
  ItemDetail,
  ItemPage,
  ItemQuery,
  ItemRef,
  ItemSort,
  ItemSummary,
  Location,
  MyRequests,
  Problem,
  Request,
  RequestRejected,
  RequestRejectionCode,
  Settings,
  Unit,
  UnitStatus,
  User,
} from "@/lib/api/types"

import { type MockResponse, ok, problem } from "./http"
import {
  CANCEL_REJECTED_TITLE,
  REQUEST_REJECTED_TITLE,
  cancelRejectionDetail,
  requestRejectionDetail,
} from "@/lib/api/messages"
import {
  type StoredItem,
  type StoredRequest,
  type StoredUnit,
  type StoredUser,
  categories,
  items,
  locations,
  settings,
  state,
  units,
  users,
} from "./store"

const DAY = 86_400_000
const addDays = (iso: string, n: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)
const today = () => settings.today

// ── 사용자 ─────────────────────────────────────────────────

/** 쿠키 값 → 사용자. 쿠키가 없거나 모르는 값이면 손님(null — 401). 일반 빌드는 늘 손님 —
 *  쿠키를 주는 시험 로그인이 검토 모드에만 있으니, 일반 빌드에서 받은 쿠키는 손으로 만든 것이다(backlog 55) */
export function resolveUser(cookie: string | undefined): StoredUser | null {
  if (!REVIEW_MODE || !cookie) return null
  return users.find((u) => u.id === cookie) ?? null
}

/** 시험 로그인(검토 모드 전용 · 계약 밖) — 그 사용자가 있으면 쿠키에 넣을 값, 없으면 null */
export function reviewLoginValue(userId: string): string | null {
  return users.some((u) => u.id === userId) ? userId : null
}

const toUser = (u: StoredUser): User => ({
  id: u.id,
  name: u.name,
  tier: u.tier,
})

const unauthorized = () =>
  problem(
    401,
    "UNAUTHORIZED",
    "unauthorized",
    "로그인이 필요해요",
    "로그인한 뒤 다시 시도해 주세요."
  )

export function getMe(cookie: string | undefined): MockResponse<User> {
  const user = resolveUser(cookie)
  return user ? ok(toUser(user)) : unauthorized()
}

/** 검토 막대용 — 사용자마다 보이는 상태 설명(계약 밖) */
export function reviewUsers() {
  return users.map(({ id, name, tier, short, story }) => ({
    id,
    name,
    tier,
    short,
    story,
  }))
}

// ── 기준값 ─────────────────────────────────────────────────

export function getSettings(): MockResponse<Settings> {
  return ok({ ...settings })
}

export function listLocations(): MockResponse<Location[]> {
  return ok(locations.map((l) => ({ ...l })))
}

// ── 판정 ───────────────────────────────────────────────────

const activeRequests = () =>
  state().requests.filter((r) => r.status === "active")

function unitStatus(unit: StoredUnit): UnitStatus {
  if (activeRequests().some((r) => r.unitId === unit.id)) return "requested"
  return unit.inUse ? "in_use" : "available"
}

const activeCount = (userId: string) =>
  activeRequests().filter((r) => r.userId === userId).length

// 사유가 여럿이면 이 순서로 하나만 돌려준다(계약 RequestRejectionCode의 순서)
const ORDER: RequestRejectionCode[] = [
  "UNIT_NOT_AVAILABLE",
  "RESTRICTED_FOR_BASIC",
  "OPTION_NOT_ALLOWED",
  "REQUEST_LIMIT_REACHED",
]

/** 거절 사유 — option을 주지 않으면 옵션과 무관한 사유만(미리 알림) */
function reasonsFor(
  user: StoredUser,
  unit: StoredUnit,
  option?: CreateRequest["option"]
): RequestRejectionCode[] {
  const basic = user.tier === "basic"
  const r: RequestRejectionCode[] = []
  if (unitStatus(unit) !== "available") r.push("UNIT_NOT_AVAILABLE")
  if (basic && unit.kind === "restricted") r.push("RESTRICTED_FOR_BASIC")
  if (basic && option === "open") r.push("OPTION_NOT_ALLOWED")
  if (basic && activeCount(user.id) >= settings.requestLimit)
    r.push("REQUEST_LIMIT_REACHED")
  return ORDER.filter((c) => r.includes(c))
}

function eligibility(user: StoredUser, unit: StoredUnit): Eligibility {
  const reasons = reasonsFor(user, unit)
  return {
    allowed: reasons.length === 0,
    reasons,
    options: user.tier === "plus" ? ["dated", "open"] : ["dated"],
  }
}

// ── 모양 바꾸기 ────────────────────────────────────────────

const locationOf = (id: string): Location => ({
  ...(locations.find((l) => l.id === id) ?? { id, name: id }),
})
const categoryOf = (id: string): Category => ({
  ...(categories.find((c) => c.id === id) ?? { id, name: id }),
})
const ref = (it: StoredItem): ItemRef => ({
  id: it.id,
  title: it.title,
  subtitle: it.subtitle,
})

function toUnit(unit: StoredUnit, user: StoredUser | null): Unit {
  return {
    id: unit.id,
    location: locationOf(unit.locationId),
    kind: unit.kind,
    status: unitStatus(unit),
    mine:
      !!user &&
      activeRequests().some(
        (r) => r.unitId === unit.id && r.userId === user.id
      ),
    eligibility: user ? eligibility(user, unit) : null,
  }
}

function toRequest(r: StoredRequest): Request {
  const unit = units.find((u) => u.id === r.unitId)!
  const item = items.find((i) => i.id === unit.itemId)!
  return {
    id: r.id,
    item: ref(item),
    unitId: r.unitId,
    location: locationOf(unit.locationId),
    option: r.option,
    createdAt: r.createdAt,
    endsAt: r.endsAt,
    status: r.status,
  }
}

function summary(it: StoredItem): ItemSummary {
  const own = units.filter((u) => u.itemId === it.id)
  return {
    ...ref(it),
    category: categoryOf(it.categoryId),
    availability: locations
      .map((l) => {
        const here = own.filter((u) => u.locationId === l.id)
        return {
          location: { ...l },
          available: here.filter((u) => unitStatus(u) === "available").length,
          total: here.length,
        }
      })
      .filter((a) => a.total > 0),
    hasRestricted: own.some((u) => u.kind === "restricted"),
  }
}

// ── 찾기 ───────────────────────────────────────────────────

const SORTS: ItemSort[] = ["relevance", "title", "available"]

export function listItems(query: ItemQuery): MockResponse<ItemPage> {
  const bad = (detail: string) =>
    problem(
      400,
      "BAD_QUERY",
      "bad-query",
      "검색 조건이 올바르지 않아요",
      detail
    )
  const { location, category, available } = query
  const sort = query.sort ?? "relevance"
  const page = query.page ?? 1
  const size = query.size ?? 20
  if (location && !locations.some((l) => l.id === location))
    return bad("없는 위치예요. 위치 목록에서 다시 선택해 주세요.")
  if (category && !categories.some((c) => c.id === category))
    return bad("없는 분류예요. 분류를 다시 선택해 주세요.")
  if (!SORTS.includes(sort))
    return bad("정렬은 정확도순 · 제목순 · 신청 가능 많은 순 가운데 하나예요.")
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(size) ||
    size < 1 ||
    size > 100
  )
    return bad("페이지 번호는 1 이상, 페이지 크기는 1부터 100까지예요.")

  const q = (query.q ?? "").trim().toLowerCase()
  const score = (it: StoredItem) => {
    if (!q) return 1
    const title = it.title.toLowerCase()
    if (title.startsWith(q)) return 3
    if (title.includes(q)) return 2
    return it.subtitle.toLowerCase().includes(q) ? 1 : 0
  }
  const fits = (u: StoredUnit) =>
    (!location || u.locationId === location) &&
    (!available || unitStatus(u) === "available")

  const availableCount = (s: ItemSummary) =>
    s.availability.reduce((n, a) => n + a.available, 0)
  const found = items
    .map((it, order) => ({ it, order, s: score(it) }))
    .filter(
      ({ it, s }) =>
        s > 0 &&
        (!category || it.categoryId === category) &&
        units.some((u) => u.itemId === it.id && fits(u))
    )
    .map(({ it, order, s }) => ({ order, s, sum: summary(it) }))
    .sort((x, y) => {
      if (sort === "title") return x.sum.title.localeCompare(y.sum.title, "ko")
      if (sort === "available")
        return (
          availableCount(y.sum) - availableCount(x.sum) || x.order - y.order
        )
      return y.s - x.s || x.order - y.order
    })

  // 응답의 size는 실제로 쓴 쪽 크기 — 검토 도구가 상한을 걸면 요청보다 작게 깎아 답한다(화면은 응답 size로 쪽을 센다 · backlog 51)
  const cap = state().pageSizeCap
  const served = cap ? Math.min(size, cap) : size
  return ok({
    items: found.slice((page - 1) * served, page * served).map((f) => f.sum),
    page,
    size: served,
    total: found.length,
  })
}

export function getItem(
  id: string,
  cookie: string | undefined
): MockResponse<ItemDetail> {
  const it = items.find((i) => i.id === id)
  if (!it)
    return problem(
      404,
      "ITEM_NOT_FOUND",
      "not-found",
      "항목을 찾을 수 없어요",
      "주소를 확인하거나 항목 목록에서 다시 찾아 주세요."
    )
  const user = resolveUser(cookie)
  return ok({
    ...ref(it),
    category: categoryOf(it.categoryId),
    units: units.filter((u) => u.itemId === it.id).map((u) => toUnit(u, user)),
  })
}

// ── 내 것 ──────────────────────────────────────────────────

export function listMyRequests(
  cookie: string | undefined
): MockResponse<MyRequests> {
  const user = resolveUser(cookie)
  if (!user) return unauthorized()
  const mine = state().requests.filter((r) => r.userId === user.id)
  const active = mine
    .filter((r) => r.status === "active")
    .map(toRequest)
    .sort(
      (a, b) =>
        (a.endsAt ?? "9999").localeCompare(b.endsAt ?? "9999") ||
        a.createdAt.localeCompare(b.createdAt)
    )
  const past = mine
    .filter((r) => r.status !== "active")
    .map(toRequest)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const limit = user.tier === "basic" ? settings.requestLimit : null
  const soon = addDays(today(), 1)
  return ok({
    user: toUser(user),
    summary: {
      active: active.length,
      limit,
      remaining: limit === null ? null : Math.max(0, limit - active.length),
      endingSoon: active.filter((r) => r.endsAt !== null && r.endsAt <= soon)
        .length,
    },
    active,
    past,
  })
}

// ── 명령 ───────────────────────────────────────────────────

/** 같은 Idempotency-Key면 처음 결과를 그대로. 같은 키를 다른 본문에 쓰면 422.
 *  처음 결과는 복사해 저장하고 돌려줄 때도 복사한다 — 응답이 목 상태(배열 · 객체)를 가리키면 뒤의 상태 변경이 「처음 결과」를 바꾼다
 *  (backlog 79 · 잎 158766 실측 8건 · 사람 결정: 목 · 연결층은 상태 참조를 내보내지 않는다) */
function remember<T, P extends Problem>(
  scope: string,
  key: string | null,
  payload: unknown,
  run: () => MockResponse<T, P>
): MockResponse<T, P | Problem> {
  if (!key) return run()
  const s = state()
  const id = `${scope}:${key}`
  const fingerprint = JSON.stringify(payload ?? null)
  const hit = s.idempotency.get(id)
  if (hit) {
    if (hit.fingerprint !== fingerprint)
      return problem(
        422,
        "IDEMPOTENCY_KEY_REUSED",
        "idempotency-key-reused",
        "같은 요청 키를 다른 내용에 썼어요",
        "새로고침한 뒤 다시 시도해 주세요."
      )
    return {
      status: hit.status,
      ok: hit.status < 400,
      body: structuredClone(hit.body),
    } as MockResponse<T, P>
  }
  const r = run()
  s.idempotency.set(id, {
    fingerprint,
    status: r.status,
    body: structuredClone(r.body),
  })
  return r
}

export function createRequest(
  cookie: string | undefined,
  body: unknown,
  key: string | null
): MockResponse<CreateRequestResult, RequestRejected | Problem> {
  const user = resolveUser(cookie)
  if (!user) return unauthorized()
  // 갈래마다 code 리터럴이 달라 반환 타입을 적어 준다(problem()의 code는 넘긴 값 그대로 — backlog 77)
  return remember<CreateRequestResult, RequestRejected | Problem>(
    `create:${user.id}`,
    key,
    body,
    () => {
      const req = (body ?? {}) as { unitId?: unknown; option?: unknown }
      if (
        typeof req.unitId !== "string" ||
        (req.option !== "dated" && req.option !== "open")
      )
        return problem(
          400,
          "BAD_REQUEST",
          "bad-request",
          "요청이 올바르지 않아요",
          "단위(unitId)와 옵션(dated · open)을 모두 보내 주세요."
        )
      const unit = units.find((u) => u.id === req.unitId)
      if (!unit)
        return problem(
          404,
          "UNIT_NOT_FOUND",
          "not-found",
          "단위를 찾을 수 없어요",
          "항목 화면을 새로고침해 단위를 다시 선택해 주세요."
        )
      const code = reasonsFor(user, unit, req.option)[0]
      if (code)
        return problem(
          409,
          code,
          "request-rejected",
          REQUEST_REJECTED_TITLE,
          requestRejectionDetail(code, settings),
          code === "REQUEST_LIMIT_REACHED"
            ? { limit: settings.requestLimit }
            : {}
        )
      const s = state()
      const stored: StoredRequest = {
        id: `rq-${String(s.seq++).padStart(2, "0")}`,
        userId: user.id,
        unitId: unit.id,
        option: req.option,
        createdAt: today(),
        endsAt:
          req.option === "dated" ? addDays(today(), settings.datedDays) : null,
        status: "active",
      }
      s.requests.push(stored)
      return ok(
        {
          request: toRequest(stored),
          limitReached:
            user.tier === "basic" &&
            activeCount(user.id) >= settings.requestLimit,
        },
        201
      )
    }
  )
}

export function cancelRequest(
  cookie: string | undefined,
  id: string,
  key: string | null
): MockResponse<Request, CancelRejected | Problem> {
  const user = resolveUser(cookie)
  if (!user) return unauthorized()
  return remember(`cancel:${user.id}`, key, { id }, () => {
    // 거절은 계약의 거절 타입만으로 돌려준다(| Problem으로 넓히지 않는다 — problem()의 code가 enum으로 좁혀지는지 타입 검사가 본다 · backlog 77)
    const fail = (
      status: number,
      code: CancelRejectionCode
    ): MockResponse<never, CancelRejected> =>
      problem(
        status,
        code,
        "cancel-rejected",
        CANCEL_REJECTED_TITLE,
        cancelRejectionDetail(code)
      )
    const r = state().requests.find((x) => x.id === id)
    if (!r) return fail(404, "REQUEST_NOT_FOUND")
    if (r.userId !== user.id) return fail(403, "NOT_YOUR_REQUEST")
    if (r.status === "canceled") return fail(409, "ALREADY_CANCELED")
    if (r.status !== "active") return fail(409, "REQUEST_NOT_ACTIVE")
    r.status = "canceled"
    return ok(toRequest(r))
  })
}
