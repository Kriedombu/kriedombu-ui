// GET 주문 목록(화면2)
import { getRoute } from "@/lib/mock/route"
import { listOrders } from "@/lib/mock/screens"

export const GET = getRoute("admin", listOrders, { admin: true })
