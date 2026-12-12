// 목 결과의 모양 — 성공 { status, ok, body } · 실패는 RFC 9457 problem + code. HTTP는 쓰지 않는다(결정 97 — 데모 데이터는 정적 값)
// 도메인과 무관하다. 사용하는 앱에서 목을 새로 짤 때도 그대로 쓴다
import type { Problem } from "@/lib/screens/types"

/** 목 함수의 반환 — 상태 코드 + 본문(HTTP 응답과 같은 정보를 담지만 주고받지는 않는다) */
export type MockResponse<T, P extends Problem = Problem> =
  { status: number; ok: true; body: T } | { status: number; ok: false; body: P }

// problem type URI의 앞부분 — 데모 앱이라 바깥 문서 주소가 없다. 상대 URI로 둔다(RFC 9457 §3.1.1이 허용)
const PROBLEM_BASE = "/problems/"

export function ok<T>(body: T, status = 200): MockResponse<T, never> {
  return { status, ok: true, body }
}

/** 실패 결과 — detail은 「이유 + 다음에 할 일」. code는 전달한 값의 타입 그대로(문자열 리터럴) */
export function problem<C extends string, E extends object = object>(
  status: number,
  code: C,
  slug: string,
  title: string,
  detail: string,
  extra?: E
) {
  return {
    status,
    ok: false as const,
    body: {
      type: PROBLEM_BASE + slug,
      title,
      status,
      code,
      detail,
      ...extra,
    },
  }
}

/** 처리 중 상태가 눈에 보이도록 명령에만 늦춤을 둔다 */
export const slow = () => new Promise((r) => setTimeout(r, 600))
