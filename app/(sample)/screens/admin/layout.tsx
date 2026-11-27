// 어드민 견본 화면의 셸 — 81 + 상단바 + 본문
import type { Me } from "@/lib/screens/types"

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
  return (
    <AdminShell me={user} review={<ScreensReview me={user} />}>
      {children}
    </AdminShell>
  )
}
