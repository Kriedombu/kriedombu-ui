"use client"
import { BusyNote, ProgressBar, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <ProgressBar label="파일 올리기" value={64} valueText="64%" />
      <BusyNote
        title="보고서를 만들고 있습니다. 1분쯤 걸릴 수 있습니다."
        elapsed={12}
      />
    </Stack>
  )
}
