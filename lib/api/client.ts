// 브라우저에서 부르는 명령 — 계약(contract/openapi.yaml)의 POST 연산 그대로(타입은 schema.d.ts에서)
// 같은 시도는 같은 Idempotency-Key로 보낸다 — 두 번 눌러도, 연결이 끊겨 다시 보내도 서버에서는 한 번이다
// 결과 모양은 서버 조회(lib/api/server.ts)와 같다: 성공 { ok, status, data } · 실패 { ok: false, status, problem }
// 응답은 interpret 한 곳에서 나눈다 — 계약 problem · 연결 끊김(status 0 — 다시 시도) · 서버 오류(problem이 아닌 5xx — 다시 시도 · backlog 83) ·
// 예상 밖 응답(problem이 아닌 4xx · JSON이 아닌 2xx — 다시 시도 없음)
import type {
  ApiResult,
  CancelRejected,
  CreateRequest,
  OkBody,
  Problem,
  RequestRejected,
} from "./types"

/** 연결이 끊겼을 때(요청 · 응답 읽기 실패 — status 0) — 다시 시도할 수 있다. problem+json이 아닌 5xx는 SERVER_PROBLEM(backlog 83) */
export const NETWORK_PROBLEM: Problem = {
  type: "about:blank",
  title: "연결이 끊겼어요",
  status: 0,
  code: "NETWORK",
  detail: "연결이 잠시 끊겼어요. 잠시 뒤 다시 시도해 주세요.",
}

/**
 * 서버 오류 — problem+json이 아닌 5xx(앞단 프록시 · 플랫폼의 502 · 503 HTML 등 — 계약 밖). 서버에는 닿았으니 「끊김」이 아니다
 * (backlog 83 — 39의 「5xx면 연결 문제」를 뒤집음 · 잎 158766 웹 · 어드민 · 사람 결정 2026-11-16). 다시 시도할 수 있다(isRetryable)
 */
export const SERVER_PROBLEM: Problem = {
  type: "about:blank",
  title: "서버에 문제가 생겼어요",
  status: 500,
  code: "SERVER_ERROR",
  detail: "서버에서 오류가 났어요. 잠시 뒤 다시 시도해 주세요.",
}

/**
 * 예상 밖 응답 — problem+json이 아닌 4xx(앞단 프록시 · 플랫폼이 막은 HTML 403 · 413 · 429 등) · JSON이 아닌 2xx.
 * 연결이 끊긴 것이 아니고 같은 요청을 곧바로 다시 보내도 같을 수 있어 다시 시도하지 않는다(isRetryable false · backlog 39)
 */
export const UNEXPECTED_PROBLEM: Problem = {
  type: "about:blank",
  title: "요청을 처리하지 못했어요",
  status: 400,
  code: "UNEXPECTED_RESPONSE",
  detail:
    "새로고침한 뒤 다시 시도해 주세요. 계속 안 되면 고객센터에 문의해 주세요.",
}

/** problem+json이 아닌 실패 응답 — 5xx는 다시 시도할 수 있는 서버 오류로(끊김과 따로 — backlog 83), 4xx는 예상 밖 응답으로 */
export const notProblem = (status: number): Problem =>
  status >= 500
    ? { ...SERVER_PROBLEM, status }
    : { ...UNEXPECTED_PROBLEM, status }

/** 다시 시도해도 되는 실패인가 — 연결 끊김 · 서버 오류(5xx) */
export const isRetryable = (r: { ok: boolean; status: number }) =>
  !r.ok && (r.status === 0 || r.status >= 500)

/**
 * 받은 응답 하나를 결과로 — 응답 해석은 이 함수 한 곳(브라우저 명령 · 서버 조회가 fetch로 바뀌면 그쪽도 이것을 쓴다 · backlog 39)
 *   - 2xx: 본문이 없으면(204) data null, JSON이면 그 값. JSON이 아니면(앞단이 돌려준 HTML 200 등) 서버에서 처리됐는지 모르므로
 *     성공으로 보지 않고 예상 밖 응답(다시 시도 없음)
 *   - 실패: Content-Type이 application/problem+json이고 code가 문자열이면 계약 problem 그대로, 그 밖(HTML · code 칸이 있는 다른 JSON)은 notProblem
 * 응답 읽기가 끊기면 부르는 쪽의 catch가 연결 끊김(status 0)으로 받는다
 */
export function interpret<T, P extends Problem = Problem>(
  status: number,
  contentType: string | null,
  text: string
): ApiResult<T, P | Problem> {
  const media = (contentType ?? "").split(";")[0].trim().toLowerCase()
  let json: unknown = undefined
  try {
    json = text ? JSON.parse(text) : undefined
  } catch {
    json = undefined // JSON이 아닌 본문
  }
  if (status >= 200 && status < 300) {
    if (!text) return { ok: true, status, data: null as T }
    if (json !== undefined && /^application\/([\w.+-]+\+)?json$/.test(media))
      return { ok: true, status, data: json as T }
    return { ok: false, status, problem: { ...UNEXPECTED_PROBLEM, status } }
  }
  if (
    media === "application/problem+json" &&
    json !== null &&
    typeof json === "object" &&
    typeof (json as { code?: unknown }).code === "string"
  )
    return { ok: false, status, problem: json as P }
  return { ok: false, status, problem: notProblem(status) }
}

async function post<T, P extends Problem>(
  path: string,
  key: string,
  body?: unknown
): Promise<ApiResult<T, P | Problem>> {
  try {
    const res = await fetch(`/api${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "Idempotency-Key": key,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    // 본문 읽기가 끊기면 catch — 연결 끊김
    const text = await res.text()
    return interpret<T, P>(res.status, res.headers.get("content-type"), text)
  } catch {
    return { ok: false, status: 0, problem: NETWORK_PROBLEM }
  }
}

/** POST /requests — 신청하기. 409면 RequestRejected(code로 사유) */
export function createRequest(body: CreateRequest, key: string) {
  return post<OkBody<"createRequest", 201>, RequestRejected>(
    "/requests",
    key,
    body
  )
}

/** POST /requests/{id}/cancel — 신청 취소(되돌릴 수 없다) */
export function cancelRequest(id: string, key: string) {
  return post<OkBody<"cancelRequest">, CancelRejected>(
    `/requests/${encodeURIComponent(id)}/cancel`,
    key
  )
}

/** 새 시도의 키 */
export function newIdempotencyKey(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}
