// 샘플 화면의 상태 강제(?state=) — 검토 모드에서만 읽는다(일반 빌드는 늘 null — app/_review/mode.ts)
// 원문 W1 :92의 일곱(빈 · 로딩 · 오류 · 거절 · 성공 · 성공 + 경고 · 손님) + 검수 기준의 권한 없음 · 많음 · 긴 문자열(첫 일 :92 줄)
import { reviewState, type ReviewStateDef } from "@/app/_review/mode"
import { copy } from "@/lib/screens/copy"
import type { ScreenState } from "@/lib/screens/types"

export const STATE_IDS: readonly ScreenState[] = [
  "empty",
  "loading",
  "error",
  "reject",
  "success",
  "warn",
  "guest",
  "forbidden",
  "many",
  "long",
]
export const SCREEN_STATES: ReviewStateDef[] = STATE_IDS.map((id) => ({
  id,
  label: copy.states[id],
}))

export type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>

export const one = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v

export function readState(
  sp: Record<string, string | string[] | undefined>
): ScreenState | null {
  return reviewState(SCREEN_STATES, sp.state) as ScreenState | null
}
