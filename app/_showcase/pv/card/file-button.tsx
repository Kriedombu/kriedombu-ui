"use client"
import { FileButton, FileList, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <FileButton
        label="일정 가져오기"
        buttonLabel="CSV 파일 선택"
        accept=".csv"
        acceptLabel="CSV"
        multiple
      />
      <FileList
        items={[
          { id: "a", name: "팀-일정.csv", meta: "24KB", status: "done" },
          {
            id: "b",
            name: "회의실-예약.csv",
            meta: "8KB",
            status: "uploading",
            progress: 60,
          },
        ]}
      />
    </Stack>
  )
}
