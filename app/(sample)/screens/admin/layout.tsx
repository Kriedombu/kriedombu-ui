// 어드민 샘플 화면의 셸 — 81 + 상단 바 + 본문
// 사이드바 접힘 기억은 앱이 맡음(결정 161 G2) — 서버에서 쿠키를 읽어 첫 렌더부터 그 너비(깜박임 없음) · 쓰기는 AdminShell의 onRailChange
import { cookies } from "next/headers"

import type { Me } from "@/lib/screens/types"

import { ADMIN_RAIL_COOKIE } from "../../_sample/admin-rail"
import { AdminShell } from "../../_sample/admin-shell"
import { ScreensReview } from "../../_sample/review"
import { getJson } from "../../_sample/server-api"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const me = await getJson<Me>("/me?area=admin")
  const user = me.ok ? me.data : null
  const rail = (await cookies()).get(ADMIN_RAIL_COOKIE)?.value === "rail"
  return (
    <AdminShell me={user} rail={rail} review={<ScreensReview me={user} />}>
      {children}
    </AdminShell>
  )
}
