"use client"
import { Alert, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="tight">
      <Alert tone="success" title="보고서를 팀에 공유했습니다" />
      <Alert tone="warning" title="저장 공간이 10% 남았습니다" />
      <Alert tone="danger" title="파일을 올리지 못했습니다" />
    </Stack>
  )
}
