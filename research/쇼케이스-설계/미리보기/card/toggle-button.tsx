"use client"
import { Bell, Bold, Italic, Pin, Strikethrough, Underline } from "lucide-react"
import { Row, Stack, ToggleButton } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Row gap="tight" justify="center">
        <ToggleButton isIconOnly label="굵게" defaultSelected>
          <Bold />
        </ToggleButton>
        <ToggleButton isIconOnly label="기울임">
          <Italic />
        </ToggleButton>
        <ToggleButton isIconOnly label="밑줄" defaultSelected>
          <Underline />
        </ToggleButton>
        <ToggleButton isIconOnly label="취소선">
          <Strikethrough />
        </ToggleButton>
      </Row>
      <Row gap="item" justify="center">
        <ToggleButton startIcon={<Pin />} defaultSelected>
          상단 고정
        </ToggleButton>
        <ToggleButton startIcon={<Bell />}>알림 받기</ToggleButton>
      </Row>
    </Stack>
  )
}
