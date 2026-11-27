// POST 로그인(화면6) { email, password, keep } — 견본 계정(lib/mock/store LOGIN_ACCOUNTS · 비밀번호 password1)만 받는다.
// 틀리면 401 + 남은 시도(remaining), 다 쓰면 423 잠김. 성공하면 무작위 토큰 쿠키(HttpOnly · SameSite=Lax · https면 Secure)와 갈 곳.
// 실제 로그인 방식은 범위 밖(W1 첫 일 7) — 화면 틀과 거절 흐름을 재려는 목이다
import { copy } from "@/lib/screens/copy"
import { screenCopy as sc } from "@/lib/screens/screen-copy"
import { respond, sessionCookieHeader, slow } from "@/lib/mock/http"
import { fail, serverError } from "@/lib/mock/route"
import {
  LOGIN_ACCOUNTS,
  LOGIN_PASSWORD,
  LOGIN_TRIES,
  forcedState,
  newSession,
  store,
} from "@/lib/mock/store"

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    email?: string
    password?: string
    keep?: boolean
  } | null
  await slow()
  if (!body) return respond(fail(400, "BAD_BODY", copy.problem.badBody))
  const state = forcedState(req)
  if (state === "error") return respond(serverError())
  if (state === "forbidden")
    return respond(fail(403, "BLOCKED", sc.login.blocked))
  const errors: Record<string, string> = {}
  if (!body.email?.trim()) errors.email = sc.login.errors.email
  if (!body.password) errors.password = sc.login.errors.password
  if (Object.keys(errors).length)
    return respond(fail(422, "INVALID", copy.problem.invalid, { errors }))
  const s = store(req)
  const role = LOGIN_ACCOUNTS[body.email!.trim().toLowerCase()]
  if (state === "reject" || !role || body.password !== LOGIN_PASSWORD) {
    s.loginFails++
    const remaining = Math.max(0, LOGIN_TRIES - s.loginFails)
    if (remaining === 0) return respond(fail(423, "LOCKED", sc.login.locked))
    return respond(
      fail(
        401,
        "WRONG_CREDENTIALS",
        {
          title: sc.login.reject.title,
          detail: sc.login.reject.detail(remaining),
        },
        {
          remaining,
          errors: {
            email: sc.login.errors.wrong,
            password: sc.login.errors.wrong,
          },
        }
      )
    )
  }
  s.loginFails = 0
  return new Response(
    JSON.stringify({
      next: role === "member" ? "/screens/products" : "/screens/admin",
      ...(state === "warn" ? { warning: sc.login.warn } : {}),
    }),
    {
      status: 200,
      headers: {
        "content-type": "application/json",
        "set-cookie": sessionCookieHeader(req, newSession(role)),
      },
    }
  )
}
