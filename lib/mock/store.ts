// 목 서버의 상태 — 견본 목 데이터(lib/sample/fixtures/sample.json)에서 시작한다. 신청 · 취소가 여기를 바꾼다
// 라우트 핸들러와 서버 화면은 번들이 달라도 한 프로세스다 — 같은 상태를 보도록 globalThis에 둔다.
// 서버를 다시 띄우거나 검토 도구의 「처음 상태로」(POST /api/review/reset)면 처음으로 돌아간다
import "server-only"

import fixture from "@/lib/sample/fixtures/sample.json"
import type {
  Category,
  Location,
  RequestOption,
  RequestStatus,
  Settings,
  UnitKind,
  UserTier,
} from "@/lib/api/types"

export type StoredUser = {
  id: string
  name: string
  tier: UserTier
  /** 검토 막대에 보이는 짧은 설명(계약 밖) */
  short: string
  story: string
}
export type StoredItem = {
  id: string
  title: string
  subtitle: string
  categoryId: string
}
export type StoredUnit = {
  id: string
  itemId: string
  locationId: string
  kind: UnitKind
  inUse: boolean
}
export type StoredRequest = {
  id: string
  userId: string
  unitId: string
  option: RequestOption
  createdAt: string
  endsAt: string | null
  status: RequestStatus
}

export const settings: Settings = fixture.settings
export const locations: Location[] = fixture.locations
export const categories: Category[] = fixture.categories
export const users = fixture.users as StoredUser[]
export const items: StoredItem[] = fixture.items
export const units = fixture.units as StoredUnit[]

type Remembered = { fingerprint: string; status: number; body: unknown }

type State = {
  requests: StoredRequest[]
  /** Idempotency-Key → 처음 결과 */
  idempotency: Map<string, Remembered>
  seq: number
  /** 검토 전용 — 목록 응답의 쪽 크기 상한(서버가 요청보다 작게 깎아 답하는 모양 · POST /api/review/page-size · backlog 51). null이면 요청 그대로 */
  pageSizeCap: number | null
}

function initial(): State {
  return {
    requests: structuredClone(fixture.requests) as StoredRequest[],
    idempotency: new Map(),
    seq: fixture.requests.length + 1,
    pageSizeCap: null,
  }
}

const g = globalThis as unknown as { __sampleMockState?: State }

export function state(): State {
  g.__sampleMockState ??= initial()
  return g.__sampleMockState
}

export function resetState() {
  g.__sampleMockState = initial()
}
