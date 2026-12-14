"use client"
import { Button, PageHead, StatusBadge } from "kriedombu-ui"

export default function Preview() {
  return (
    <PageHead
      title="3분기 실적 보고서"
      parentLink={{ href: "/reports", label: "보고서 목록" }}
      badge={<StatusBadge tone="info">검토 중</StatusBadge>}
      meta="마케팅팀 · 2026.12.14 수정"
      actions={
        <>
          <Button variant="outline">공유</Button>
          <Button>편집</Button>
        </>
      }
    />
  )
}
