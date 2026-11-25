// 견본 화면 문구 — 서버가 계산한 미리 알림(eligibility.reasons)을 화면 말로. 거절 문구(이유 + 다음에 할 일)는 lib/api/messages.ts
import type { RequestRejectionCode, Settings, Unit } from "@/lib/api/types"

/** 단위마다 「지금 신청할 수 없는 이유」 한 줄 — 신청할 수 있으면 undefined */
export function unitBlockedReason(
  unit: Unit,
  s: Pick<Settings, "requestLimit">
): string | undefined {
  const e = unit.eligibility
  if (!e || e.allowed) return undefined
  return e.reasons.map((code) => reasonText(code, unit, s)).join(" · ")
}

function reasonText(
  code: RequestRejectionCode,
  unit: Unit,
  s: Pick<Settings, "requestLimit">
): string {
  switch (code) {
    case "UNIT_NOT_AVAILABLE":
      if (unit.mine) return "내가 신청한 단위예요"
      return unit.status === "in_use"
        ? "지금 사용 중이에요"
        : "다른 사람이 신청했어요"
    case "RESTRICTED_FOR_BASIC":
      return "제한 단위 — 플러스 등급만 신청할 수 있어요"
    case "OPTION_NOT_ALLOWED":
      return "기한 없음은 플러스 등급만 선택할 수 있어요"
    case "REQUEST_LIMIT_REACHED":
      return `신청 한도(${s.requestLimit}개)를 모두 썼어요`
  }
}

export const NOT_ALLOWED_OPTION_REASON = "플러스 등급만 선택할 수 있어요"
