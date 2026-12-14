"use client"
import { DetailList, Panel, Price, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Panel title="오늘 매출">
      <Stack gap="tight">
        <Price size="lg" value="1,284,500원" note="순매출" />
        <DetailList
          variant="lined"
          items={[
            { label: "결제 합계", value: "1,404,500원 · 12건" },
            { label: "환불", value: "− 120,000원" },
          ]}
        />
      </Stack>
    </Panel>
  )
}
