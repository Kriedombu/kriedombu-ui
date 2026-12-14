"use client"
import { Button, ButtonGroup, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="section">
      <ButtonGroup>
        <Button variant="outline">취소</Button>
        <Button type="submit">저장</Button>
      </ButtonGroup>
      <ButtonGroup stackNarrow={false}>
        <Button variant="ghost">초기화</Button>
        <Button variant="secondary">임시 저장</Button>
      </ButtonGroup>
    </Stack>
  )
}
