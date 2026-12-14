"use client"
// 처리 중 — 흐려지지 않고 다시 눌러도 한 번만 나간다. 처리 중 글은 보이게 할 수 있다
import { Button, ButtonGroup } from "kriedombu-ui"

export const frame = "example"

export default function Example() {
  return (
    <ButtonGroup>
      <Button variant="outline">취소</Button>
      <Button isPending pendingLabel="저장 중" showPendingLabel>
        저장
      </Button>
    </ButtonGroup>
  )
}
