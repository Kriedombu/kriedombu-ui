// POST 목 리셋 — 데이터 · 키 · 고장 흉내를 처음으로. 검토 모드에서만(일반 빌드는 404 — check:review-off)
import { reviewOnly } from "@/lib/mock/route"
import { reset } from "@/lib/mock/store"

export const POST = reviewOnly((req) => {
  reset(req)
  return new Response(null, { status: 204 })
})
