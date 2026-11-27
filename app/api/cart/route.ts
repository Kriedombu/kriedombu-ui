// POST 장바구니 담기(화면3) — 한 시도 한 키
import { commandRoute } from "@/lib/mock/route"
import { addToCart } from "@/lib/mock/screens"

export const POST = commandRoute("member", addToCart)
