"use client"
// 섹션 머리의 작은 버튼 — size="sm"은 섹션의 「수정」 · 표 위 도구에
import { Plus } from "lucide-react"
import { Button, Row, SectionHead } from "kriedombu-ui"

export const frame = "example"

export default function Example() {
  return (
    <SectionHead
      title="팀원 12명"
      action={
        <Row gap="tight">
          <Button size="sm" variant="outline">
            내보내기
          </Button>
          <Button size="sm" startIcon={<Plus />}>
            초대
          </Button>
        </Row>
      }
    />
  )
}
