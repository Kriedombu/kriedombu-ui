import { REVIEW_MODE } from "@/components/review/mode"
import {
  jsonBody,
  problem,
  respond,
  sessionCookieHeader,
} from "@/lib/mock/http"
import { reviewLoginValue } from "@/lib/mock/service"

// 검토 도구 「사용자」 — 시험 로그인(계약 밖 · 목 전용). 본문 { userId } → 204 + 로그인 쿠키(HttpOnly · Lax · https면 Secure), userId가 null이면 쿠키를 지워 손님
// 검토 모드(개발 서버 · 검토 빌드)에서만 — 일반 빌드에서는 없는 주소처럼 404(pnpm check:review-off가 본다 · backlog 55)
export async function POST(req: Request) {
  if (!REVIEW_MODE) return new Response(null, { status: 404 })
  const body = (await jsonBody(req)) as { userId?: unknown } | undefined
  const userId = body?.userId
  const value =
    typeof userId === "string" ? reviewLoginValue(userId) : undefined
  if (userId !== null && !value)
    return respond(
      problem(
        400,
        "BAD_REQUEST",
        "bad-request",
        "요청이 올바르지 않아요",
        "견본 사용자 id(userId) 또는 null(손님)을 보내 주세요."
      )
    )
  // HttpOnly · SameSite=Lax · https면 Secure(backlog 78)
  const cookie = sessionCookieHeader(req, value ?? null)
  return new Response(null, { status: 204, headers: { "set-cookie": cookie } })
}
