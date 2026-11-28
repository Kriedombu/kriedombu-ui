// 견본 데이터의 상태 — 정적 값(seed)에서 시작한다. HTTP 목 API · 목 리셋 · 시험 로그인은 뺐다(결정 97)
// - 화면(서버)은 이 값을 읽기만 한다 — 고치는 명령은 브라우저 쪽 사본에서만 돈다(새로 고침하면 처음 값)
// - 내보낼 때는 늘 복사본(C-026 ①) — 받은 쪽이 고쳐도 상태가 바뀌지 않는다
// - 같은 Idempotency-Key: 같은 내용이면 처음 결과를 그대로, 다른 내용이면 422, 아직 처리 중이면 그 처리를 기다려 같은 결과
// - 누구인가: 검토 모드에서만 그 화면의 기본 사용자(웹 member · 어드민 admin) 또는 검토 막대가 고른 사용자(쿠키 kui-user). 일반 빌드는 손님
import type { Me, Order, Photo, Role } from "@/lib/screens/types"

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
  /** 주문서에서 낸 주문 */
  placed: Map<
    string,
    { id: string; total: number; warning?: { title: string; detail?: string } }
  >
  cart: number
  /** 많음 상태의 배송지 구역 */
  addresses: string[]
  quotes: number
}

type Store = {
  db: Db
  idem: Map<string, Saved | Promise<Saved>>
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
/** 로그인 화면(화면6)이 받는 견본 계정 — 비밀번호 password1 */
export const LOGIN_ACCOUNTS: Record<string, Role> = {
  "manager@example.com": "admin",
  "minji@example.com": "member",
  "viewer@example.com": "viewer",
}
export const LOGIN_PASSWORD = "password1"
export const LOGIN_TRIES = 5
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
  }
}

/** 검토 막대가 고른 사용자 쿠키 — 검토 모드에서만 읽는다(일반 빌드는 값이 있어도 손님 · check:review-off) */
export const USER_COOKIE = "kui-user"
/** 고른 사용자 값 — 견본 사용자 id 또는 손님(guest) */
export type UserChoice = Role | "guest"
export const isUserChoice = (v: unknown): v is UserChoice =>
  v === "guest" || (typeof v === "string" && v in USERS)

const g = globalThis as unknown as { __kuiMock?: Store }
/** 한 실행(서버 프로세스 · 브라우저 탭)에 하나 — globalThis: 화면 번들이 나뉘어도 같은 값 */
export function store(): Store {
  return (g.__kuiMock ??= { db: seed(), idem: new Map(), loginFails: 0 })
}
export const clone = <T>(v: T): T => structuredClone(v)

/**
 * 누구인가 — 강제 손님(state guest)이면 null. 검토 모드에서만 고른 사용자(choice) → 그 화면의 기본 사용자(fallback). 일반 빌드는 손님
 */
export function userFor(
  review: boolean,
  fallback: Role,
  choice: UserChoice | null,
  guest: boolean
): Me | null {
  if (guest || !review || choice === "guest") return null
  return clone(USERS[choice ?? fallback])
}
