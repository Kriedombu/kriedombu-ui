"use client"
import { QuantityField, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <QuantityField
        label="참석 인원"
        showLabel
        itemName="회의실 예약"
        defaultValue={4}
        maxValue={20}
        hint="최대 20명"
      />
      <QuantityField
        label="인쇄 부수"
        showLabel
        itemName="보고서"
        minValue={10}
        step={10}
        defaultValue={30}
        hint="10부씩"
      />
    </Stack>
  )
}
