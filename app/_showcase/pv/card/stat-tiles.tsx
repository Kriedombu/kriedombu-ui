"use client"
import { StatTiles } from "kriedombu-ui"

export default function Preview() {
  return (
    <StatTiles
      label="작업 현황"
      tiles={[
        {
          id: "doing",
          label: "진행 중",
          value: 12,
          tone: "info",
          href: "?state=doing",
        },
        {
          id: "review",
          label: "검토 대기",
          value: 5,
          tone: "warning",
          href: "?state=review",
        },
      ]}
    />
  )
}
