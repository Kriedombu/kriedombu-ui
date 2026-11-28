// 동작 시험 — 첫 화면 보조 칸의 오류는 그 칸에만 (backlog 43). check:flow가 scripts/flow/*.mjs를 모두 읽어 돌린다
// 보일러플레이트: 프리셋 견본 첫 화면마다 ?state=aux-error(보조 조회만 실패한 모양)에서 첫 화면 전체 오류가 아니고 그 칸에만 오류 글.
// 이 레포에는 프리셋이 없고(lib/presets 걷음) 견본 화면의 상태(states.ts STATE_IDS)에 「보조 칸만 실패」가 없다 → 대상 없음.
// 상태 목록에 aux-error가 생기면 그 화면에서 재라고 빨강을 낸다
import { stateIds } from "../lib/paths.mjs"

export const name = "보조 칸 오류는 그 칸에만"

export async function run() {
  if (stateIds().includes("aux-error"))
    throw new Error(
      "견본 화면 상태에 aux-error가 생겼다 — 이 모듈을 그 화면(전체 오류가 아니고 그 칸에만 오류 글)으로 다시 쓴다"
    )
  return "대상 없음 — 프리셋 첫 화면이 없고 견본 화면 상태에 「보조 칸만 실패」(aux-error)가 없다"
}
