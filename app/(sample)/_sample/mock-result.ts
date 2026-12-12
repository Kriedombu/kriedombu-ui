// 목 결과 → 샘플 화면의 결과 모양(lib/screens/types ApiResult) — 서버 조회와 브라우저 명령이 함께 쓴다
import type { MockResponse } from "@/lib/mock/http"
import type { ApiResult, Problem } from "@/lib/screens/types"

export function toApiResult<T>(r: MockResponse<unknown>): ApiResult<T> {
  if (r.ok)
    return {
      ok: true,
      status: r.status,
      data: (r.status === 204 ? null : r.body) as T,
    }
  return { ok: false, status: r.status, problem: r.body as Problem }
}

/** 이름 패턴(/admin/orders/:id) ↔ 이름 — 맞으면 칸 값, 아니면 null */
export function matchAt(
  at: string,
  path: string
): Record<string, string> | null {
  const a = at.split("/")
  const b = path.split("/")
  if (a.length !== b.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(":")) {
      if (!b[i]) return null
      params[a[i].slice(1)] = decodeURIComponent(b[i])
    } else if (a[i] !== b[i]) return null
  }
  return params
}
