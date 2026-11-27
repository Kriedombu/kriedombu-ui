// 견본 목 서버의 상태 — 한 프로세스에 하나(globalThis: Route Handler와 화면이 서로 다른 번들이라 모듈 변수로는 나뉜다)
// - 내보낼 때는 늘 복사본(C-026 ①) — 받은 쪽이 고쳐도 목 상태가 바뀌지 않는다
// - 같은 Idempotency-Key: 같은 내용이면 처음 응답을 그대로(그사이 상태가 바뀌었어도 — C-026 ②), 다른 내용이면 422,
//   아직 처리 중이면 그 처리를 기다려 같은 응답(동시 요청 줄)
// - 검토 모드에서만: 상태 강제(머리글 x-kui-state) · 고장 흉내(POST /api/review/fault) · 시험 로그인 · 목 리셋 · 기본 사용자
import { REVIEW_MODE } from "@/app/_review/mode"
import { SESSION_COOKIE } from "@/lib/api/session"
import { copy } from "@/lib/screens/copy"
import type { Me, Order, Photo, Role, ScreenState } from "@/lib/screens/types"

import {
  APPLICATION_COUNT,
  ORDER_COUNT,
  application,
  comment,
  order,
  photo,
} from "./seed"

export type Saved = {
  sig: string
  status: number
  body: unknown
}
export type FaultKind = "server" | "lost" | "conflict"
type Fault = { kind: FaultKind; path: string; left: number }

type Db = {
  orders: Order[]
  settings: {
    manager: { name: string; phone: string; email: string }
    company: { name: string; bizNo: string; address: string }
    password: { changed: string }
    notify: { order: boolean; ad: boolean }
    version: number
  }
  photos: Photo[]
  photosVersion: number
  photosCover: string | null
  applications: ReturnType<typeof application>[]
  review: {
    comments: ReturnType<typeof comment>[]
    score: { value: number | null; note: string }
    version: number
  }
  /** 견본 상품 코드 — 등록에서 겹치면 거절 */
  codes: Set<string>
  /** 주문서에서 낸 주문(완료 화면이 다시 읽는다) */
  placed: Map<
    string,
    { id: string; total: number; warning?: { title: string; detail?: string } }
  >
  cart: number
  /** 많음 상태의 배송지 구역 */
  addresses: string[]
  quotes: number
  /** 화면 하나에 쌓인 효과 수(시험이 센다) */
  effects: Record<string, number>
}

type Store = {
  db: Db
  idem: Map<string, Saved | Promise<Saved>>
  faults: Fault[]
  sessions: Map<string, string>
  loginFails: number
}

const USERS: Record<Role, Me> = {
  member: {
    id: "member",
    name: "김민지",
    role: "member",
    email: "minji@example.com",
  },
  admin: {
    id: "admin",
    name: "박서준",
    role: "admin",
    email: "manager@example.com",
  },
  viewer: {
    id: "viewer",
    name: "이도윤",
    role: "viewer",
    email: "viewer@example.com",
  },
}
export const SAMPLE_USERS = (Object.keys(USERS) as Role[]).map((id) => ({
  id,
  label: copy.users[id],
}))
/** 로그인 화면(화면6)이 받는 견본 계정 — 비밀번호 password1 */
export const LOGIN_ACCOUNTS: Record<string, Role> = {
  "manager@example.com": "admin",
  "minji@example.com": "member",
  "viewer@example.com": "viewer",
}
export const LOGIN_PASSWORD = "password1"
export const LOGIN_TRIES = 5
/** 시험 로그인의 「로그인 안 함」 — 기본 사용자를 쓰지 않는 손님 */
export const GUEST_TOKEN = "guest"

function seed(): Db {
  return {
    orders: Array.from({ length: ORDER_COUNT }, (_, i) => order(i)),
    settings: {
      manager: {
        name: "김민지",
        phone: "010-1234-5678",
        email: "minji@example.com",
      },
      company: {
        name: "크리돔부상사",
        bizNo: "123-45-67890",
        address: "경기도 성남시 분당구 판교로 1",
      },
      password: { changed: "2026.08.01" },
      notify: { order: true, ad: false },
      version: 1,
    },
    photos: [0, 1, 2].map(photo),
    photosVersion: 1,
    photosCover: "ph1",
    applications: Array.from({ length: APPLICATION_COUNT }, (_, i) =>
      application(i)
    ),
    review: {
      comments: [0, 1, 2, 3, 4].map(comment),
      score: { value: null, note: "" },
      version: 1,
    },
    codes: new Set(["KD-01000", "KD-01007"]),
    placed: new Map(),
    cart: 0,
    addresses: [],
    quotes: 0,
    effects: {},
  }
}

/** 목 칸 이름 — 검토 모드에서만 쿠키 kui-ns로 나눈다(동시에 도는 시험이 서로의 데이터를 바꾸지 않게). 없으면 기본 칸 */
const NS_COOKIE = "kui-ns"
const g = globalThis as unknown as {
  __kuiMock?: Map<string, Store>
  __kuiSessions?: Map<string, string>
}
/** 로그인 토큰은 칸과 상관없이 하나 */
const sessions = () => (g.__kuiSessions ??= new Map())
function nsOf(req: Request) {
  if (!REVIEW_MODE) return "default"
  const v = cookieValue(req, NS_COOKIE)
  return v && /^[\w-]{1,64}$/.test(v) ? v : "default"
}
export function store(req: Request): Store {
  const all = (g.__kuiMock ??= new Map())
  const ns = nsOf(req)
  let s = all.get(ns)
  if (!s) {
    // 칸이 끝없이 늘지 않게 — 오래된 시험 칸부터 걷는다
    if (all.size > 200)
      all.delete([...all.keys()].find((k) => k !== "default")!)
    s = {
      db: seed(),
      idem: new Map(),
      faults: [],
      sessions: sessions(),
      loginFails: 0,
    }
    all.set(ns, s)
  }
  return s
}
/** 목 리셋 — 그 칸의 데이터 · 키 · 고장 · 로그인 실패 수를 처음으로(로그인 쿠키는 남긴다) */
export function reset(req: Request) {
  const s = store(req)
  s.db = seed()
  s.idem.clear()
  s.faults = []
  s.loginFails = 0
}
export const clone = <T>(v: T): T => structuredClone(v)
export function effect(req: Request, name: string) {
  const e = store(req).db.effects
  e[name] = (e[name] ?? 0) + 1
}

/** 강제한 상태 — 검토 모드에서만 받는다 */
export function forcedState(req: Request): ScreenState | null {
  if (!REVIEW_MODE) return null
  return (req.headers.get("x-kui-state") as ScreenState | null) || null
}

function cookieValue(req: Request, name: string) {
  const raw = req.headers.get("cookie") ?? ""
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=")
    if (k === name) return decodeURIComponent(v.join("="))
  }
  return undefined
}
const cookieOf = (req: Request) => cookieValue(req, SESSION_COOKIE)

/** 누구인가 — 쿠키(로그인 화면 · 시험 로그인이 준 무작위 토큰) → 사용자. 강제 손님이면 null.
 *  쿠키가 없으면 검토 모드에서만 그 화면의 기본 사용자(웹 member · 어드민 admin), 일반 빌드는 손님 */
export function resolveUser(req: Request, fallback: Role): Me | null {
  if (forcedState(req) === "guest") return null
  const token = cookieOf(req)
  if (token) {
    if (REVIEW_MODE && token === GUEST_TOKEN) return null
    const id = sessions().get(token) as Role | undefined
    return id ? clone(USERS[id]) : null
  }
  return REVIEW_MODE ? clone(USERS[fallback]) : null
}
export function newSession(role: Role) {
  const token = crypto.randomUUID()
  sessions().set(token, role)
  return token
}
export function userById(id: string): Me | null {
  return id in USERS ? clone(USERS[id as Role]) : null
}

/** 고장 흉내를 걸어 둔다(검토 모드) — path로 시작하는 요청 n번 */
export function addFault(
  req: Request,
  kind: FaultKind,
  path: string,
  times: number
) {
  store(req).faults.push({ kind, path, left: times })
}
export function takeFault(req: Request): FaultKind | null {
  if (!REVIEW_MODE) return null
  const path = new URL(req.url).pathname
  const s = store(req)
  const f = s.faults.find((x) => path.startsWith(x.path) && x.left > 0)
  if (!f) return null
  f.left--
  s.faults = s.faults.filter((x) => x.left > 0)
  return f.kind
}
