// POST 사진 삭제(등록r · 삭제)
import { commandRoute } from "@/lib/mock/route"
import { deletePhoto } from "@/lib/mock/screens"

export const POST = commandRoute("admin", deletePhoto, { admin: true })
