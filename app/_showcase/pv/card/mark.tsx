"use client"
import { DueText, Mark, Row, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="section">
      <Row gap="card" justify="center">
        <Mark isOn>보기</Mark>
        <Mark isOn>편집</Mark>
        <Mark isOn={false}>삭제</Mark>
      </Row>
      <Row gap="card" justify="center">
        <DueText text="3일 남음" />
        <DueText text="오늘 마감" tone="today" />
        <DueText text="2일 지남" tone="over" />
      </Row>
    </Stack>
  )
}
