"use client"
import { AmountInput, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <AmountInput
        label="연간 예산"
        unit="원"
        defaultValue={12500000}
        description="세 자리마다 쉼표로 나눕니다."
      />
      <AmountInput
        label="주간 작업 시간"
        unit="시간"
        maxFractionDigits={1}
        defaultValue={37.5}
      />
    </Stack>
  )
}
