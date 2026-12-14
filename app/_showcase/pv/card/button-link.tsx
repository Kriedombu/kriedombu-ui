"use client"
import { Download } from "lucide-react"
import { ButtonLink, Row, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <Row gap="item" justify="center">
        <ButtonLink href="/projects/new">새 프로젝트</ButtonLink>
        <ButtonLink href="/projects" variant="outline">
          목록으로
        </ButtonLink>
      </Row>
      <Row gap="item" justify="center">
        <ButtonLink href="/help" variant="secondary" target="_blank">
          도움말
        </ButtonLink>
        <ButtonLink
          href="/reports/weekly.pdf"
          variant="ghost"
          download="주간-보고서.pdf"
          startIcon={<Download />}
        >
          보고서 받기
        </ButtonLink>
      </Row>
    </Stack>
  )
}
