// 견본 화면의 검토 상태(?state=) — 상호작용으로 닿기 어려운 상태를 주소로 바로 연다(검토 모드에서만)
// 같은 목록을 검토 막대가 보이고, 접근성 게이트 경로(scripts/paths/sample.json · 프리셋 견본은 scripts/lib/paths.mjs)가 잰다
import type { CommandResult } from "@/components/command/command-result"
import type { ReviewScreen } from "@/components/review/mode"
import {
  CANCEL_REJECTED_TITLE,
  cancelRejectionDetail,
} from "@/lib/api/messages"

export const LIST_STATES = [
  { id: "loading", label: "불러오는 중" },
  { id: "empty", label: "빈 결과" },
  { id: "error", label: "오류" },
] as const

export const DETAIL_STATES = [
  { id: "loading", label: "불러오는 중" },
  { id: "error", label: "오류" },
  { id: "guest", label: "로그인 안 함" },
  { id: "options-radio", label: "옵션을 라디오로(모양 비교)" },
  { id: "confirm", label: "확인 창" },
  { id: "pending", label: "처리 중" },
  { id: "success", label: "성공" },
  { id: "success-warning", label: "성공 + 경고(한도에 닿음)" },
  { id: "reject-unavailable", label: "거절 — 가능하지 않음" },
  { id: "reject-restricted", label: "거절 — 제한 단위" },
  { id: "reject-option", label: "거절 — 옵션 불가" },
  { id: "reject-limit", label: "거절 — 한도" },
  { id: "network-error", label: "연결 오류 + 다시 시도" },
] as const

export type DetailState = (typeof DETAIL_STATES)[number]["id"]

export const ME_STATES = [
  { id: "loading", label: "불러오는 중" },
  { id: "error", label: "오류" },
  { id: "empty", label: "빈 상태" },
  { id: "guest", label: "로그인 안 함" },
  { id: "cancel-confirm", label: "취소 확인 창" },
  { id: "cancel-pending", label: "취소 처리 중" },
  { id: "cancel-success", label: "취소 성공" },
  { id: "cancel-fail", label: "취소 실패" },
] as const

export type MeState = (typeof ME_STATES)[number]["id"]

export const REVIEW_SCREENS: ReviewScreen[] = [
  { pattern: "^/sample/?$", states: LIST_STATES },
  { pattern: "^/sample/items/[^/]+/?$", states: DETAIL_STATES },
  { pattern: "^/sample/me/?$", states: ME_STATES },
]

/** 검토 상태 — 취소 결과를 미리 채운다(문구는 목이 내는 것과 같다) */
export function cancelReviewResult(
  state: MeState | null
): CommandResult | null {
  if (state === "cancel-success")
    return {
      kind: "success",
      title: "신청을 취소했어요",
      text: "다시 쓰려면 항목 화면에서 새로 신청해 주세요.",
    }
  if (state === "cancel-fail")
    return {
      kind: "error",
      title: CANCEL_REJECTED_TITLE,
      text: cancelRejectionDetail("ALREADY_CANCELED"),
    }
  return null
}
