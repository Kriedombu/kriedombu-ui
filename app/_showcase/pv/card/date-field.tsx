"use client"
import { DateField, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <DateField label="시작일" withCalendar defaultValue="2026-12-15" />
      <DateField
        label="마감일"
        withCalendar
        defaultValue="2026-12-24"
        minValue="2026-12-15"
        description="시작일 뒤의 날짜를 고릅니다."
      />
    </Stack>
  )
}
