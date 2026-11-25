import { respond, sessionCookie, slow } from "@/lib/mock/http"
import { cancelRequest } from "@/lib/mock/service"

// POST /api/requests/{id}/cancel — 계약 cancelRequest(되돌릴 수 없다)
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const [{ id }, session] = await Promise.all([params, sessionCookie()])
  await slow()
  return respond(cancelRequest(session, id, req.headers.get("Idempotency-Key")))
}
