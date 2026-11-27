// GET 상품 목록(화면1) — 손님도 본다(값 대신 안내)
import { getRoute } from "@/lib/mock/route"
import { listProducts } from "@/lib/mock/screens"

export const GET = getRoute("member", listProducts)
