"use client"
import { Button, Field, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <Field
        label="팀 페이지 주소"
        prefix="https://"
        suffix=".com"
        defaultValue="team.example"
      />
      <Field
        label="초대 코드"
        defaultValue="TEAM-2026"
        suffix={
          <Button size="xs" variant="ghost">
            적용
          </Button>
        }
      />
    </Stack>
  )
}
