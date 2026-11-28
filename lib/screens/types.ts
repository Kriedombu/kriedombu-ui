// 견본 화면과 목이 함께 쓰는 모양 — 목(lib/mock)이 이 모양의 복사본을 내보내고(C-026 ①) 화면은 견본 연결층(app/(sample)/_sample)으로만 받는다
// 업무 값(가격 규칙 · 상태 이름 · 사진 주소)은 견본 값이다(화면 정리 가정 A1)

/** 화면을 강제하는 상태(?state= — 검토 모드에서만) */
export type ScreenState =
  | "empty"
  | "loading"
  | "error"
  | "reject"
  | "success"
  | "warn"
  | "guest"
  | "forbidden"
  | "many"
  | "long"

/** 목의 문제 응답 — RFC 9457 + code */
export type Problem = {
  type: string
  title: string
  status: number
  code: string
  detail?: string
  /** 칸마다 오류 — 서버 검사 */
  errors?: Record<string, string>
  /** 로그인 거절의 남은 시도 */
  remaining?: number
}

/** 결과 — 성공 { ok, status, data } · 실패 { ok: false, status, problem } · 끊김 status 0 */
export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; problem: Problem }

/** 강제한 명령 결과(거절 · 성공 · 성공 + 경고) — 검토 모드에서 조회 응답에 실린다 */
export type Outcome =
  | { kind: "reject"; problem: Problem }
  | { kind: "success" }
  | { kind: "warn"; warning: { title: string; detail?: string } }

export type Role = "member" | "admin" | "viewer"
export type Me = { id: string; name: string; role: Role; email: string }

export type Stock = "in" | "low" | "out"
export type Product = {
  id: string
  name: string
  code: string
  spec: string
  price: number
  stock: Stock
  isNew: boolean
  category: "box" | "wrap" | "bag"
  photos: number
  description: string
}
export type ProductPage = {
  items: Product[]
  total: number
  allTotal: number
  page: number
  size: number
  /** 분류마다 수(조건 전) */
  cats: { key: Product["category"]; count: number }[]
  /** 손님이면 값 대신 안내(앱 글) */
  isGuest: boolean
  outcome?: Outcome
}
export type ProductDetail = Product & {
  isGuest: boolean
  outcome?: Outcome
}

export type OrderStatus = "paid" | "waiting" | "ready" | "shipped" | "canceled"
export type OrderLine = { name: string; qty: number; price: number }
export type Activity = { who: string; what: string; at: string; atText: string }
export type Order = {
  id: string
  account: string
  goods: string
  status: OrderStatus
  amount: number
  date: string
  dateText: string
  manager: string
  phone: string
  address: string
  memo: string
  lines: OrderLine[]
  activity: Activity[]
  file: { name: string; size: number; href: string } | null
  version: number
}
export type OrderPage = {
  items: Order[]
  total: number
  allTotal: number
  page: number
  size: number
  outcome?: Outcome
}
export type OrderDetail = Order & { canEdit: boolean; outcome?: Outcome }

export type CheckoutLine = {
  id: string
  name: string
  qty: number
  price: number
}
export type Checkout = {
  lines: CheckoutLine[]
  /** 서버가 정한 합계 — 주문할 때 함께 보내 바뀌었는지 본다 */
  total: number
  shipping: number
  receiver: {
    name: string
    phone: string
    zip: string
    address: string
    detail: string
  }
  limit: number
  outcome?: Outcome
}
export type PlacedOrder = {
  id: string
  total: number
  warning?: { title: string; detail?: string }
}

export type Settings = {
  manager: { name: string; phone: string; email: string }
  company: { name: string; bizNo: string; address: string }
  password: { changed: string }
  notify: { order: boolean; ad: boolean }
  /** 많음 — 배송지 구역들 */
  addresses?: { id: string; label: string; address: string }[]
  version: number
  canEdit: boolean
  outcome?: Outcome
}

export type Dashboard = {
  todo: { id: string; label: string; count: number; href: string }[]
  tiles: {
    id: string
    label: string
    value: number
    unit: string
    href: string
  }[]
  sales: {
    today: { net: string; paid: string; count: string; back: string }
    month: { net: string; paid: string; count: string; back: string }
  }
  chart: { label: string; value: number }[]
  chartFailed: boolean
  outcome?: Outcome
}

export type Photo = { id: string; name: string; src: string }
export type PhotoSet = {
  photos: Photo[]
  cover: string | null
  version: number
}
export type ProductDraft = PhotoSet & { outcome?: Outcome }

export type Application = {
  id: string
  title: string
  applicant: string
  date: string
  dateText: string
  status: "new" | "review" | "done"
  memo: string
  people: string
  version: number
}
export type ApplicationPage = {
  items: Application[]
  outcome?: Outcome
  canEdit: boolean
}

export type Comment = { id: string; who: string; text: string; atText: string }
export type Review = {
  id: string
  title: string
  doc: { heading: string; body: string }[]
  comments: Comment[]
  score: { value: number | null; note: string }
  prev: { href: string; title: string } | null
  next: { href: string; title: string } | null
  version: number
  outcome?: Outcome
}

export type ReportTable = {
  id: string
  title: string
  columns: { id: string; label: string; isNumeric?: boolean }[]
  rows: Record<string, string>[]
  failed?: boolean
}
export type Report = { title: string; tables: ReportTable[]; outcome?: Outcome }
