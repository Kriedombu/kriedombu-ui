// POST 신청서 저장(3A) — 판이 다르면 409
import { commandRoute } from "@/lib/mock/route"
import { saveApplication } from "@/lib/mock/screens"

export const POST = commandRoute("admin", saveApplication, { admin: true })
