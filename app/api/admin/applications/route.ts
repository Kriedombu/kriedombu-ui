// GET 신청서 목록(3A)
import { getRoute } from "@/lib/mock/route"
import { listApplications } from "@/lib/mock/screens"

export const GET = getRoute("admin", listApplications, { admin: true })
