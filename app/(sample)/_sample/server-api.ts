// 샘플 화면의 서버 조회 — 정적 데모 데이터(lib/mock)를 같은 실행 안에서 바로 호출한다. HTTP 목 API는 뺐다(결정 97)
// 주소 문자열은 조회 이름일 뿐이다(HTTP로 보내지 않는다) — 화면 코드가 그대로 읽히도록 예전 형식을 남겼다.
// 검토 모드에서 고른 상태(?state=)와 검토 바가 고른 사용자(쿠키 kui-user)는 검토 모드에서만 받는다(일반 빌드는 손님 · 상태 없음 — app/_review/mode.ts)
import { cookies } from "next/headers"
import { connection } from "next/server"

import { REVIEW_MODE } from "@/app/_review/mode"
import { runQuery, type Access, type Handler } from "@/lib/mock/run"
import * as m from "@/lib/mock/screens"
import { USER_COOKIE, isUserChoice, userFor } from "@/lib/mock/store"
import type { ApiResult, Role, ScreenState } from "@/lib/screens/types"

import { matchAt, toApiResult } from "./mock-result"

type Route = {
  /** 이름 패턴 — :칸은 한 마디 */
  at: string
  fn: Handler<undefined>
  /** 검토 모드에서 고른 사용자가 없을 때의 기본 사용자 */
  fallback: Role | ((q: URLSearchParams) => Role)
  access?: Access
}
const ADMIN: Access = { admin: true }
const ROUTES: Route[] = [
  { at: "/products", fn: m.listProducts, fallback: "member" },
  { at: "/products/:id", fn: m.getProduct, fallback: "member" },
  {
    at: "/checkout",
    fn: m.getCheckout,
    fallback: "member",
    access: { auth: true },
  },
  {
    at: "/orders/:id",
    fn: m.getPlaced,
    fallback: "member",
    access: { auth: true },
  },
  {
    at: "/me",
    fn: m.getMe,
    fallback: (q) => (q.get("area") === "web" ? "member" : "admin"),
  },
  {
    at: "/admin/dashboard",
    fn: m.getDashboard,
    fallback: "admin",
    access: ADMIN,
  },
  { at: "/admin/orders", fn: m.listOrders, fallback: "admin", access: ADMIN },
  {
    at: "/admin/orders/:id",
    fn: m.getOrder,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/products/draft",
    fn: m.getDraft,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/settings",
    fn: m.getSettings,
    fallback: "admin",
    access: { auth: true },
  },
  {
    at: "/admin/applications",
    fn: m.listApplications,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/reviews/:id",
    fn: m.getReview,
    fallback: "admin",
    access: ADMIN,
  },
  { at: "/admin/reports", fn: m.getReport, fallback: "admin", access: ADMIN },
]

export async function getJson<T>(
  path: string,
  state: ScreenState | null = null
): Promise<ApiResult<T>> {
  // 요청마다 그린다(앞의 HTTP 조회와 같이) — 일반 빌드는 쿠키를 읽지 않아 이것이 없으면 미리 그리기로 굳는다
  await connection()
  const [pathname, search = ""] = path.split("?")
  const query = new URLSearchParams(search)
  for (const r of ROUTES) {
    const params = matchAt(r.at, pathname)
    if (!params) continue
    const raw = REVIEW_MODE ? (await cookies()).get(USER_COOKIE)?.value : null
    const user = userFor(
      REVIEW_MODE,
      typeof r.fallback === "function" ? r.fallback(query) : r.fallback,
      isUserChoice(raw) ? raw : null,
      state === "guest"
    )
    return toApiResult<T>(
      await runQuery(r.fn, { state, user, query, params }, r.access)
    )
  }
  throw new Error(`데모 조회 ${pathname}이 없다`)
}
