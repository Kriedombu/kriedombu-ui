// POST 사진 순서 바꾸기(등록r) — 판이 다르면 409
import { commandRoute } from "@/lib/mock/route"
import { arrangePhotos } from "@/lib/mock/screens"

export const POST = commandRoute("admin", arrangePhotos, { admin: true })
