// POST 주문하기(화면4) — 합계가 바뀌었으면 거절 · 같은 키는 주문 하나
import { commandRoute } from "@/lib/mock/route"
import { placeOrder } from "@/lib/mock/screens"

export const POST = commandRoute("member", placeOrder)
