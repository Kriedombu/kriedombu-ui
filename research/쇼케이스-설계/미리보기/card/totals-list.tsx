"use client"
import { TotalsList } from "kriedombu-ui"

export default function Preview() {
  return (
    <TotalsList
      items={[
        { label: "인건비", value: "12,400,000원" },
        { label: "외주비", value: "3,200,000원" },
        { label: "장비", value: "800,000원" },
      ]}
      total={{ label: "합계", value: "16,400,000원" }}
      note="지난 분기 합계 15,900,000원"
    />
  )
}
