"use client"
import { UndoList } from "kriedombu-ui"

export default function Preview() {
  return (
    <UndoList
      label="임시 저장한 문서"
      items={[
        { id: "a", label: "3분기 보고서 초안", content: "3분기 보고서 초안" },
        { id: "b", label: "12월 2주 회의록", content: "12월 2주 회의록" },
        { id: "c", label: "디자인 검토 메모", content: "디자인 검토 메모" },
      ]}
    />
  )
}
