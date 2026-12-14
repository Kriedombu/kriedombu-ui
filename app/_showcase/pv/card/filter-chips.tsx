"use client"
import { FilterChips } from "kriedombu-ui"

export default function Preview() {
  return (
    <FilterChips
      items={[
        { key: "status", label: "상태: 검토 중" },
        { key: "team", label: "팀: 디자인팀" },
        { key: "period", label: "기간: 이번 달" },
        { key: "q", label: "검색: 회의록" },
      ]}
      onRemove={() => {}}
      onClear={() => {}}
      total={8}
      allTotal={124}
    />
  )
}
