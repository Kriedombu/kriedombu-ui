// 견본 레이아웃 — 머리글 · 바닥글은 루트 레이아웃 그대로. 맨 위 검토 막대는 검토 모드에서만(일반 빌드에는 없다)
import { REVIEW_MODE } from "@/components/review/mode"
import { ReviewBar } from "@/components/review/review-bar"
import { currentUserId, reviewUsers } from "@/lib/api/server"

import { tierLabel } from "@/lib/sample/screens/labels"
import { REVIEW_SCREENS } from "@/lib/sample/screens/states"

export default function SampleLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {REVIEW_MODE && <SampleReviewBar />}
      {children}
    </>
  )
}

async function SampleReviewBar() {
  const [users, current] = await Promise.all([reviewUsers(), currentUserId()])
  return (
    <ReviewBar
      label="견본 · 검토 도구"
      users={users.map((u) => ({
        id: u.id,
        label: `${u.name}(${tierLabel[u.tier]}) — ${u.short}`,
      }))}
      currentUserId={current}
      screens={REVIEW_SCREENS}
      links={[
        { href: "/sample", label: "항목" },
        { href: "/sample/items/it-01", label: "상세(항목 01)" },
        { href: "/sample/me", label: "내 신청" },
      ]}
    />
  )
}
