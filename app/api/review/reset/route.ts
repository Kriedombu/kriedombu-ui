import { REVIEW_MODE } from "@/components/review/mode"
import { resetState } from "@/lib/mock/store"

// 검토 도구 「처음 상태로」 — 계약 밖(목 전용). 신청 · 취소한 것을 목 데이터 처음으로 되돌린다
// 검토 모드(개발 서버 · 검토 빌드)에서만 — 일반 빌드에서는 없는 주소처럼 404(pnpm check:review-off가 본다)
export function POST() {
  if (!REVIEW_MODE) return new Response(null, { status: 404 })
  resetState()
  return new Response(null, { status: 204 })
}
