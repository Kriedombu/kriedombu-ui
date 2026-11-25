// 계약 거절 문구 — 「이유 + 다음에 할 일」. 숫자는 운영 설정값에서 받는다(화면에 박지 않는다)
// 목(lib/mock/service.ts)이 problem에 이 문구를 담고, 검토 상태(?state=reject-…)도 그대로 보인다 — 브라우저에서도 불러 쓰므로 서버 전용 코드를 두지 않는다
// 화면 쪽 모듈이다(lib/api) — 화면은 목을 부르지 않는다(lint · backlog 56)
import type {
  CancelRejectionCode,
  RequestRejectionCode,
  Settings,
} from "@/lib/api/types"

// 계약의 거절 코드(빠지거나 더하면 타입 오류) — 받은 problem의 code가 계약 안인지(detail이 비었을 때 이 문구로 채운다 · backlog 41)
const REQUEST_CODES: Record<RequestRejectionCode, true> = {
  UNIT_NOT_AVAILABLE: true,
  RESTRICTED_FOR_BASIC: true,
  OPTION_NOT_ALLOWED: true,
  REQUEST_LIMIT_REACHED: true,
}
const CANCEL_CODES: Record<CancelRejectionCode, true> = {
  REQUEST_NOT_FOUND: true,
  NOT_YOUR_REQUEST: true,
  ALREADY_CANCELED: true,
  REQUEST_NOT_ACTIVE: true,
}
export const isRequestRejectionCode = (
  code: string
): code is RequestRejectionCode => Object.hasOwn(REQUEST_CODES, code)
export const isCancelRejectionCode = (
  code: string
): code is CancelRejectionCode => Object.hasOwn(CANCEL_CODES, code)

export const REQUEST_REJECTED_TITLE = "신청할 수 없어요"
export const CANCEL_REJECTED_TITLE = "신청을 취소하지 못했어요"

export function requestRejectionDetail(
  code: RequestRejectionCode,
  s: Pick<Settings, "requestLimit" | "datedDays">
): string {
  switch (code) {
    case "UNIT_NOT_AVAILABLE":
      return "이 단위는 지금 신청할 수 없어요. 그사이 다른 사람이 먼저 신청했거나 사용 중이에요. 다른 위치의 단위를 선택해 주세요."
    case "RESTRICTED_FOR_BASIC":
      return "제한 단위는 플러스 등급만 신청할 수 있어요. 같은 항목의 일반 단위를 선택해 주세요."
    case "OPTION_NOT_ALLOWED":
      return `기한 없음은 플러스 등급만 선택할 수 있어요. 기한 있음(${s.datedDays}일)으로 신청해 주세요.`
    case "REQUEST_LIMIT_REACHED":
      return `기본 등급은 한 번에 ${s.requestLimit}개까지 신청할 수 있어요. 진행 중인 신청 하나를 취소하면 새로 신청할 수 있어요.`
  }
}

export function cancelRejectionDetail(code: CancelRejectionCode): string {
  switch (code) {
    case "REQUEST_NOT_FOUND":
      return "없는 신청이에요. 목록을 새로고침해 확인해 주세요."
    case "NOT_YOUR_REQUEST":
      return "본인이 만든 신청만 취소할 수 있어요. 목록을 새로고침해 확인해 주세요."
    case "ALREADY_CANCELED":
      return "이미 취소된 신청이에요. 목록을 새로고침해 확인해 주세요."
    case "REQUEST_NOT_ACTIVE":
      return "이미 종료된 신청이라 취소할 수 없어요. 목록을 새로고침해 확인해 주세요."
  }
}
