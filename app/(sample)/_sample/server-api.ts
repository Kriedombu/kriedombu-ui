// 견본 화면의 서버 조회 — 같은 출처의 /api를 부른다(W1 첫 일 6 「같은 출처 연결의 앞쪽 절반」). Next 데이터 캐시를 쓰지 않는다(no-store)
// 로그인 쿠키를 넘기고, 검토 모드에서 고른 상태는 머리글 x-kui-state로 넘긴다(목이 검토 모드에서만 받는다)
// 부를 주소는 요청의 Host가 이 서버(localhost · 127.0.0.1)일 때만 그것을 쓰고, 아니면 KUI_SELF_ORIGIN 또는 127.0.0.1:PORT —
// 바깥에서 Host 머리글을 바꿔 서버가 남의 주소를 부르게 하지 못하게(SSRF)
import { headers } from "next/headers"

import { NETWORK, toResult } from "@/lib/screens/result"
import type { ApiResult, ScreenState } from "@/lib/screens/types"

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d{1,5})?$/

async function origin() {
  const h = await headers()
  const host = h.get("host") ?? ""
  if (LOCAL.test(host)) return `http://${host}`
  return (
    process.env.KUI_SELF_ORIGIN ??
    `http://127.0.0.1:${process.env.PORT ?? 3000}`
  )
}

export async function getJson<T>(
  path: string,
  state: ScreenState | null = null
): Promise<ApiResult<T>> {
  const h = await headers()
  try {
    const res = await fetch(`${await origin()}/api${path}`, {
      cache: "no-store",
      headers: {
        cookie: h.get("cookie") ?? "",
        ...(state ? { "x-kui-state": state } : {}),
      },
    })
    return toResult<T>(
      res.status,
      res.headers.get("content-type"),
      await res.text()
    )
  } catch {
    return { ok: false, status: 0, problem: NETWORK }
  }
}
