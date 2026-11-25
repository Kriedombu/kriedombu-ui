import { respond } from "@/lib/mock/http"
import { listLocations } from "@/lib/mock/service"

// GET /api/locations — 계약 listLocations
export function GET() {
  return respond(listLocations())
}
