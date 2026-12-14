"use client"
import { DetailList, PrintButton, SectionHead, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <SectionHead
        title="3분기 운영 보고서"
        level={2}
        description="2026년 7월부터 9월까지"
        action={<PrintButton />}
      />
      <DetailList
        variant="boxed"
        items={[
          { label: "작성 팀", value: "운영팀" },
          { label: "작성일", value: "2026년 10월 2일" },
        ]}
      />
    </Stack>
  )
}
