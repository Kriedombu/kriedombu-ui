// 견본 화면 문구 — 계약의 값(영문 enum)을 화면 말로. 견본 화면(/sample) · 프리셋 견본(/presets)이 같이 쓴다 — 템플릿 전용(잎은 lib/sample째 지운다)
import type {
  RequestOption,
  RequestStatus,
  UnitKind,
  UnitStatus,
  UserTier,
} from "@/lib/api/types"

export const unitStatusLabel: Record<UnitStatus, string> = {
  available: "가능",
  requested: "신청됨",
  in_use: "사용 중",
}

export const unitKindLabel: Record<UnitKind, string> = {
  standard: "일반",
  restricted: "제한",
}

export const optionLabel: Record<RequestOption, string> = {
  dated: "기한 있음",
  open: "기한 없음",
}

export const requestStatusLabel: Record<RequestStatus, string> = {
  active: "진행",
  done: "종료",
  canceled: "취소",
  expired: "만료",
}

export const tierLabel: Record<UserTier, string> = {
  basic: "기본 등급",
  plus: "플러스 등급",
}
