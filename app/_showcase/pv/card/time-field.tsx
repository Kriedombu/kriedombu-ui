"use client"
import { Stack, TimeField } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <TimeField label="회의 시작" defaultValue="14:30" />
      <TimeField
        label="회의 종료(24시간제)"
        hourCycle={24}
        defaultValue="16:00"
      />
    </Stack>
  )
}
