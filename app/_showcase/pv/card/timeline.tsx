"use client"
import { Timeline } from "kriedombu-ui"

export default function Preview() {
  return (
    <Timeline
      label="작업 이력"
      items={[
        {
          id: "1",
          text: "작업을 만들었습니다",
          at: {
            dateTime: "2026-12-08T09:10:00+09:00",
            text: "2026.12.08 09:10",
          },
        },
        {
          id: "2",
          text: "담당자를 지정했습니다",
          at: {
            dateTime: "2026-12-09T14:30:00+09:00",
            text: "2026.12.09 14:30",
          },
        },
        {
          id: "3",
          text: "검토를 요청했습니다",
          at: {
            dateTime: "2026-12-11T16:05:00+09:00",
            text: "2026.12.11 16:05",
          },
        },
      ]}
    />
  )
}
