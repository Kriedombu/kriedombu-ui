"use client"
import { Price, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Price
        size="lg"
        label="팀 요금제"
        value="29,000원"
        note="사용자 1명 · 월 · 부가세 별도"
      />
      <Price value="290,000원" note="연간 결제 · 2개월 무료" />
    </Stack>
  )
}
