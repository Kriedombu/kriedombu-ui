"use client"
import { Select, Stack } from "kriedombu-ui"

const PERIOD = [
  { value: "week", label: "이번 주" },
  { value: "month", label: "이번 달" },
  { value: "quarter", label: "이번 분기" },
]
const TEAM = [
  { value: "design", label: "디자인팀" },
  { value: "dev", label: "개발팀" },
  { value: "ops", label: "운영팀" },
]

export default function Preview() {
  return (
    <Stack gap="item">
      <Select label="기간" options={PERIOD} defaultValue="month" />
      <Select label="담당 팀" options={TEAM} placeholder="팀을 선택하세요" />
    </Stack>
  )
}
