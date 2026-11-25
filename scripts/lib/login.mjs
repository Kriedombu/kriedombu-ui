// 게이트 · 캡처의 시험 로그인 — 검토 모드에서만 받는 POST /api/review/login(본문 { userId } → 로그인 쿠키 · backlog 55)
// 목은 쿠키가 없거나 모르는 값이면 손님이고, 일반 빌드는 늘 손님이다 — 화면을 로그인한 채로 재려면 시험 로그인을 거친다
// 견본 사용자는 scripts/paths/sample.json의 flow(템플릿 전용). 견본이 없으면(잎) 손님으로 잰다 — 잎은 자기 로그인으로 이 파일을 바꾼다
import { existsSync, readFileSync } from "node:fs"

const SAMPLE = "scripts/paths/sample.json"
const LOGIN = "/api/review/login"

/** 게이트가 화면을 잴 때 로그인할 견본 사용자 id — 견본이 없으면 null(손님) */
export function gateUser() {
  return existsSync(SAMPLE)
    ? (JSON.parse(readFileSync(SAMPLE, "utf8")).flow?.user ?? null)
    : null
}

/** 브라우저 맥락(context)에 로그인 — 맥락의 쿠키 저장소에 들어간다. user가 없거나 "guest"면 손님 그대로.
 *  시험 로그인이 없으면(일반 빌드 — 404) false */
export async function logIn(context, base, user) {
  if (!user || user === "guest") return true
  const r = await context.request.post(base + LOGIN, { data: { userId: user } })
  if (r.status() === 404) return false
  if (r.status() !== 204)
    throw new Error(`시험 로그인 ${user} → ${r.status()}(기대 204)`)
  return true
}

/** fetch에 붙일 쿠키 헤더 값 — 시험 로그인의 Set-Cookie에서 name=value만. user가 없거나 "guest"면 null */
export async function sessionCookieFor(base, user) {
  if (!user || user === "guest") return null
  const r = await fetch(base + LOGIN, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userId: user }),
  })
  const set = r.headers.get("set-cookie")
  if (r.status !== 204 || !set)
    throw new Error(`시험 로그인 ${user} → ${r.status}(기대 204 + 쿠키)`)
  return set.split(";")[0]
}
