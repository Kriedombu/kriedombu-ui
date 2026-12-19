"use client"

// 검토 바의 높이를 --kui-top-h에 적는다(114 — 「셸 밖 최소 높이에서 빼는 위 밴드 + 앱의 검토 막대」). 전체 높이 템플릿이 이만큼 뺀다
import { useRef, type ReactNode } from "react"
import { usePageVar } from "kriedombu-ui"

export function ReviewTop({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  usePageVar("--kui-top-h", ref)
  return (
    <div ref={ref} data-print-hide="" data-review-top="" style={{ order: -1 }}>
      {children}
    </div>
  )
}

/** 검토 바는 보이기는 맨 위(ReviewTop order -1) · DOM은 셸 뒤 — 셸의 「본문 바로 가기」가 페이지의 첫 링크 · 첫 Tab이게(WCAG 2.4.1).
 *  바가 DOM 앞이면 axe region은 건너뛰기 링크를 건너뛰기 링크로 보지 않는다(첫 바깥 링크 앞의 같은 페이지 링크만 — axe isSkipLink) */
export function ReviewStack({
  review,
  children,
}: {
  review?: ReactNode
  children: ReactNode
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {children}
      {review}
    </div>
  )
}
