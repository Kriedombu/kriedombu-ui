"use client"
// 변형 — 강조가 큰 순서: primary(화면마다 하나) · secondary · outline · ghost · text, 위험한 일은 danger
import { Button, Row } from "kriedombu-ui"

export const frame = "example"

export default function Example() {
  return (
    <Row gap="item" isWrap>
      <Button>게시</Button>
      <Button variant="secondary">미리 보기</Button>
      <Button variant="outline">임시 저장</Button>
      <Button variant="ghost">더 보기</Button>
      <Button variant="text">초기화</Button>
      <Button variant="danger">삭제</Button>
    </Row>
  )
}
