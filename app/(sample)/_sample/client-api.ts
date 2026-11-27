// 견본 화면의 브라우저 명령 — POST /api/… + Idempotency-Key(한 시도 한 키 · 104). Server Actions를 쓰지 않는다
// 검토 모드에서 고른 상태는 머리글 x-kui-state로 넘긴다(목이 검토 모드에서만 받는다 — 일반 빌드에서는 화면이 상태를 받지 않아 보내지 않는다)
import type { SaveResult } from "kriedombu-ui"

import { NETWORK, isRetryable, toResult } from "@/lib/screens/result"
import type { ApiResult, ScreenState } from "@/lib/screens/types"

export async function post<
  T = { warning?: { title: string; detail?: string } },
>(
  path: string,
  body: unknown,
  key: string,
  state: ScreenState | null = null
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`/api${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "Idempotency-Key": key,
        ...(state ? { "x-kui-state": state } : {}),
      },
      body: JSON.stringify(body),
    })
    const text = await res.text()
    return toResult<T>(res.status, res.headers.get("content-type"), text)
  } catch {
    return { ok: false, status: 0, problem: NETWORK }
  }
}

/** 결과 → useSave의 결과(성공 + 경고 · 칸 오류 · 다시 보낼 만한 실패) */
export function toSave<
  T extends { warning?: { title: string; detail?: string } },
>(r: ApiResult<T>): SaveResult {
  if (r.ok)
    return r.data?.warning
      ? { ok: true, warning: r.data.warning }
      : { ok: true }
  return {
    ok: false,
    problem: {
      title: r.problem.title,
      detail: r.problem.detail,
      code: r.problem.code,
    },
    errors: r.problem.errors,
    isRetryable: isRetryable(r),
  }
}
