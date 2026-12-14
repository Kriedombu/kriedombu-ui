"use client"
import { Button, Field, Row, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <Field label="팀 이름" name="team" defaultValue="디자인팀" isRequired />
      <Row gap="item" justify="end">
        <Button variant="outline">취소</Button>
        <Button isPending pendingLabel="저장 중" showPendingLabel>
          저장
        </Button>
      </Row>
    </Stack>
  )
}
