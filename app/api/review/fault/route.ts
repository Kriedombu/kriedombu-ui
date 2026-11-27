// POST 고장 흉내 { kind, path, times } — 다음 명령 n번을 server(처리 없이 500) · lost(처리한 뒤 응답을 잃은 꼴 — problem이 아닌 502) ·
// conflict(그사이 다른 사람이 먼저 바꾼 꼴 — 409)로. 검토 모드에서만(일반 빌드는 404)
import { reviewOnly } from "@/lib/mock/route"
import { addFault, type FaultKind } from "@/lib/mock/store"

const KINDS: FaultKind[] = ["server", "lost", "conflict"]

export const POST = reviewOnly(async (req) => {
  const b = (await req.json().catch(() => ({}))) as {
    kind?: FaultKind
    path?: string
    times?: number
  }
  if (!b.kind || !KINDS.includes(b.kind) || !b.path?.startsWith("/api/"))
    return new Response(null, { status: 400 })
  addFault(req, b.kind, b.path, Math.max(1, Math.floor(b.times ?? 1)))
  return new Response(null, { status: 204 })
})
