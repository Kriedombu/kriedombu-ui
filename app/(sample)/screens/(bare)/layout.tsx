// 셸 밖 샘플 화면(로그인 · 안내 한 페이지) — 패키지 템플릿 PlainFrame(main 하나 · h1 하나 — 템플릿 공통 · D10 ④)
import { PlainFrame } from "kriedombu-ui"
import { ScrollTop } from "kriedombu-ui/next"

import type { Me } from "@/lib/screens/types"

import { ScreensReview } from "../../_sample/review"
import { ReviewStack } from "../../_sample/review-top"
import { getJson } from "../../_sample/server-api"

export default async function BareLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const me = await getJson<Me>("/me?area=admin")
  return (
    <ReviewStack review={<ScreensReview me={me.ok ? me.data : null} />}>
      <PlainFrame data-demo="bare">
        <ScrollTop />
        {children}
      </PlainFrame>
    </ReviewStack>
  )
}
