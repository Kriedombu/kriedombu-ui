// 그리는 중에도 바꾸는 상태 — 컴포넌트가 「받은 값이 바뀌면 상태를 맞춤」(그리는 중 setState)을 쓰는 상태의 유일한 길(린트 kui-local/render-state)
// React 19 useState의 setState는 그리기를 예약하기 전에 queue.lastRenderedState로 새 값을 미리 계산하고(eager state), 같으면(Object.is) 그리기를 예약하지 않는다.
// 그런데 그리는 중 setState를 처리한 그리기(rerenderReducer)는 버려져도(전환 그리기가 뒤로 가기 같은 급한 갱신에 끊김) lastRenderedState에 그 값을 남긴다.
// 그러면 바깥(사건 · 효과)의 갱신이 버려진 값과 비교되어 삼켜지거나(15초 뒤 다른 갱신 때에야 반영) 버려진 값을 기준으로 계산한 값이 그대로 들어간다
// (스팀덱 리눅스 firefox NavProgress 뒤로 가기 — 30회 중 2-6 · 루트 예약 0을 관찰로 확인 · 2026-12-06 결정 154 · React #14852 · #22445).
// useReducer의 dispatch에는 미리 계산하는 길이 없어(React #22445가 제거) 갱신은 늘 그리기를 예약하고 그리는 때의 진짜 기준으로 계산한다
import { useReducer, type Dispatch, type SetStateAction } from "react"

const apply = (s: unknown, a: unknown) =>
  typeof a === "function" ? (a as (p: unknown) => unknown)(s) : a
const start = (i: unknown) =>
  typeof i === "function" ? (i as () => unknown)() : i

/** useState와 같은 형태 — 그리는 중에도 바꾸는 상태에 쓴다(미리 계산해 건너뛰는 길이 없음) */
export function useRenderState<S>(
  initial: S | (() => S)
): [S, Dispatch<SetStateAction<S>>] {
  return useReducer(apply, initial, start) as unknown as [
    S,
    Dispatch<SetStateAction<S>>,
  ]
}
