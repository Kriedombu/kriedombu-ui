"use client"
import { SummaryPanel, TotalsList } from "kriedombu-ui"

export default function Preview() {
  return (
    <SummaryPanel title="예산 요약" meta="2026년 4분기">
      <TotalsList
        items={[
          { label: "사용한 금액", value: "8,200,000원" },
          { label: "남은 금액", value: "3,800,000원" },
        ]}
        total={{ label: "전체 예산", value: "12,000,000원" }}
      />
    </SummaryPanel>
  )
}
