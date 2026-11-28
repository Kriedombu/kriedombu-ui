// 목 처리기를 부르는 틀 — 조회와 명령의 공통 규칙을 한 곳에. HTTP를 쓰지 않는다(결정 97 — 견본 화면이 같은 실행 안에서 바로 부른다)
//  조회: 강제 상태 error → 500 · forbidden → 403 · guest → 손님(로그인이 필요한 조회는 401). 나머지 상태는 처리기가 본다
//  명령: Idempotency-Key 필수 · 같은 키 같은 내용이면 처음 결과 그대로(C-026 ②) · 다른 내용 422 · 처리 중이면 기다렸다 같은 결과 ·
//        강제 error는 처리하지 않고 키도 남기지 않음 · 처리 중이 보이게 늦춤
// 상태(state)는 부르는 쪽이 검토 모드에서만 넘긴다(?state= — 일반 빌드는 늘 null)
import { copy } from "@/lib/screens/copy"
import type { Me, ScreenState } from "@/lib/screens/types"

import { problem, slow, type MockResponse } from "./http"
import { store, type Saved } from "./store"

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
export const changed = () => fail(409, "CHANGED", copy.problem.changed)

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

const asSaved = (s: Saved): MockResponse<unknown> =>
  s.status >= 200 && s.status < 300
    ? { status: s.status, ok: true, body: structuredClone(s.body) }
    : { status: s.status, ok: false, body: structuredClone(s.body) as never }

/** 명령 — 한 시도 한 키(104). admin이면 관리자만, viewer는 403(권한 없음) */
export async function runCommand<B = Record<string, unknown>>(
  fn: Handler<B>,
  name: string,
  raw: unknown,
  key: string | null,
  { state, user, params = {} }: Who,
  { auth = true, admin = false, ownForbidden = false }: Access = {}
): Promise<MockResponse<unknown>> {
  if (!key) return fail(400, "MISSING_KEY", copy.problem.missingKey)
  // 본문은 보낸 그대로의 사본(JSON으로 오가던 때와 같이 undefined는 빠진다)
  const text = raw === undefined ? "" : JSON.stringify(raw)
  const body = (text ? JSON.parse(text) : {}) as B
  const sig = `${name}\n${text}`
  const s = store()
  const prior = s.idem.get(key)
  if (prior) {
    const saved = await prior
    if (saved.sig !== sig)
      return fail(422, "KEY_REUSED", copy.problem.keyReused)
    return asSaved(saved)
  }
  // 강제 오류는 처리하지 않고 저장하지 않는다 — 같은 키로 다시 보내면 처리된다
  if (state === "error") {
    await slow()
    return serverError()
  }
  const run = (async (): Promise<Saved> => {
    await slow()
    let r: MockResponse<unknown>
    if (state === "forbidden" && !ownForbidden) r = forbidden()
    else if ((auth || admin) && !user) r = unauthorized()
    else if (admin && user && user.role !== "admin") r = forbidden()
    else
      r = await fn({ query: new URLSearchParams(), params, state, user, body })
    return { sig, status: r.status, body: structuredClone(r.body) }
  })()
  s.idem.set(key, run)
  let saved: Saved
  try {
    saved = await run
  } catch (e) {
    s.idem.delete(key)
    throw e
  }
  s.idem.set(key, saved)
  return asSaved(saved)
}
