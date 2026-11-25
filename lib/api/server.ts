// 서버 화면이 부르는 조회 — 계약(contract/openapi.yaml)의 연산 이름 · 응답 모양 그대로(타입은 schema.d.ts에서)
// 템플릿 단계는 같은 프로세스의 목(lib/mock/service.ts)을 바로 부른다 — 서버 컴포넌트는 자기 Route Handler를
// HTTP로 거치지 않고 원천에서 가져온다(Next 문서 guides/backend-for-frontend 「Server Components」).
// 실제 백엔드가 생기면 call만 fetch(백엔드 주소 + 경로, 쿠키 전달)로 바꾼다 — 부르는 쪽 화면은 그대로다.
// 그때 응답은 브라우저 명령과 같은 규칙으로 읽는다: lib/api/client.ts의 interpret(2xx는 JSON만 성공 · problem은 Content-Type까지 · backlog 39)
// Next 데이터 캐시(fetch 캐시 옵션 · unstable_cache · "use cache")는 쓰지 않는다(CLAUDE.md 「App Router 보수적 규칙」)
import "server-only"

import { sessionCookie } from "@/lib/mock/http"
import type { MockResponse } from "@/lib/mock/http"
import * as mock from "@/lib/mock/service"

import type { ApiResult, ItemQuery, OkBody, Problem } from "./types"

async function call<T, P extends Problem>(
  run: (session: string | undefined) => MockResponse<T, P>
): Promise<ApiResult<T, P>> {
  const r = run(await sessionCookie())
  return r.ok
    ? { ok: true, status: r.status, data: r.body }
    : { ok: false, status: r.status, problem: r.body }
}

/** GET /me — 로그인하지 않았으면 401 */
export function getMe(): Promise<ApiResult<OkBody<"getMe">>> {
  return call((s) => mock.getMe(s))
}

/** GET /me/requests — 로그인하지 않았으면 401 */
export function listMyRequests(): Promise<ApiResult<OkBody<"listMyRequests">>> {
  return call((s) => mock.listMyRequests(s))
}

/** GET /settings */
export function getSettings(): Promise<ApiResult<OkBody<"getSettings">>> {
  return call(() => mock.getSettings())
}

/** GET /locations */
export function listLocations(): Promise<ApiResult<OkBody<"listLocations">>> {
  return call(() => mock.listLocations())
}

/** GET /items — 조건이 틀리면 400 */
export function listItems(
  query: ItemQuery
): Promise<ApiResult<OkBody<"listItems">>> {
  return call(() => mock.listItems(query))
}

/** GET /items/{id} — 없으면 404. 로그인했으면 단위마다 미리 알림(eligibility) */
export function getItem(id: string): Promise<ApiResult<OkBody<"getItem">>> {
  return call((s) => mock.getItem(id, s))
}

/** 검토 막대용 사용자 목록(계약 밖 — 목에만 있다) */
export async function reviewUsers() {
  return mock.reviewUsers()
}

/** 검토 막대용 — 지금 쿠키가 가리키는 사용자 id(로그인하지 않았으면 null) */
export async function currentUserId(): Promise<string | null> {
  return mock.resolveUser(await sessionCookie())?.id ?? null
}
