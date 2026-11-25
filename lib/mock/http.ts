// 목 서버 공용 — 응답 모양(성공은 JSON, 실패는 RFC 9457 problem+json + code) · 로그인 쿠키 · 명령 늦춤
// 도메인과 무관하다. 잎에서 목을 새로 짤 때도 그대로 쓴다
import { cookies } from "next/headers"

import { SESSION_COOKIE } from "@/lib/api/session"
import type { Problem } from "@/lib/api/types"

/** 목 함수의 반환 — HTTP 응답과 같은 정보(상태 코드 + 본문) */
export type MockResponse<T, P extends Problem = Problem> =
  { status: number; ok: true; body: T } | { status: number; ok: false; body: P }

// problem type URI의 앞부분 — 잎에서 실제 문서 주소로 바꾼다(RFC 9457 §3.1.1)
const PROBLEM_BASE = "https://example.com/problems/"

export function ok<T>(body: T, status = 200): MockResponse<T, never> {
  return { status, ok: true, body }
}

/** 실패 응답 — detail은 「이유 + 다음에 할 일」.
 *  code는 넘긴 값의 타입 그대로(문자열 리터럴) — 계약의 거절 타입(code enum)으로 돌려줄 수 있다(backlog 77 · 잎 158766 실측 TS2322) */
export function problem<C extends string, E extends object = object>(
  status: number,
  code: C,
  slug: string,
  title: string,
  detail: string,
  extra?: E
) {
  return {
    status,
    ok: false as const,
    body: {
      type: PROBLEM_BASE + slug,
      title,
      status,
      code,
      detail,
      ...extra,
    },
  }
}

export function respond(r: MockResponse<unknown, Problem>): Response {
  if (r.status === 204) return new Response(null, { status: 204 })
  return Response.json(r.body, {
    status: r.status,
    headers: r.ok ? {} : { "content-type": "application/problem+json" },
  })
}

/** https로 온 요청인가 — 요청 주소 또는 앞단(프록시 · 플랫폼)이 알려 준 X-Forwarded-Proto의 첫 값 */
export function isHttps(req: Request): boolean {
  const forwarded = req.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase()
  return forwarded === "https" || new URL(req.url).protocol === "https:"
}

/**
 * 로그인 쿠키 Set-Cookie 값 — HttpOnly · SameSite=Lax · https면 Secure(사람 결정 · backlog 78 · OWASP Session Management Cheat Sheet).
 * http(게이트 · 개발 서버)에서는 Secure를 붙이지 않는다 — 붙이면 브라우저가 쿠키를 받지 않을 수 있다. value가 null이면 지운다
 */
export function sessionCookieHeader(req: Request, value: string | null) {
  const flags = `Path=/; HttpOnly; SameSite=Lax${isHttps(req) ? "; Secure" : ""}`
  return value
    ? `${SESSION_COOKIE}=${encodeURIComponent(value)}; ${flags}; Max-Age=2592000`
    : `${SESSION_COOKIE}=; ${flags}; Max-Age=0`
}

/** 요청의 로그인 쿠키 값(없으면 undefined) — 누구인지는 목의 resolveUser가 정한다 */
export async function sessionCookie(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value
}

/** 처리 중 상태가 눈에 보이도록 명령에만 늦춤을 둔다(목 서버 전용) */
export const slow = () => new Promise((r) => setTimeout(r, 600))

/** 본문 JSON — 깨졌으면 undefined(목이 400으로 답한다) */
export async function jsonBody(req: Request): Promise<unknown> {
  return req.json().catch(() => undefined)
}
