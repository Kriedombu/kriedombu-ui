// POST 배송 메모 구역 저장(상세r)
import { commandRoute } from "@/lib/mock/route"
import { saveOrderMemo } from "@/lib/mock/screens"

export const POST = commandRoute("admin", saveOrderMemo, { admin: true })
