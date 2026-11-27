// POST 로그아웃 — 쿠키를 지운다(검토 모드에서는 쿠키가 없으면 그 화면의 기본 사용자로 돌아간다)
import { sessionCookieHeader } from "@/lib/mock/http"

export function POST(req: Request) {
  return new Response(null, {
    status: 204,
    headers: { "set-cookie": sessionCookieHeader(req, null) },
  })
}
