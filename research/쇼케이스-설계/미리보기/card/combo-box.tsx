"use client"
import { ComboBox, Stack } from "kriedombu-ui"

const PEOPLE = [
  { value: "kim", label: "김하늘", help: "디자인팀" },
  { value: "lee", label: "이준서", help: "개발팀" },
  { value: "park", label: "박서연", help: "운영팀" },
]

export default function Preview() {
  return (
    <Stack gap="item">
      <ComboBox label="담당자" options={PEOPLE} defaultValue="lee" />
      <ComboBox label="검토자" options={PEOPLE} placeholder="이름으로 찾기" />
    </Stack>
  )
}
