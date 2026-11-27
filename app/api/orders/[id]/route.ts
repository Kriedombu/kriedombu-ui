// GET 낸 주문(완료 화면 — 새로고침해도 다시 주문하지 않는다)
import { getRoute } from "@/lib/mock/route"
import { getPlaced } from "@/lib/mock/screens"

export const GET = getRoute("member", getPlaced, { auth: true })
