// POST 시험 로그인 { userId } — 견본 사용자(member · admin · viewer)의 무작위 토큰 쿠키, null이면 손님(기본 사용자도 쓰지 않음).
// 검토 모드에서만(일반 빌드는 404 — check:review-off). 쿠키 값은 사용자 id가 아니라 무작위 토큰이라 손으로 만든 쿠키로는 들어가지 못한다
import { sessionCookieHeader } from "@/lib/mock/http"
import { reviewOnly } from "@/lib/mock/route"
import { GUEST_TOKEN, newSession, userById } from "@/lib/mock/store"

export const POST = reviewOnly(async (req) => {
  const body = (await req.json().catch(() => ({}))) as {
    userId?: string | null
  }
  const id = body.userId ?? null
  const user = id ? userById(id) : null
  if (id && !user) return new Response(null, { status: 400 })
  return new Response(null, {
    status: 204,
    headers: {
      "set-cookie": sessionCookieHeader(
        req,
        user ? newSession(user.role) : GUEST_TOKEN
      ),
    },
  })
})
