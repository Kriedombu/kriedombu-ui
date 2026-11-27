// POST 댓글(1B)
import { commandRoute } from "@/lib/mock/route"
import { addComment } from "@/lib/mock/screens"

export const POST = commandRoute("admin", addComment, { admin: true })
