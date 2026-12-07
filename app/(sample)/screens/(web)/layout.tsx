// 웹 견본 화면의 셸 — 80 + 본문 + 82
import type { Me } from "@/lib/screens/types"

import { ScreensReview } from "../../_sample/review"
import { getJson } from "../../_sample/server-api"
import { WebShell } from "../../_sample/web-shell"

export default async function WebLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const me = await getJson<Me>("/me?area=web")
  return (
    <WebShell
      me={me.ok ? me.data : null}
      review={<ScreensReview me={me.ok ? me.data : null} />}
    >
      {children}
    </WebShell>
  )
}
