"use client"

// 검토 막대의 높이를 --kui-top-h에 적는다(114 — 「셸 밖 최소 높이에서 빼는 위 밴드 + 앱의 검토 막대」). 전체 높이 템플릿이 이만큼 뺀다
import { useRef, type ReactNode } from "react"
import { usePageVar } from "kriedombu-ui"

export function ReviewTop({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  usePageVar("--kui-top-h", ref)
  return (
    <div ref={ref} data-print-hide="" data-review-top="">
      {children}
    </div>
  )
}
