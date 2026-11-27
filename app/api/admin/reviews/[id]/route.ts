// GET 검토 문서(1B · 2A)
import { getRoute } from "@/lib/mock/route"
import { getReview } from "@/lib/mock/screens"

export const GET = getRoute("admin", getReview, { admin: true })
