// POST 점수 저장(2A) — 판이 다르면 409
import { commandRoute } from "@/lib/mock/route"
import { saveScore } from "@/lib/mock/screens"

export const POST = commandRoute("admin", saveScore, { admin: true })
