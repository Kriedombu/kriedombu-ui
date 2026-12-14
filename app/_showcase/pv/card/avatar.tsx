"use client"
import { Avatar, Person, Row, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Row gap="item" justify="center">
        <Avatar name="김민지" />
        <Avatar name="이서연" />
        <Avatar name="박준호" size="md" />
        <Avatar name="최유진" size="sm" />
      </Row>
      <Row justify="center">
        <Person name="김민지" description="디자인팀 · 팀장" />
      </Row>
    </Stack>
  )
}
