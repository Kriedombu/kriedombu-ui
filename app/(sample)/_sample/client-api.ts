// 샘플 화면의 브라우저 명령 — 정적 데모 데이터(lib/mock)의 처리기를 브라우저 쪽 사본에서 바로 호출한다. HTTP 목 API는 뺐다(결정 97)
// 주소 문자열은 명령 이름일 뿐이다(HTTP로 보내지 않는다). 처리 중 늦춤 · 강제 상태의 거절 · 성공 + 경고는 목 템플릿(lib/mock/run.ts runCommand)이
// 그대로 낸다. 바꾼 값은 이 탭의 사본에만 남는다(새로 고침하면 처음 값). 시도 키(컴포넌트 104 useAttemptKey · useSave가 주는 key)는 앱이
// 서버에 보낼 위치로 받기만 한다 — 같은 키 재생 · 422 · 409는 앱의 서버가 맡는 일이라 데모 데이터에서 제거했다(D1 ①)
// 검토 모드에서 고른 상태(?state=)와 사용자(쿠키 kui-user)는 검토 모드에서만 받는다
import { type SaveResult } from "kriedombu-ui/app"

import { REVIEW_MODE } from "@/app/_review/mode"
import { runCommand, runQuery, type Access, type Handler } from "@/lib/mock/run"
import * as m from "@/lib/mock/screens"
import { USER_COOKIE, isUserChoice, userFor } from "@/lib/mock/store"
import { isRetryable } from "@/lib/screens/result"
import type { ApiResult, Role, ScreenState } from "@/lib/screens/types"

import { matchAt, toApiResult } from "./mock-result"

type Command = {
  /** 이름 패턴 — :칸은 한 마디 */
  at: string
  // 처리기마다 본문 모양이 달라 여기서는 넓게 받는다
  fn: Handler<never>
  fallback: Role
  access?: Access
}
const ADMIN: Access = { admin: true }
const COMMANDS: Command[] = [
  { at: "/cart", fn: m.addToCart, fallback: "member" },
  { at: "/quotes", fn: m.requestQuote, fallback: "member" },
  { at: "/orders", fn: m.placeOrder, fallback: "member" },
  {
    at: "/login",
    fn: m.login,
    fallback: "admin",
    access: { auth: false, ownForbidden: true },
  },
  {
    at: "/admin/orders/:id/approve",
    fn: m.approveOrder,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/orders/:id/memo",
    fn: m.saveOrderMemo,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/products",
    fn: m.createProduct,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/photos",
    fn: m.uploadPhoto,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/photos/arrange",
    fn: m.arrangePhotos,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/photos/:id/delete",
    fn: m.deletePhoto,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/settings/notify",
    fn: m.saveNotify,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/settings/:section",
    fn: m.saveSettings,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/applications/:id",
    fn: m.saveApplication,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/reviews/:id/comments",
    fn: m.addComment,
    fallback: "admin",
    access: ADMIN,
  },
  {
    at: "/admin/reviews/:id/score",
    fn: m.saveScore,
    fallback: "admin",
    access: ADMIN,
  },
]

/** 검토 바가 고른 사용자(검토 모드에서만) */
function choice() {
  if (!REVIEW_MODE || typeof document === "undefined") return null
  const raw = document.cookie
    .split(";")
    .map((p) => p.trim().split("="))
    .find(([k]) => k === USER_COOKIE)?.[1]
  const v = raw ? decodeURIComponent(raw) : null
  return isUserChoice(v) ? v : null
}

function match(path: string) {
  for (const c of COMMANDS) {
    const params = matchAt(c.at, path)
    if (params) return { c, params }
  }
  throw new Error(`데모 명령 ${path}이 없다`)
}

export async function post<
  T = { warning?: { title: string; detail?: string } },
>(
  path: string,
  body: unknown,
  // 앱이 서버에 포함해 보낼 시도 키 — 데모 데이터는 쓰지 않는다
  _key: string,
  state: ScreenState | null = null
): Promise<ApiResult<T>> {
  const { c, params } = match(path)
  const user = userFor(REVIEW_MODE, c.fallback, choice(), state === "guest")
  return toApiResult<T>(
    await runCommand(
      c.fn as Handler<unknown>,
      body,
      { state, user, params },
      c.access
    )
  )
}

/** 브라우저 쪽 사본을 다시 읽는다(등록r 사진 묶음 — 올리고 지운 뒤) */
export async function getDraft<T>(
  state: ScreenState | null = null
): Promise<ApiResult<T>> {
  const user = userFor(REVIEW_MODE, "admin", choice(), state === "guest")
  return toApiResult<T>(await runQuery(m.getDraft, { state, user }, ADMIN))
}

/** 결과 → useSave의 결과(성공 + 경고 · 필드 오류 · 다시 보낼 만한 실패) */
export function toSave<
  T extends { warning?: { title: string; detail?: string } },
>(r: ApiResult<T>): SaveResult {
  if (r.ok)
    return r.data?.warning
      ? { ok: true, warning: r.data.warning }
      : { ok: true }
  return {
    ok: false,
    problem: {
      title: r.problem.title,
      detail: r.problem.detail,
      code: r.problem.code,
    },
    errors: r.problem.errors,
    isRetryable: isRetryable(r),
  }
}
