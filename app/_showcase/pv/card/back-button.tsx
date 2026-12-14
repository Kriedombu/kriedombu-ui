"use client"
import { BackButton, Row, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Row gap="item" justify="center">
        <BackButton href="/projects" label="프로젝트 목록" />
        <BackButton href="/projects" label="프로젝트 목록" iconOnly />
      </Row>
      <Row gap="item" justify="center">
        <BackButton
          fallbackHref="/documents"
          label="이전 화면"
          variant="outline"
        />
        <BackButton href="/documents" label="문서 목록" variant="link" />
      </Row>
    </Stack>
  )
}
