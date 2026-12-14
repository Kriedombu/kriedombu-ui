"use client"
// 개요 — 폼 맨 아래의 주 버튼 하나와 취소
import { Button, ButtonGroup } from "kriedombu-ui"

export const frame = "example"

export default function Example() {
  return (
    <ButtonGroup>
      <Button variant="outline">취소</Button>
      <Button type="submit">저장</Button>
    </ButtonGroup>
  )
}
