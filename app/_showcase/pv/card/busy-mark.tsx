"use client"
import { BusyMark, Button, Row, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Row justify="center">
        <BusyMark label="목록을 불러오는 중" />
      </Row>
      <Row justify="center">
        <BusyMark label="변경 사항을 저장하는 중" />
      </Row>
      <Row justify="center">
        <Button
          variant="outline"
          isPending
          pendingLabel="보내는 중"
          showPendingLabel
        >
          보내기
        </Button>
      </Row>
    </Stack>
  )
}
