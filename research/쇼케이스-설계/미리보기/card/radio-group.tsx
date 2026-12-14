"use client"
import { RadioGroup } from "kriedombu-ui"

export default function Preview() {
  return (
    <RadioGroup
      label="보고서 받는 주기"
      defaultValue="weekly"
      options={[
        { value: "daily", label: "매일" },
        { value: "weekly", label: "매주 월요일" },
        { value: "monthly", label: "매월 1일" },
        { value: "never", label: "받지 않음" },
      ]}
    />
  )
}
