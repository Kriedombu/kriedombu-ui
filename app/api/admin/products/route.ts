// POST 상품 등록(등록r) — 겹친 코드는 거절
import { commandRoute } from "@/lib/mock/route"
import { createProduct } from "@/lib/mock/screens"

export const POST = commandRoute("admin", createProduct, { admin: true })
