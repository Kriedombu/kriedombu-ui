"use client"
import { Plus } from "lucide-react"
import { Button, Row, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <Row gap="item" justify="center">
        <Button variant="outline">취소</Button>
        <Button>저장</Button>
      </Row>
      <Row gap="item" justify="center">
        <Button variant="secondary" startIcon={<Plus />}>
          새 문서
        </Button>
        <Button variant="ghost">더 보기</Button>
      </Row>
      <Row gap="item" justify="center">
        <Button variant="danger">삭제</Button>
        <Button variant="outline" isDisabled>
          보내기
        </Button>
      </Row>
    </Stack>
  )
}
