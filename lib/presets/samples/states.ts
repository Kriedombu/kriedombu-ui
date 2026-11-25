// 프리셋 견본 화면의 검토 상태(?state=) — 템플릿 전용(잎은 lib/presets/samples째 지운다)
// 상세 · 내 것은 견본 화면(/sample)과 같은 목록(lib/sample/screens/states.ts). 접근성 게이트 · 캡처가 여는 상태는
// scripts/lib/paths.mjs의 PRESET_STATES — 여기 있는 id만 쓴다
import type { ReviewScreen } from "@/components/review/mode"
import { DETAIL_STATES, ME_STATES } from "@/lib/sample/screens/states"

export { DETAIL_STATES, ME_STATES }

export const HOME_STATES = [
  { id: "loading", label: "불러오는 중" },
  { id: "error", label: "오류" },
  { id: "aux-error", label: "보조 조회 실패(위치 — 그 칸만)" },
] as const

export const LIST_STATES = [
  { id: "loading", label: "불러오는 중" },
  { id: "empty", label: "빈 결과" },
  { id: "error", label: "오류" },
  { id: "filters", label: "필터 서랍 연 채(좁은 폭)" },
] as const

export const PRESET_REVIEW_SCREENS: ReviewScreen[] = [
  { pattern: "^/presets/[^/]+/?$", states: HOME_STATES },
  { pattern: "^/presets/[^/]+/items/?$", states: LIST_STATES },
  { pattern: "^/presets/[^/]+/items/[^/]+/?$", states: DETAIL_STATES },
  { pattern: "^/presets/[^/]+/me/?$", states: ME_STATES },
]
