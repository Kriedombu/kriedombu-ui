// POST 설정 구역 저장(화면5 · 53)
import { commandRoute } from "@/lib/mock/route"
import { saveSettings } from "@/lib/mock/screens"

export const POST = commandRoute("admin", saveSettings, { admin: true })
