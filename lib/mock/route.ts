// 목 Route Handler를 짜는 틀 — 조회(GET)와 명령(POST)의 공통 규칙을 한 곳에
//  조회: 강제 상태 error → 500 · forbidden → 403 · guest → 손님(로그인이 필요한 조회는 401). 나머지 상태는 처리기가 본다
//  명령: Idempotency-Key 필수 · 같은 키 같은 내용이면 처음 응답 그대로(C-026 ②) · 다른 내용 422 · 처리 중이면 기다렸다 같은 응답 ·
//        고장 흉내(server: 처리 없이 500 · lost: 처리한 뒤 problem이 아닌 502 · conflict: 먼저 바뀐 것으로) · 처리 중이 보이게 늦춤
import { REVIEW_MODE } from "@/app/_review/mode"
import { copy } from "@/lib/screens/copy"
import type { Me, Role, ScreenState } from "@/lib/screens/types"

import { problem, respond, slow, type MockResponse } from "./http"
import {
  forcedState,
  resolveUser,
  store,
  takeFault,
  type FaultKind,
  type Saved,
} from "./store"

type P = Record<string, string>
export type Ctx<B = unknown> = {
  req: Request
  url: URL
  params: P
  state: ScreenState | null
  user: Me | null
  body: B
  fault: FaultKind | null
}
type Handler<B> = (
  ctx: Ctx<B>
) => MockResponse<unknown> | Promise<MockResponse<unknown>>
type RouteCtx = { params: Promise<P> }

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

/** 조회 — fallback은 검토 모드에서 쿠키가 없을 때의 사용자 */
export function getRoute(
  fallback: Role,
  fn: Handler<undefined>,
  { auth = false, admin = false }: { auth?: boolean; admin?: boolean } = {}
) {
  return async (req: Request, rc: RouteCtx) => {
    const state = forcedState(req)
    if (state === "error") return respond(serverError())
    if (state === "forbidden") return respond(forbidden())
    // 고장 흉내(server)는 조회에도 — 오류 → 다시 시도 → 성공 흐름
    if (takeFault(req) === "server") return respond(serverError())
    const user = resolveUser(req, fallback)
    if ((auth || admin) && !user) return respond(unauthorized())
    if (admin && user && user.role === "member") return respond(forbidden())
    const r = await fn({
      req,
      url: new URL(req.url),
      params: (await rc?.params) ?? {},
      state,
      user,
      body: undefined,
      fault: null,
    })
    return respond(r)
  }
}

const replay = (s: Saved) =>
  respond(
    s.status >= 200 && s.status < 300
      ? { status: s.status, ok: true, body: s.body }
      : { status: s.status, ok: false, body: s.body as never }
  )

/** 명령 — 한 시도 한 키(104). admin이면 관리자만, viewer는 403(권한 없음) */
export function commandRoute<B = Record<string, unknown>>(
  fallback: Role,
  fn: Handler<B>,
  { auth = true, admin = false }: { auth?: boolean; admin?: boolean } = {}
) {
  return async (req: Request, rc: RouteCtx) => {
    const key = req.headers.get("idempotency-key")
    if (!key) return respond(fail(400, "MISSING_KEY", copy.problem.missingKey))
    const text = await req.text()
    let body: B
    try {
      body = (text ? JSON.parse(text) : {}) as B
    } catch {
      return respond(fail(400, "BAD_BODY", copy.problem.badBody))
    }
    const url = new URL(req.url)
    const sig = `${req.method} ${url.pathname}\n${text}`
    const s = store(req)
    const prior = s.idem.get(key)
    if (prior) {
      const saved = await prior
      if (saved.sig !== sig)
        return respond(fail(422, "KEY_REUSED", copy.problem.keyReused))
      return replay(saved)
    }
    const state = forcedState(req)
    // 강제 오류 · 고장(server)은 처리하지 않고 저장하지 않는다 — 같은 키로 다시 보내면 처리된다
    if (state === "error") {
      await slow()
      return respond(serverError())
    }
    const fault = takeFault(req)
    if (fault === "server") {
      await slow()
      return respond(serverError())
    }
    const params = (await rc?.params) ?? {}
    const run = (async (): Promise<Saved> => {
      await slow()
      const user = resolveUser(req, fallback)
      let r: MockResponse<unknown>
      if (state === "forbidden") r = forbidden()
      else if ((auth || admin) && !user) r = unauthorized()
      else if (admin && user && user.role !== "admin") r = forbidden()
      else r = await fn({ req, url, params, state, user, body, fault })
      return { sig, status: r.status, body: r.body }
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
    if (fault === "lost")
      return new Response("<!doctype html><title>502</title>", {
        status: 502,
        headers: { "content-type": "text/html" },
      })
    return replay(saved)
  }
}

/** 검토 모드에서만 여는 주소 — 일반 빌드는 없는 주소처럼 404 */
export function reviewOnly(fn: (req: Request) => Response | Promise<Response>) {
  return async (req: Request) => {
    if (!REVIEW_MODE) return new Response(null, { status: 404 })
    return fn(req)
  }
}
