"use client"
import { Meter, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Meter label="저장 공간" value={42} valueLabel="4.2GB / 10GB" />
      <Meter
        label="팀원 자리"
        value={8}
        maxValue={10}
        valueLabel="8 / 10명"
        tone="warning"
      />
      <Meter
        label="이번 달 내보내기"
        value={98}
        valueLabel="98 / 100회"
        tone="danger"
      />
    </Stack>
  )
}
