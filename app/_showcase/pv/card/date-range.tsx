"use client"
import { DateRange } from "kriedombu-ui"

export default function Preview() {
  return (
    <DateRange
      label="프로젝트 기간"
      showLabel
      withCalendar
      defaultValue={{ from: "2026-12-15", to: "2027-01-09" }}
      description="시작일과 종료일을 고릅니다."
    />
  )
}
