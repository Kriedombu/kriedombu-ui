"use client"
import { Button, DetailList, Panel } from "kriedombu-ui"

export default function Preview() {
  return (
    <Panel
      title="프로젝트 정보"
      description="12월 14일에 수정했습니다"
      actions={
        <Button size="sm" variant="outline">
          공유
        </Button>
      }
    >
      <DetailList
        items={[
          { label: "담당 팀", value: "플랫폼팀" },
          { label: "마감일", value: "2026.12.31" },
        ]}
      />
    </Panel>
  )
}
