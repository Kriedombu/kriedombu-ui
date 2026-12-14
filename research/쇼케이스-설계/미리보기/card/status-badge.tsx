"use client"
import { Row, Stack, StatusBadge, Tag } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="section">
      <Row gap="item" justify="center">
        <StatusBadge>작성 중</StatusBadge>
        <StatusBadge tone="info">검토 중</StatusBadge>
        <StatusBadge tone="success">완료</StatusBadge>
        <StatusBadge tone="warning">기한 임박</StatusBadge>
        <StatusBadge tone="danger">반려</StatusBadge>
      </Row>
      <Row gap="item" justify="center">
        <Tag>디자인</Tag>
        <Tag>2026 상반기</Tag>
        <Tag>공유됨</Tag>
      </Row>
    </Stack>
  )
}
