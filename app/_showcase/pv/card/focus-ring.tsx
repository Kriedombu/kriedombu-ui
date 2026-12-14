"use client"
import { Button, Field, Row, Stack } from "kriedombu-ui"

// 포커스 링은 키보드 포커스에서만 보인다 — 정지 그림에서 링을 보이려고 저장 버튼에 autoFocus를 준다
export default function Preview() {
  return (
    <Stack gap="item">
      <Field label="프로젝트 이름" name="project" defaultValue="연간 보고서" />
      <Row gap="item" justify="end">
        <Button variant="outline">취소</Button>
        <Button autoFocus>저장</Button>
      </Row>
    </Stack>
  )
}
