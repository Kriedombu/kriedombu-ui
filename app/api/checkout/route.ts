// GET 주문서(화면4) — 로그인한 사람만
import { getRoute } from "@/lib/mock/route"
import { getCheckout } from "@/lib/mock/screens"

export const GET = getRoute("member", getCheckout, { auth: true })
