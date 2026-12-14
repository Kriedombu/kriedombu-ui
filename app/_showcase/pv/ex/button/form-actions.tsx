"use client"
// 폼 맨 아래 — 주 버튼은 하나, 나머지는 outline. 순서와 사이는 ButtonGroup이 정한다
import { Button, ButtonGroup, Field, Stack } from "kriedombu-ui"

export const frame = "example"

export default function Example() {
  return (
    <Stack gap="card">
      <Field label="프로젝트 이름" defaultValue="2027 상반기 리뉴얼" />
      <ButtonGroup>
        <Button variant="outline">취소</Button>
        <Button type="submit">저장</Button>
      </ButtonGroup>
    </Stack>
  )
}
