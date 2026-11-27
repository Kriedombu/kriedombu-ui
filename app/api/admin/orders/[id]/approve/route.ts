// POST 주문 승인(상세r) — 판이 다르면 409
import { commandRoute } from "@/lib/mock/route"
import { approveOrder } from "@/lib/mock/screens"

export const POST = commandRoute("admin", approveOrder, { admin: true })
