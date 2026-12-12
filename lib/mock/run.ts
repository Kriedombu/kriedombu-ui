// 목 처리기를 호출하는 템플릿 — 조회와 명령의 공통 규칙을 한 곳에. HTTP를 쓰지 않는다(결정 97 — 샘플 화면이 같은 실행 안에서 바로 호출한다)
//  조회: 강제 상태 error → 500 · forbidden → 403 · guest → 손님(로그인이 필요한 조회는 401). 나머지 상태는 처리기가 본다
//  명령: 처리 중이 보이게 늦춘 뒤 강제 상태의 거절(error 500 · forbidden 403) · 로그인 · 관리자를 보고 처리기를 호출한다. 결과는 복사본(C-026 ①).
//        같은 키 재생 · 422 KEY_REUSED · 처리 중 같은 키 · 409 CHANGED(버전)는 제거했다(D1 ① — 앱의 서버 담당이지 컴포넌트 동작이 아니다)
// 상태(state)는 호출하는 쪽이 검토 모드에서만 전달한다(?state= — 일반 빌드는 늘 null)
import { copy } from "@/lib/screens/copy"
import type { Me, ScreenState } from "@/lib/screens/types"

import { problem, slow, type MockResponse } from "./http"

type P = Record<string, string>
export type Ctx<B = unknown> = {
  /** 조회 조건 */
  query: URLSearchParams
  params: P
  state: ScreenState | null
  user: Me | null
  body: B
}
export type Handler<B> = (
  ctx: Ctx<B>
) => MockResponse<unknown> | Promise<MockResponse<unknown>>

export const fail = (
  status: number,
  code: string,
  text: { title: string; detail?: string },
  extra?: object
) =>
  problem(
    status,
    code,
    code.toLowerCase().replaceAll("_", "-"),
    text.title,
    text.detail ?? "",
    extra
  )

export const serverError = () => fail(500, "SERVER_ERROR", copy.problem.server)
export const forbidden = () => fail(403, "FORBIDDEN", copy.problem.forbidden)
export const unauthorized = () => fail(401, "UNAUTHORIZED", copy.problem.guest)
export const notFound = () => fail(404, "NOT_FOUND", copy.problem.notFound)

export type Access = {
  /** 로그인한 사람만 */
  auth?: boolean
  /** 관리자 쪽 — 조회는 member를 막고(viewer는 읽음), 명령은 admin만 */
  admin?: boolean
  /** 강제 forbidden을 처리기가 제 거절로 낸다(로그인의 막힌 계정) */
  ownForbidden?: boolean
}
type Who = {
  state: ScreenState | null
  user: Me | null
  query?: URLSearchParams
  params?: P
}

/** 조회 */
export async function runQuery(
  fn: Handler<undefined>,
  { state, user, query = new URLSearchParams(), params = {} }: Who,
  { auth = false, admin = false }: Access = {}
): Promise<MockResponse<unknown>> {
  if (state === "error") return serverError()
  if (state === "forbidden") return forbidden()
  if ((auth || admin) && !user) return unauthorized()
  if (admin && user && user.role === "member") return forbidden()
  return fn({ query, params, state, user, body: undefined })
}

/** 명령 — admin이면 관리자만, viewer는 403(권한 없음). 시도 키(104 useAttemptKey)는 호출하는 쪽이 갖지만 데모 데이터는 쓰지 않는다 */
export async function runCommand<B = Record<string, unknown>>(
  fn: Handler<B>,
  raw: unknown,
  { state, user, params = {} }: Who,
  { auth = true, admin = false, ownForbidden = false }: Access = {}
): Promise<MockResponse<unknown>> {
  // 본문은 보낸 그대로의 사본(JSON으로 오가던 때와 같이 undefined는 빠진다)
  const text = raw === undefined ? "" : JSON.stringify(raw)
  const body = (text ? JSON.parse(text) : {}) as B
  await slow()
  if (state === "error") return serverError()
  let r: MockResponse<unknown>
  if (state === "forbidden" && !ownForbidden) r = forbidden()
  else if ((auth || admin) && !user) r = unauthorized()
  else if (admin && user && user.role !== "admin") r = forbidden()
  else r = await fn({ query: new URLSearchParams(), params, state, user, body })
  return structuredClone(r)
}
