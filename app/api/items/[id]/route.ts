import { respond, sessionCookie } from "@/lib/mock/http"
import { getItem } from "@/lib/mock/service"

// GET /api/items/{id} — 계약 getItem. 로그인하지 않아도 볼 수 있다(그때 단위의 eligibility는 null)
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  return respond(getItem(id, await sessionCookie()))
}
