// 견본 화면의 목 처리 — 조회는 강제 상태(빈 · 많음 · 긴 문자열 · 거절 · 성공 · 성공 + 경고)를 여기서 낸다.
// 명령은 판(version)이 다르면 409 · 강제 거절이면 그 화면의 거절 · 강제 경고면 성공 + 경고. 모두 복사본으로 내보낸다(C-026 ①)
import { copy, won } from "@/lib/screens/copy"
import { screenCopy } from "@/lib/screens/screen-copy"
import type {
  Application,
  Checkout,
  Dashboard,
  Order,
  OrderStatus,
  Outcome,
  Product,
  ProductPage,
  Report,
  Review,
  ScreenState,
  Settings,
} from "@/lib/screens/types"

import { ok, type MockResponse } from "./http"
import { changed, fail, notFound, unauthorized, type Ctx } from "./run"
import {
  MANY,
  PRODUCT_COUNT,
  REVIEW_DOC,
  application,
  comment,
  dateText,
  longText,
  newPhotoSrc,
  order,
  product,
  reportTables,
} from "./seed"
import {
  LOGIN_ACCOUNTS,
  LOGIN_PASSWORD,
  LOGIN_TRIES,
  clone,
  store,
} from "./store"

const sc = screenCopy

/** 강제한 명령 결과 — 조회 응답에 실어 화면이 처음부터 그 결과를 그린다 */
function outcome(
  state: ScreenState | null,
  reject: { title: string; detail?: string; code: string },
  warn: { title: string; detail?: string }
): Outcome | undefined {
  if (state === "reject")
    return {
      kind: "reject",
      problem: { type: "/problems/reject", status: 409, ...reject },
    }
  if (state === "success") return { kind: "success" }
  if (state === "warn") return { kind: "warn", warning: warn }
  return undefined
}
const num = (v: string | null, d: number) => {
  const n = Math.floor(Number(v))
  return Number.isFinite(n) && n >= 1 ? n : d
}
const longProduct = (p: Product, i: number): Product => ({
  ...p,
  description: Array.from({ length: 12 }, (_, k) => longText(i + k)).join(" "),
  name: longText(i),
  spec: `${longText(i + 1)} · 25개 묶음`,
  price: 310_000_000,
})

// ── 화면6 로그인 · 지금 사용자 ─────────────────────────────
/** 지금 사용자 — 검토 모드의 기본 사용자 · 고른 사용자. 손님이면 401 */
export function getMe({ user }: Ctx<undefined>) {
  return user ? ok(user) : unauthorized()
}
type LoginBody = { email?: string; password?: string; keep?: boolean }
/** 로그인(화면6) — 견본 계정(LOGIN_ACCOUNTS · 비밀번호 password1)만 받는다. 틀리면 401 + 남은 시도, 다 쓰면 423 잠김.
 *  성공하면 갈 곳만 돌려준다 — 실제 로그인(쿠키)은 범위 밖(W1 첫 일 7 · 결정 97). 화면 틀과 거절 흐름을 보이려는 목이다 */
export function login({ body, state }: Ctx<LoginBody>) {
  if (state === "forbidden") return fail(403, "BLOCKED", sc.login.blocked)
  const errors: Record<string, string> = {}
  if (!body.email?.trim()) errors.email = sc.login.errors.email
  if (!body.password) errors.password = sc.login.errors.password
  if (Object.keys(errors).length)
    return fail(422, "INVALID", copy.problem.invalid, { errors })
  const s = store()
  const role = LOGIN_ACCOUNTS[body.email!.trim().toLowerCase()]
  if (state === "reject" || !role || body.password !== LOGIN_PASSWORD) {
    s.loginFails++
    const remaining = Math.max(0, LOGIN_TRIES - s.loginFails)
    if (remaining === 0) return fail(423, "LOCKED", sc.login.locked)
    return fail(
      401,
      "WRONG_CREDENTIALS",
      {
        title: sc.login.reject.title,
        detail: sc.login.reject.detail(remaining),
      },
      {
        remaining,
        errors: {
          email: sc.login.errors.wrong,
          password: sc.login.errors.wrong,
        },
      }
    )
  }
  s.loginFails = 0
  return ok({
    next: role === "member" ? "/screens/products" : "/screens/admin",
    ...(state === "warn" ? { warning: sc.login.warn } : {}),
  })
}

// ── 화면1 · 3 상품(웹) ─────────────────────────────────────
export function listProducts({
  query,
  state,
  user,
}: Ctx<undefined>): MockResponse<ProductPage> {
  const q = query.get("q")?.trim() ?? ""
  const sort = query.get("sort") ?? "new"
  const size = Math.min(48, num(query.get("size"), 12))
  const all =
    state === "empty"
      ? []
      : state === "many"
        ? Array.from({ length: MANY }, (_, i) => product(i))
        : Array.from({ length: PRODUCT_COUNT }, (_, i) =>
            state === "long" ? longProduct(product(i), i) : product(i)
          )
  const cat = query.get("cat")
  const inStock = query.get("stock") === "1"
  const hit = all.filter(
    (p) =>
      (!q || `${p.name}${p.code}${p.spec}`.includes(q)) &&
      (!cat || p.category === cat) &&
      (!inStock || p.stock !== "out")
  )
  const cats = (["box", "wrap", "bag"] as const).map((key) => ({
    key,
    count: all.filter((p) => p.category === key).length,
  }))
  const sorted = [...hit].sort((a, b) =>
    sort === "price"
      ? a.price - b.price
      : sort === "-price"
        ? b.price - a.price
        : a.id < b.id
          ? 1
          : -1
  )
  const page = num(query.get("page"), 1)
  return ok({
    items: clone(sorted.slice((page - 1) * size, page * size)),
    total: hit.length,
    allTotal: all.length,
    page,
    size,
    cats,
    isGuest: !user,
    outcome: outcome(state, sc.products.reject, sc.products.warn),
  })
}

export function getProduct({ params, state, user }: Ctx<undefined>) {
  const i = Number(params.id?.replace(/^p/, "")) - 1
  if (
    !Number.isInteger(i) ||
    i < 0 ||
    i >= (state === "many" ? MANY : PRODUCT_COUNT)
  )
    return notFound()
  const base = state === "long" ? longProduct(product(i), i) : product(i)
  const p =
    state === "many"
      ? { ...base, photos: 12 }
      : state === "empty"
        ? { ...base, photos: 0, description: "" }
        : base
  return ok({
    ...clone(p),
    isGuest: !user,
    outcome: outcome(state, sc.detail.reject, sc.detail.warn),
  })
}

export function addToCart({
  body,
  state,
}: Ctx<{ productId: string; qty: number }>) {
  const i = Number(String(body.productId).replace(/^p/, "")) - 1
  if (!(i >= 0 && i < PRODUCT_COUNT)) return notFound()
  const p = product(i)
  if (state === "reject" || p.stock === "out")
    return fail(409, "OUT_OF_STOCK", sc.detail.reject)
  const s = store()
  s.db.cart += Math.max(1, Math.floor(Number(body.qty) || 1))
  return ok({
    count: s.db.cart,
    ...(state === "warn" || p.stock === "low"
      ? { warning: sc.detail.warn }
      : {}),
  })
}
export function requestQuote({
  body,
  state,
}: Ctx<{ productId: string; qty: number }>) {
  const i = Number(String(body.productId).replace(/^p/, "")) - 1
  if (!(i >= 0 && i < PRODUCT_COUNT)) return notFound()
  if (state === "reject") return fail(409, "OUT_OF_STOCK", sc.detail.reject)
  const s = store()
  s.db.quotes++
  return ok(
    {
      id: `QT-${100 + s.db.quotes}`,
      ...(state === "warn" ? { warning: sc.detail.warn } : {}),
    },
    201
  )
}

// ── 화면4 주문서(웹) ───────────────────────────────────────
function checkoutData(state: ScreenState | null): Checkout {
  const n = state === "many" ? 40 : 3
  const lines = Array.from({ length: n }, (_, i) => {
    const p = state === "long" ? longProduct(product(i), i) : product(i)
    return {
      id: p.id,
      name: p.name,
      qty: (i % 3) + 1,
      price: state === "long" ? 310_000_000 : p.price,
    }
  })
  const sum = lines.reduce((a, l) => a + l.qty * l.price, 0)
  const shipping = sum >= 50_000 ? 0 : 3000
  return {
    lines: state === "empty" ? [] : lines,
    total: state === "empty" ? 0 : sum + shipping,
    shipping,
    receiver: {
      name: state === "long" ? longText(0) : "김민지",
      phone: "010-1234-5678",
      zip: "13487",
      address:
        state === "long"
          ? `경기도 성남시 분당구 ${longText(0)}`
          : "경기도 성남시 분당구 판교로 1",
      detail: state === "long" ? longText(1) : "크리돔부빌딩 3층",
    },
    limit: 5_000_000,
  }
}
export function getCheckout({ state }: Ctx<undefined>) {
  return ok({
    ...checkoutData(state),
    outcome: outcome(state, sc.checkout.reject, sc.checkout.warn),
  })
}
type PlaceBody = {
  receiver: {
    name: string
    phone: string
    zip: string
    address: string
    detail: string
  }
  pay: string
  total: number
}
export function placeOrder({ body, state }: Ctx<PlaceBody>) {
  const errors: Record<string, string> = {}
  if (!body.receiver?.name?.trim()) errors.name = sc.checkout.errors.name
  if (!/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(body.receiver?.phone ?? ""))
    errors.phone = sc.checkout.errors.phone
  if (!body.receiver?.detail?.trim()) errors.detail = sc.checkout.errors.detail
  if (!["bill", "card"].includes(body.pay)) errors.pay = sc.checkout.errors.pay
  if (Object.keys(errors).length)
    return fail(422, "INVALID", copy.problem.invalid, { errors })
  const now = checkoutData(null)
  if (state === "reject" || body.total !== now.total)
    return fail(409, "TOTAL_CHANGED", sc.checkout.reject)
  const s = store()
  const id = `A-${String(12 + s.db.placed.size).padStart(3, "0")}`
  const placed = {
    id,
    total: now.total,
    ...(state === "warn" ? { warning: sc.checkout.warn } : {}),
  }
  s.db.placed.set(id, placed)
  return ok(clone(placed), 201)
}
/** 낸 주문(완료 화면) — 명령은 브라우저 쪽 사본에서 돌므로 화면(서버)은 번호 꼴(A-000)만 보고 정적 값으로 낸다.
 *  강제 경고(warn)면 성공 + 경고 */
export function getPlaced({ params, state }: Ctx<undefined>) {
  if (!/^A-\d{3}$/.test(params.id ?? "")) return notFound()
  return ok({
    id: params.id,
    total: checkoutData(null).total,
    ...(state === "warn" ? { warning: sc.checkout.warn } : {}),
  })
}

// ── 화면2 · 상세r 주문(어드민) ─────────────────────────────
const longOrder = (o: Order, i: number): Order => ({
  ...o,
  account: longText(i),
  goods: longText(i + 1),
  memo: longText(i),
  address: `경기도 성남시 분당구 ${longText(i)}`,
  amount: 310_000_000,
})
export function listOrders({ query, state }: Ctx<undefined>) {
  const s = store()
  const base =
    state === "empty"
      ? []
      : state === "many"
        ? Array.from({ length: MANY }, (_, i) => s.db.orders[i] ?? order(i))
        : s.db.orders.map((o, i) => (state === "long" ? longOrder(o, i) : o))
  const q = query.get("q")?.trim() ?? ""
  const st = query.get("st") ?? ""
  const sort = query.get("sort") ?? "-date"
  const size = [10, 25, 50].includes(Number(query.get("size")))
    ? Number(query.get("size"))
    : 10
  const hit = base.filter(
    (o) =>
      (!q || `${o.id}${o.account}${o.goods}`.includes(q)) &&
      (!st || o.status === st)
  )
  const key = sort.replace("-", "") as "date" | "amount"
  const dir = sort.startsWith("-") ? -1 : 1
  const rows = [...hit].sort((a, b) =>
    a[key] < b[key] ? -dir : a[key] > b[key] ? dir : a.id < b.id ? -1 : 1
  )
  const page = num(query.get("page"), 1)
  return ok({
    items: clone(rows.slice((page - 1) * size, page * size)),
    total: hit.length,
    allTotal: base.length,
    page,
    size,
    outcome: outcome(state, sc.orders.reject, sc.orders.warn),
  })
}
const findOrder = (id: string) => store().db.orders.find((o) => o.id === id)
export function getOrder({ params, state, user }: Ctx<undefined>) {
  const o = findOrder(params.id)
  if (!o) return notFound()
  let v: Order = state === "long" ? longOrder(o, 0) : o
  if (state === "many")
    v = {
      ...v,
      activity: Array.from({ length: 200 }, (_, i) => ({
        ...o.activity[i % 2],
        what: `${o.activity[i % 2].what} (${i + 1})`,
      })),
    }
  if (state === "empty")
    v = { ...v, activity: [], file: null, memo: "", phone: "" }
  return ok({
    ...clone(v),
    canEdit: user?.role === "admin",
    outcome: outcome(state, sc.order.reject, sc.order.warn),
  })
}
export function approveOrder({
  params,
  body,
  state,
}: Ctx<{ version: number }>) {
  const o = findOrder(params.id)
  if (!o) return notFound()
  if (body.version !== o.version) return changed()
  if (state === "reject" || o.status !== "waiting")
    return fail(409, "ALREADY_PROCESSED", sc.order.reject)
  o.status = "ready" satisfies OrderStatus
  o.version++
  o.activity = [
    {
      who: "박서준",
      what: sc.order.approvedActivity,
      at: "2026-11-27T10:00:00+09:00",
      atText: "2026.11.27 10:00",
    },
    ...o.activity,
  ]
  return ok({
    ...clone(o),
    ...(state === "warn" ? { warning: sc.order.warn } : {}),
  })
}
export function saveOrderMemo({
  params,
  body,
  state,
}: Ctx<{ memo: string; phone: string; version: number }>) {
  const o = findOrder(params.id)
  if (!o) return notFound()
  if (body.version !== o.version) return changed()
  if (state === "reject") return fail(409, "MEMO_LOCKED", sc.order.memoReject)
  if (body.phone && !/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(body.phone))
    return fail(422, "INVALID", copy.problem.invalid, {
      errors: { phone: sc.order.errors.phone },
    })
  o.memo = String(body.memo ?? "")
  o.phone = String(body.phone ?? "")
  o.version++
  return ok({
    ...clone(o),
    ...(state === "warn" ? { warning: sc.order.warn } : {}),
  })
}

// ── 등록r 상품 등록 · 사진(어드민) ───────────────────────
export function getDraft({ state }: Ctx<undefined>) {
  const db = store().db
  return ok({
    ...photoSet(db),
    ...(state === "empty" ? { photos: [], cover: null } : {}),
    outcome: outcome(state, sc.create.reject, sc.create.warn),
  })
}
type CreateBody = {
  name: string
  code: string
  price: string
  stock: string
  category: string
  description: string
}
export function createProduct({ body, state }: Ctx<CreateBody>) {
  const errors: Record<string, string> = {}
  if (!body.name?.trim()) errors.name = sc.create.errors.name
  if (!/^KD-\d{5}$/.test(body.code ?? "")) errors.code = sc.create.errors.code
  if (!(Number(body.price) > 0)) errors.price = sc.create.errors.price
  if (Object.keys(errors).length)
    return fail(422, "INVALID", copy.problem.invalid, { errors })
  const db = store().db
  if (state === "reject" || db.codes.has(body.code))
    return fail(409, "CODE_TAKEN", sc.create.reject)
  db.codes.add(body.code)
  return ok(
    {
      id: `p${9000 + db.codes.size}`,
      ...(state === "warn" ? { warning: sc.create.warn } : {}),
    },
    201
  )
}
/** 사진 묶음의 응답 — 목록 · 대표 · 판 */
const photoSet = (db: ReturnType<typeof store>["db"]) => ({
  photos: clone(db.photos),
  cover: db.photosCover,
  version: db.photosVersion,
})
export function uploadPhoto({
  body,
  state,
}: Ctx<{ name: string; replace?: string }>) {
  const db = store().db
  if (state === "reject") return fail(409, "TOO_MANY", sc.create.photoReject)
  if (!body.replace && db.photos.length >= 10)
    return fail(409, "TOO_MANY", sc.create.photoReject)
  const i = db.photos.length + db.photosVersion
  const p = {
    id: `ph${100 + i}`,
    name: String(body.name || "사진.png"),
    src: newPhotoSrc(`새 ${i}`, (i * 61) % 360),
  }
  if (body.replace) {
    if (!db.photos.some((x) => x.id === body.replace)) return notFound()
    db.photos = db.photos.map((x) => (x.id === body.replace ? p : x))
    if (db.photosCover === body.replace) db.photosCover = p.id
  } else db.photos.push(p)
  db.photosCover ??= p.id
  db.photosVersion++
  return ok({ photo: clone(p), ...photoSet(db) }, 201)
}
/** 삭제 — 판이 다르면 409. 대표를 지우면 남은 첫 장이 대표 */
export function deletePhoto({ params, body }: Ctx<{ version: number }>) {
  const db = store().db
  if (body.version !== db.photosVersion) return changed()
  if (!db.photos.some((p) => p.id === params.id)) return notFound()
  db.photos = db.photos.filter((p) => p.id !== params.id)
  if (db.photosCover === params.id) db.photosCover = db.photos[0]?.id ?? null
  db.photosVersion++
  return ok(photoSet(db))
}
/** 순서 바꾸기 · 대표 고르기 — 같은 사진들의 새 차례만 받는다. 판이 다르면 409 */
export function arrangePhotos({
  body,
  state,
}: Ctx<{ order: string[]; cover: string | null; version: number }>) {
  const db = store().db
  if (body.version !== db.photosVersion) return changed()
  if (state === "reject")
    return fail(409, "ARRANGE_LOCKED", sc.create.arrangeReject)
  const ids = db.photos.map((p) => p.id)
  if (
    body.order?.length !== ids.length ||
    !body.order.every((id) => ids.includes(id)) ||
    (body.cover !== null && !ids.includes(body.cover))
  )
    return fail(422, "INVALID", copy.problem.invalid)
  db.photos = body.order.map((id) => db.photos.find((p) => p.id === id)!)
  db.photosCover = body.cover
  db.photosVersion++
  return ok(photoSet(db))
}

// ── 화면5 설정(어드민) ───────────────────────────────────
export function getSettings({ state, user }: Ctx<undefined>) {
  const db = store().db
  const v = clone(db.settings)
  if (state === "empty") v.manager.phone = ""
  else if (!v.manager.phone) v.manager.phone = ""
  const addresses =
    state === "many"
      ? Array.from({ length: 6 }, (_, i) => ({
          id: `address-${i + 1}`,
          label: sc.settings.addressLabel(i + 1),
          address: db.addresses[i] ?? `경기도 성남시 분당구 판교로 ${i + 1}`,
        }))
      : undefined
  if (state === "long") {
    v.manager.name = longText(0)
    v.company.name = longText(0)
    v.company.address = `경기도 성남시 분당구 ${longText(1)}`
    v.manager.email = `${longText(1).toLowerCase()}@example.com`
  }
  return ok({
    ...v,
    addresses,
    canEdit: user?.role === "admin",
    outcome: outcome(state, sc.settings.reject, sc.settings.warn),
  } satisfies Settings)
}
type SectionBody = { values: Record<string, string>; version: number }
export function saveSettings({ params, body, state }: Ctx<SectionBody>) {
  const db = store().db
  if (body.version !== db.settings.version) return changed()
  const v = body.values ?? {}
  const errors: Record<string, string> = {}
  if (params.section === "manager") {
    if (!v.name?.trim()) errors.name = sc.settings.errors.name
    if (v.phone && !/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v.phone))
      errors.phone = sc.settings.errors.phone
  } else if (params.section === "company") {
    if (!/^\d{3}-\d{2}-\d{5}$/.test(v.bizNo ?? ""))
      errors.bizNo = sc.settings.errors.bizNo
  } else if (/^address-[1-6]$/.test(params.section)) {
    if (!v.address?.trim()) errors.address = sc.settings.errors.address
  } else if (params.section === "password") {
    if (v.current !== "password1") errors.current = sc.settings.errors.current
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(v.next ?? ""))
      errors.next = sc.settings.errors.next
  } else return notFound()
  if (Object.keys(errors).length)
    return fail(422, "INVALID", copy.problem.invalid, { errors })
  if (state === "reject") return fail(409, "SECTION_LOCKED", sc.settings.reject)
  if (params.section === "manager")
    db.settings.manager = {
      name: v.name,
      phone: v.phone ?? "",
      email: db.settings.manager.email,
    }
  if (params.section === "company")
    db.settings.company = {
      ...db.settings.company,
      name: v.name ?? db.settings.company.name,
      bizNo: v.bizNo,
    }
  if (params.section === "password")
    db.settings.password = { changed: "2026.11.27" }
  if (params.section.startsWith("address-"))
    db.addresses[Number(params.section.slice(8)) - 1] = v.address
  db.settings.version++
  return ok({
    ...clone(db.settings),
    canEdit: true,
    ...(state === "warn" ? { warning: sc.settings.warn } : {}),
  })
}
export function saveNotify({
  body,
  state,
}: Ctx<{ key: "order" | "ad"; value: boolean }>) {
  const db = store().db
  if (state === "reject")
    return fail(409, "NOTIFY_LOCKED", sc.settings.notifyReject)
  if (body.key !== "order" && body.key !== "ad")
    return fail(422, "INVALID", copy.problem.invalid)
  db.settings.notify[body.key] = Boolean(body.value)
  return ok({ notify: clone(db.settings.notify) })
}

// ── 화면7 대시보드(어드민) ───────────────────────────────
export function getDashboard({
  state,
}: Ctx<undefined>): MockResponse<Dashboard> {
  const big = state === "long"
  // 남은 수는 주문 데이터에서 센다 — 처리하고 돌아오면 줄어든다(C-030 흐름)
  const orders = store().db.orders
  const waiting = orders.filter((o) => o.status === "waiting").length
  const ready = orders.filter((o) => o.status === "ready").length
  const todo =
    state === "empty"
      ? []
      : [
          {
            id: "waiting",
            label: sc.dashboard.todo.waiting,
            count: state === "many" ? 120 : waiting,
            href: "/screens/admin/orders?st=waiting",
          },
          {
            id: "ready",
            label: sc.dashboard.todo.ready,
            count: ready,
            href: "/screens/admin/orders?st=ready",
          },
          {
            id: "ask",
            label: big ? longText(0) : sc.dashboard.todo.ask,
            count: 3,
            href: "/screens/admin/applications",
          },
        ]
  return ok({
    todo,
    tiles: [
      {
        id: "orders",
        label: sc.dashboard.tiles.orders,
        value: big ? 1_234_567 : 24,
        unit: "건",
        href: "/screens/admin/orders",
      },
      {
        id: "waiting",
        label: sc.dashboard.tiles.waiting,
        value: todo[0]?.count ?? 0,
        unit: "건",
        href: "/screens/admin/orders?st=waiting",
      },
      {
        id: "ready",
        label: sc.dashboard.tiles.ready,
        value: todo[1]?.count ?? 0,
        unit: "건",
        href: "/screens/admin/orders?st=ready",
      },
      {
        id: "month",
        label: big ? longText(0) : sc.dashboard.tiles.month,
        value: big ? 48_200_000_000 : 48_200_000,
        unit: "원",
        href: "/screens/admin/reports",
      },
    ],
    sales: {
      today: {
        net: "1,284,500원",
        paid: "1,404,500원",
        count: "12건",
        back: "− 120,000원",
      },
      month: {
        net: big ? "48,200,000,000원" : "48,200,000원",
        paid: big ? "120,000,000,000원" : "52,100,000원",
        count: "1,204건",
        back: "0원",
      },
    },
    chart: [6, 7, 8, 9, 10, 11].map((m, i) => ({
      label: `${m}월`,
      value: [32, 41, 38, 45, 52, 48][i],
    })),
    chartFailed: state === "reject",
    outcome: outcome(state, sc.dashboard.reject, sc.dashboard.warn),
  })
}

// ── 3A 신청서(어드민) ────────────────────────────────────
export function listApplications({ state, user }: Ctx<undefined>) {
  const db = store().db
  const items: Application[] =
    state === "empty"
      ? []
      : state === "many"
        ? Array.from(
            { length: 60 },
            (_, i) => db.applications[i] ?? application(i)
          )
        : state === "long"
          ? db.applications.map((a, i) => ({
              ...a,
              title: longText(i),
              applicant: longText(i + 1),
              memo: longText(i),
            }))
          : db.applications
  return ok({
    items: clone(items),
    canEdit: user?.role === "admin",
    outcome: outcome(state, sc.applications.reject, sc.applications.warn),
  })
}
type AppBody = {
  status: Application["status"]
  memo: string
  people: string
  version: number
}
export function saveApplication({ params, body, state }: Ctx<AppBody>) {
  const a = store().db.applications.find((x) => x.id === params.id)
  if (!a) return notFound()
  if (body.version !== a.version) return changed()
  if (!/^\d{1,4}$/.test(String(body.people ?? "")))
    return fail(422, "INVALID", copy.problem.invalid, {
      errors: { people: sc.applications.errors.people },
    })
  if (state === "reject")
    return fail(409, "APPLICATION_CLOSED", sc.applications.reject)
  a.status = body.status
  a.memo = String(body.memo ?? "")
  a.people = String(body.people)
  a.version++
  return ok({
    ...clone(a),
    ...(state === "warn" ? { warning: sc.applications.warn } : {}),
  })
}

// ── 1B · 2A 문서 검토(어드민) ────────────────────────────
export function getReview({
  params,
  state,
}: Ctx<undefined>): MockResponse<Review> {
  const db = store().db
  const n = Number(params.id)
  if (!(n >= 1 && n <= 3)) return notFound() as never
  const comments =
    state === "empty"
      ? []
      : state === "many"
        ? Array.from({ length: 300 }, (_, i) => comment(i))
        : state === "long"
          ? db.review.comments.map((c, i) => ({ ...c, text: longText(i) }))
          : db.review.comments
  return ok({
    id: String(n),
    title: state === "long" ? longText(0) : sc.review.docTitle(n),
    doc: (state === "many"
      ? Array.from({ length: 40 }, (_, i) => REVIEW_DOC[i % REVIEW_DOC.length])
      : REVIEW_DOC
    ).map(([heading, body]) => ({
      heading,
      body: state === "long" ? `${body} ${longText(1)}` : body,
    })),
    comments: clone(comments),
    score: clone(db.review.score),
    prev:
      n > 1
        ? {
            href: `/screens/admin/review/${n - 1}`,
            title: sc.review.docTitle(n - 1),
          }
        : null,
    next:
      n < 3
        ? {
            href: `/screens/admin/review/${n + 1}`,
            title: sc.review.docTitle(n + 1),
          }
        : null,
    version: db.review.version,
    outcome: outcome(state, sc.review.reject, sc.review.warn),
  })
}
export function addComment({ body, state }: Ctx<{ text: string }>) {
  const text = String(body.text ?? "").trim()
  if (!text)
    return fail(422, "INVALID", copy.problem.invalid, {
      errors: { text: sc.review.errors.text },
    })
  if (state === "reject") return fail(409, "REVIEW_CLOSED", sc.review.reject)
  const db = store().db
  const c = {
    id: `c${db.review.comments.length + 1}`,
    who: "박서준",
    text,
    atText: "2026.11.27 10:00",
  }
  db.review.comments.push(c)
  return ok(
    {
      comment: clone(c),
      ...(state === "warn" ? { warning: sc.review.warn } : {}),
    },
    201
  )
}
export function saveScore({
  body,
  state,
}: Ctx<{ value: number; note: string; version: number }>) {
  const db = store().db
  if (body.version !== db.review.version) return changed()
  const v = Number(body.value)
  if (!(Number.isInteger(v) && v >= 1 && v <= 5))
    return fail(422, "INVALID", copy.problem.invalid, {
      errors: { value: sc.review.errors.score },
    })
  if (state === "reject") return fail(409, "REVIEW_CLOSED", sc.review.reject)
  db.review.score = { value: v, note: String(body.note ?? "") }
  db.review.version++
  return ok({
    score: clone(db.review.score),
    version: db.review.version,
    ...(state === "warn" ? { warning: sc.review.warn } : {}),
  })
}

// ── 5A 보고(어드민) ──────────────────────────────────────
export function getReport({ state }: Ctx<undefined>): MockResponse<Report> {
  const tables = reportTables(state === "many" ? 200 : 6).map((t, ti) => {
    if (state === "empty" && ti === 3) return { ...t, rows: [] }
    if (state === "reject" && ti === 1) return { ...t, rows: [], failed: true }
    if (state === "long")
      return {
        ...t,
        title: ti === 0 ? `${t.title} ${longText(0)}` : t.title,
        rows: t.rows.map((r, i) => ({ ...r, [t.columns[0].id]: longText(i) })),
      }
    return t
  })
  return ok({
    title: sc.report.title,
    tables,
    outcome: outcome(state, sc.report.reject, sc.report.warn),
  })
}

export { dateText, won }
