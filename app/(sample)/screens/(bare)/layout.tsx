// 셸 밖 견본 화면(로그인 · 안내 한 장) — 전체 높이 틀. main 하나 · h1 하나(틀 공통)
import { ScrollTop } from "kriedombu-ui/next"

import type { Me } from "@/lib/screens/types"

import { ScreensReview } from "../../_sample/review"
import { getJson } from "../../_sample/server-api"

export default async function BareLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const me = await getJson<Me>("/me?area=admin")
  return (
    <>
      <ScreensReview me={me.ok ? me.data : null} />
      <main
        id="main"
        tabIndex={-1}
        data-demo="bare"
        className="min-w-0 bg-[var(--page,var(--background))]"
      >
        <ScrollTop />
        {children}
      </main>
    </>
  )
}
