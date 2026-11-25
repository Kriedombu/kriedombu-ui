import { jsonBody, respond, sessionCookie, slow } from "@/lib/mock/http"
import { createRequest } from "@/lib/mock/service"

// POST /api/requests — 계약 createRequest. 같은 Idempotency-Key면 처음 결과 그대로
export async function POST(req: Request) {
  const [session, body] = await Promise.all([sessionCookie(), jsonBody(req)])
  await slow()
  return respond(
    createRequest(session, body, req.headers.get("Idempotency-Key"))
  )
}
