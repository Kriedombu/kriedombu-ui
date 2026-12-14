"use client"
import { Slider, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="section">
      <Slider
        label="진행률"
        defaultValue={65}
        step={5}
        formatValue={(v) => `${v}%`}
      />
      <Slider
        label="알림 간격"
        minValue={5}
        maxValue={60}
        step={5}
        defaultValue={15}
        formatValue={(v) => `${v}분`}
        description="5분 단위로 정합니다."
      />
    </Stack>
  )
}
