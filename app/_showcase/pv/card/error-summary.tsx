"use client"
import { ErrorSummary } from "kriedombu-ui"

export default function Preview() {
  return (
    <ErrorSummary
      items={[
        {
          key: "title",
          label: "제목",
          message: "제목을 입력해 주십시오.",
          href: "#title",
        },
        {
          key: "owner",
          label: "담당자",
          message: "담당자를 골라 주십시오.",
          href: "#owner",
        },
        {
          key: "due",
          label: "마감일",
          message: "오늘 뒤의 날짜를 입력해 주십시오.",
          href: "#due",
        },
      ]}
    />
  )
}
