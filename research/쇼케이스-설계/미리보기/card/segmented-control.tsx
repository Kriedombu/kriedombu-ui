"use client"
import { SegmentedControl, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <SegmentedControl
        label="보기"
        defaultValue="board"
        options={[
          { value: "list", label: "목록" },
          { value: "board", label: "보드" },
          { value: "calendar", label: "일정" },
        ]}
      />
      <SegmentedControl
        label="기간"
        fullWidth
        defaultValue="m"
        options={[
          { value: "w", label: "1주" },
          { value: "m", label: "1개월" },
          { value: "q", label: "3개월" },
          { value: "y", label: "1년" },
        ]}
      />
    </Stack>
  )
}
