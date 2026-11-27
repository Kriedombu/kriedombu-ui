// POST 알림 스위치(화면5 — 바로 저장 · 05 60·70-28)
import { commandRoute } from "@/lib/mock/route"
import { saveNotify } from "@/lib/mock/screens"

export const POST = commandRoute("admin", saveNotify, { admin: true })
