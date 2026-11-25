import { respond, sessionCookie } from "@/lib/mock/http"
import { listMyRequests } from "@/lib/mock/service"

// GET /api/me/requests — 계약 listMyRequests
export async function GET() {
  return respond(listMyRequests(await sessionCookie()))
}
