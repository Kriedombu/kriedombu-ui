// 응답 하나를 결과로 — 샘플 화면의 서버 조회와 브라우저 명령이 같은 곳에서 나눈다
//  2xx JSON → 성공 · problem+json(code 문자열) → 그 문제 · problem이 아닌 5xx → 서버 오류(다시 시도) · 그 밖 → 예상 밖 응답
//  요청이나 본문 읽기가 끊기면 호출하는 쪽이 끊김(status 0)으로 만든다
import { copy } from "./copy"
import type { ApiResult, Problem } from "./types"

const blank = (
  status: number,
  code: string,
  t: { title: string; detail: string }
): Problem => ({
  type: "about:blank",
  status,
  code,
  ...t,
})
export const NETWORK: Problem = blank(0, "NETWORK", copy.problem.network)
export const SERVER = (status = 500) =>
  blank(status, "SERVER_ERROR", copy.problem.server)
export const UNEXPECTED = (status: number) =>
  blank(status, "UNEXPECTED_RESPONSE", copy.problem.unexpected)

export function toResult<T>(
  status: number,
  contentType: string | null,
  text: string
): ApiResult<T> {
  const media = (contentType ?? "").split(";")[0].trim().toLowerCase()
  let json: unknown
  try {
    json = text ? JSON.parse(text) : undefined
  } catch {
    json = undefined
  }
  if (status >= 200 && status < 300) {
    if (!text) return { ok: true, status, data: null as T }
    if (json !== undefined && /^application\/([\w.+-]+\+)?json$/.test(media))
      return { ok: true, status, data: json as T }
    return { ok: false, status, problem: UNEXPECTED(status) }
  }
  if (
    media === "application/problem+json" &&
    json &&
    typeof json === "object" &&
    typeof (json as { code?: unknown }).code === "string"
  )
    return { ok: false, status, problem: json as Problem }
  return {
    ok: false,
    status,
    problem: status >= 500 ? SERVER(status) : UNEXPECTED(status),
  }
}

/** 같은 키로 다시 보내도 되는 실패 — 끊김 · 서버 오류 */
export const isRetryable = (r: { ok: boolean; status: number }) =>
  !r.ok && (r.status === 0 || r.status >= 500)
