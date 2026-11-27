// GET 주문 하나(상세r)
import { getRoute } from "@/lib/mock/route"
import { getOrder } from "@/lib/mock/screens"

export const GET = getRoute("admin", getOrder, { admin: true })
