// 샘플 화면의 검토 막대 — 사용자(쿠키 kui-user) · 상태(?state=) · 처음 상태로(다시 읽기) · 화면 사이 링크. 검토 모드에서만 그린다
import { REVIEW_MODE } from "@/app/_review/mode"
import { ReviewBar } from "@/app/_review/review-bar"
import { copy } from "@/lib/screens/copy"
import type { Me, Role } from "@/lib/screens/types"

import { SCREENS } from "./registry"
import { ReviewTop } from "./review-top"
import { SCREEN_STATES } from "./states"

const USERS = (Object.keys(copy.users) as Role[]).map((id) => ({
  id,
  label: copy.users[id],
}))

export function ScreensReview({ me }: { me: Me | null }) {
  if (!REVIEW_MODE) return null
  return (
    <ReviewTop>
      <ReviewBar
        label={copy.review.label}
        users={USERS}
        currentUserId={me?.id ?? null}
        screens={[{ pattern: "^/screens", states: SCREEN_STATES }]}
        links={SCREENS.map((s) => ({ href: s.path, label: s.no }))}
      />
    </ReviewTop>
  )
}
