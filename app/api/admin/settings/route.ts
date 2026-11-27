// GET 설정(화면5 · 5r)
import { getRoute } from "@/lib/mock/route"
import { getSettings } from "@/lib/mock/screens"

export const GET = getRoute("admin", getSettings, { auth: true })
