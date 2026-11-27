// POST 사진 업로드(등록r · 저장)
import { commandRoute } from "@/lib/mock/route"
import { uploadPhoto } from "@/lib/mock/screens"

export const POST = commandRoute("admin", uploadPhoto, { admin: true })
