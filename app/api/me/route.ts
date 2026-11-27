// GET 지금 사용자 — ?area=web|admin(검토 모드에서 쿠키가 없을 때의 기본 사용자). 일반 빌드에서 쿠키가 없거나 모르면 401
import { ok } from "@/lib/mock/http"
import { getRoute, unauthorized } from "@/lib/mock/route"
import { resolveUser } from "@/lib/mock/store"

export const GET = getRoute("admin", ({ req, url }) => {
  const user = resolveUser(
    req,
    url.searchParams.get("area") === "web" ? "member" : "admin"
  )
  return user ? ok(user) : unauthorized()
})
