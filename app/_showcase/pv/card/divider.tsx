"use client"
import { DetailList, Divider, Panel, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Panel title="저장 공간" headingLevel={3}>
      <Stack gap="item">
        <DetailList
          variant="bare"
          items={[
            { label: "문서", value: "8.2GB" },
            { label: "사진", value: "3.1GB" },
          ]}
        />
        <Divider />
        <DetailList
          variant="bare"
          items={[{ label: "합계", value: "11.3GB" }]}
        />
      </Stack>
    </Panel>
  )
}
