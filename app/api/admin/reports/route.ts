// GET 보고(5A)
import { getRoute } from "@/lib/mock/route"
import { getReport } from "@/lib/mock/screens"

export const GET = getRoute("admin", getReport, { admin: true })
