// 게이트 · 캡처의 시험 로그인 — 검토 모드에서만 받는 POST /api/review/login(본문 { userId } → 무작위 토큰 쿠키 · null이면 손님 쿠키)
// 이 레포의 목(lib/mock/store.ts)은 검토 모드에서 쿠키가 없으면 그 자리의 기본 사용자다(웹 member · 어드민 admin — /api/me?area=).
// 그래서 게이트는 따로 로그인하지 않고 기본 사용자로 잰다(gateUser() = null). 사용자를 바꿔 잴 장(손님 · 보기 전용)만 logIn으로 고른다
// 일반 빌드는 시험 로그인이 404이고 쿠키가 없으면 손님이다(check:review-off)
import { readFileSync } from "node:fs"

const STORE = "lib/mock/store.ts"
const LOGIN = "/api/review/login"

/** 견본 사용자 id — 목의 USERS 표(member · admin · viewer) */
export function sampleUsers() {
  const src = readFileSync(STORE, "utf8")
  const body = src.match(/const USERS[^=]*=\s*\{([\s\S]*?)\n\}/)?.[1] ?? ""
  const ids = [...body.matchAll(/^ {2}(\w+):\s*\{/gm)].map((m) => m[1])
  if (!ids.length)
    throw new Error(`${STORE}에서 견본 사용자(USERS)를 읽지 못했다`)
  return ids
}

/** 게이트가 화면을 잴 때의 사용자 — null = 검토 모드의 기본 사용자(쿠키 없음) */
export function gateUser() {
  return null
}

/** 브라우저 맥락(context)에 로그인 — 맥락의 쿠키 저장소에 들어간다. user가 없으면 기본 사용자 그대로, "guest"면 손님 쿠키.
 *  시험 로그인이 없으면(일반 빌드 — 404) false */
export async function logIn(context, base, user) {
  if (!user) return true
  const r = await context.request.post(base + LOGIN, {
    data: { userId: user === "guest" ? null : user },
  })
  if (r.status() === 404) return false
  if (r.status() !== 204)
    throw new Error(`시험 로그인 ${user} → ${r.status()}(기대 204)`)
  return true
}

/** fetch에 붙일 쿠키 헤더 값 — 시험 로그인의 Set-Cookie에서 name=value만. user가 없으면 null(기본 사용자), "guest"면 손님 쿠키 */
export async function sessionCookieFor(base, user) {
  if (!user) return null
  const r = await fetch(base + LOGIN, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userId: user === "guest" ? null : user }),
  })
  const set = r.headers.get("set-cookie")
  if (r.status !== 204 || !set)
    throw new Error(`시험 로그인 ${user} → ${r.status}(기대 204 + 쿠키)`)
  return set.split(";")[0]
}
