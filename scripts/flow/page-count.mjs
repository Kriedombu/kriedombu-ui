// 동작 시험 — 쪽 수는 요청 상수가 아니라 응답의 쪽 크기로 센다 (backlog 51). check:flow가 scripts/flow/*.mjs를 모두 읽어 돌린다
// 1. 셈(101 components/behavior/list-query.ts pageCountOf — node로 바로 부른다. 보일러플레이트 components/kit/list-query.ts의 짝): 응답 size가 요청과 다를 때
//    쪽 수 = ⌈total / 응답 size⌉ · 크기 0이면 1쪽
// 결정 97로 뺌(보일러플레이트의 2): 검토 도구로 견본 목이 쪽 크기를 깎아 답하게 하고(POST /api/review/page-size) 견본 목록의 「N쪽 중」을 보는 화면 흐름 —
//    HTTP 목 API · 서버 응답을 견본 앱에서 뺐다. 쪽 크기를 응답에서 읽는 셈은 1이 그대로 잰다
import { pageCountOf } from "../../components/behavior/list-query.ts"

export const name = "페이지 수 = 응답의 페이지 크기"

// [total, 응답 size, 기대 쪽 수] — 요청은 늘 8개씩이라고 친다(서버가 5로 깎아 답한 경우 · 그대로 답한 경우 · 빈 결과 · 크기 0)
const CASES = [
  [12, 5, 3],
  [12, 8, 2],
  [16, 8, 2],
  [0, 8, 1],
  [12, 0, 1],
]

export async function run() {
  const failures = []
  for (const [total, size, want] of CASES) {
    const got = pageCountOf({ total, size })
    if (got !== want)
      failures.push(
        `셈: total ${total} · 응답 size ${size} → ${got}쪽(기대 ${want})`
      )
  }
  if (failures.length) throw new Error(failures.join(" / "))
  return `셈 ${CASES.length}줄(화면 흐름은 결정 97로 뺌)`
}
