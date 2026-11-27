// GET 등록 화면의 사진(등록r)
import { getRoute } from "@/lib/mock/route"
import { getDraft } from "@/lib/mock/screens"

export const GET = getRoute("admin", getDraft, { admin: true })
