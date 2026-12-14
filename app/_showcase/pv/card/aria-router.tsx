"use client"
import {
  AriaRouter,
  ButtonLink,
  DateField,
  Row,
  Stack,
  TextLink,
} from "kriedombu-ui"

export default function Preview() {
  return (
    <AriaRouter
      navigate={(href) => {
        location.assign(href)
      }}
    >
      <Stack gap="card">
        <DateField label="마감일" defaultValue="2026-12-24" />
        <Row gap="item" justify="between">
          <TextLink href="/projects" isStandalone>
            프로젝트 목록
          </TextLink>
          <ButtonLink href="/projects/new" variant="outline">
            새 프로젝트
          </ButtonLink>
        </Row>
      </Stack>
    </AriaRouter>
  )
}
