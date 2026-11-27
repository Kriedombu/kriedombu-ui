// GET 대시보드(화면7)
import { getRoute } from "@/lib/mock/route"
import { getDashboard } from "@/lib/mock/screens"

export const GET = getRoute("admin", getDashboard, { admin: true })
