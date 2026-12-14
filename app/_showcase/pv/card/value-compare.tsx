"use client"
import { Alert, Button, Row, Stack, ValueCompare } from "kriedombu-ui"

export const frame = "scene"

export default function Preview() {
  return (
    <Stack gap="card">
      <Alert
        tone="warning"
        title="다른 사람이 먼저 수정했습니다"
        description="두 값을 견주어 남길 값을 골라 주십시오."
      />
      <ValueCompare
        label="변경 충돌 비교"
        leftLabel="내 입력"
        rightLabel="저장된 값"
        items={[
          {
            id: "title",
            label: "제목",
            left: "3분기 운영 보고서",
            right: "3분기 운영 보고서",
            state: "same",
          },
          {
            id: "due",
            label: "마감일",
            left: "2026.12.20",
            right: "2026.12.18",
            state: "different",
          },
          {
            id: "owner",
            label: "담당자",
            left: "김하늘",
            right: "이준호",
            state: "different",
          },
          {
            id: "memo",
            label: "메모",
            left: null,
            right: "검토 의견 반영",
            state: "onlyRight",
          },
        ]}
      />
      <Row justify="end">
        <Button variant="outline">저장된 값 쓰기</Button>
        <Button>내 입력으로 저장</Button>
      </Row>
    </Stack>
  )
}
