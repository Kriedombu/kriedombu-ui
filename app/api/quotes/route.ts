// POST 견적 요청(화면3)
import { commandRoute } from "@/lib/mock/route"
import { requestQuote } from "@/lib/mock/screens"

export const POST = commandRoute("member", requestQuote)
